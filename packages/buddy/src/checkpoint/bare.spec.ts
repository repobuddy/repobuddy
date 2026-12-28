import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from '@jest/globals'
import { type BareOptions, bareAnswer, formatBare } from './bare.js'
import { storeFolder, storeRoot } from './store.js'

/** A repo with no origin, a folder outside it, and an empty home folder. */
function make() {
	const base = realpathSync(mkdtempSync(join(tmpdir(), 'checkpoint-bare-')))
	const root = join(base, 'app')
	const outside = join(base, 'plain')
	const home = join(base, 'home')
	for (const dir of [root, outside, home]) mkdirSync(dir)
	execFileSync('git', ['init', '-q', '-b', 'main'], { cwd: root })
	return { root, outside, home }
}

const text = (done: boolean) =>
	`---\nrepo: app\n${done ? 'status: completed\n' : ''}---\n\n# T\n\n## NEXT — resume here\n\nGo.\n\n## Not in git\n\nnothing\n`

/** A checkpoint of the repo, in the common git dir. */
function save(root: string, slug: string, done = false) {
	const dir = join(root, '.git', 'repobuddy', 'checkpoints')
	mkdirSync(dir, { recursive: true })
	writeFileSync(join(dir, `${slug}.md`), text(done))
}

const run = (cwd: string, home: string, extra: Partial<BareOptions> = {}) => bareAnswer({ cwd, home, ...extra })

describe('bareAnswer', () => {
	it('resumes in a fresh session and saves work that is not saved', () => {
		const { root, home } = make()
		save(root, 'a')
		expect(run(root, home, { fresh: true }).do).toBe('resume')
		expect(run(root, home, { unsaved: true })).toMatchObject({ do: 'save', steps: [] })
	})

	const HEAD = [
		'do: reply',
		'reply with the lines below, and open no checkpoint; write `<command>` as references/command.md gives it',
		'Clear this session first with `/clear`, then resume one:',
	]
	const row = (slug: string, target = slug) => [`- T (${slug})`, '  next: Go.', `  <command> resume ${target}`]
	const TAIL = 'To see whether this session can be closed: <command> wrap-up'
	const reply = (...rows: string[][]) => `${[...HEAD, ...rows.flat(), TAIL].join('\n')}\n`
	const say = (cwd: string, home: string, extra: Partial<BareOptions> = {}) => formatBare(run(cwd, home, extra))

	it('lists the unfinished ones, its own first, for one of its own or several', () => {
		const { root, home } = make()
		for (const slug of ['a', 'b', 'c']) save(root, slug)
		save(root, 'd', true)
		expect(say(root, home, { mine: ['c', 'b'] })).toBe(reply(row('c'), row('b'), row('a')))
		expect(say(root, home, { mine: ['c'] })).toBe(reply(row('c'), row('a'), row('b')))
	})

	it('lists the unfinished ones of the repository when none is its own', () => {
		const { root, home } = make()
		save(root, 'a')
		expect(say(root, home)).toBe(reply(row('a')))
	})

	it('lists a plan file too, the one of its own first', () => {
		const { root, home } = make()
		save(root, 'a')
		const plans = join(root, '.agents', 'plans')
		mkdirSync(plans, { recursive: true })
		writeFileSync(join(plans, 'p.plan.md'), '---\ntodos:\n  - content: x\n    status: pending\n---\n\n# P\n')
		expect(say(root, home, { mine: ['p'] })).toBe(reply(['- P (p)', '  <command> resume p'], row('a')))
	})

	it('resumes one of its own filed for another repository by its path', () => {
		const { root, home } = make()
		save(root, 'a')
		const other = storeFolder(home, 'github.com/acme/other')
		mkdirSync(other, { recursive: true })
		const far = join(other, 'far.md')
		writeFileSync(far, text(false))
		expect(say(root, home, { mine: ['far'] })).toBe(reply(row('far', far), row('a')))
	})

	it('lists its own outside a repository', () => {
		const { outside, home } = make()
		mkdirSync(storeRoot(home), { recursive: true })
		writeFileSync(join(storeRoot(home), 'h.md'), text(false))
		writeFileSync(join(storeRoot(home), 'i.md'), text(false))
		expect(say(outside, home, { mine: ['h'] })).toBe(reply(row('h')))
	})

	it('wraps up when nothing is unfinished: only completed ones, none at all, or outside a repository', () => {
		const { root, outside, home } = make()
		expect(say(root, home)).toBe('do: wrap-up\n')
		save(root, 'a', true)
		expect(say(root, home, { mine: ['a'] })).toBe('do: wrap-up\n')
		expect(say(outside, home)).toBe('do: wrap-up\n')
	})

	it('wraps up outside a repository, whatever checkpoints of other sessions are filed there', () => {
		const { outside, home } = make()
		mkdirSync(storeRoot(home), { recursive: true })
		writeFileSync(join(storeRoot(home), 'h.md'), text(false))
		expect(say(outside, home)).toBe('do: wrap-up\n')
	})
})
