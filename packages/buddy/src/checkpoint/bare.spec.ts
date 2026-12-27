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

	it('saves the one unfinished checkpoint of a session that stayed on it, in another repository too', () => {
		const { root, outside, home } = make()
		save(root, 'a')
		expect(run(root, home, { mine: ['a'] })).toMatchObject({ do: 'save', slug: 'a' })
		const other = storeFolder(home, 'github.com/acme/other')
		mkdirSync(other, { recursive: true })
		writeFileSync(join(other, 'far.md'), text(false))
		expect(run(outside, home, { mine: ['far'] })).toMatchObject({ do: 'save', slug: 'far' })
	})

	const HEAD = [
		'do: reply',
		'reply with the lines below, and open no checkpoint; write `<command>` as references/command.md gives it',
		'Clear this session first with `/clear`, then resume one:',
	]
	const row = (slug: string, target = slug) => [`- T (${slug})`, '  next: Go.', `  <command> resume ${target}`]
	const reply = (...rows: string[][]) => `${[...HEAD, ...rows.flat()].join('\n')}\n`
	const say = (cwd: string, home: string, extra: Partial<BareOptions> = {}) => formatBare(run(cwd, home, extra))

	it('lists the unfinished ones, its own first, for two of its own or strayed work', () => {
		const { root, home } = make()
		for (const slug of ['a', 'b', 'c']) save(root, slug)
		save(root, 'd', true)
		expect(say(root, home, { mine: ['c', 'b'] })).toBe(reply(row('c'), row('b'), row('a')))
		expect(say(root, home, { mine: ['c'], strayed: true })).toBe(reply(row('c'), row('a'), row('b')))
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
		expect(say(root, home, { mine: ['far'], strayed: true })).toBe(reply(row('far', far), row('a')))
	})

	it('lists its own outside a repository', () => {
		const { outside, home } = make()
		mkdirSync(storeRoot(home), { recursive: true })
		writeFileSync(join(storeRoot(home), 'h.md'), text(false))
		writeFileSync(join(storeRoot(home), 'i.md'), text(false))
		expect(say(outside, home, { mine: ['h'], strayed: true })).toBe(reply(row('h')))
	})

	it('asks whether to delete when only completed checkpoints are left', () => {
		const { root, home } = make()
		save(root, 'a', true)
		save(root, 'b', true)
		const answer = run(root, home, { mine: ['a'] })
		expect(answer.do).toBe('nothing to save')
		expect(answer.ask).toContain('a, b')
		expect(answer.ask).toContain('only the ones you name')
		expect(answer.steps[0]).toContain('prune --yes --only a --only b')
		expect(answer.otherwise).toContain('delete nothing')
	})

	it('offers the checkpoints outside an empty repository, and nothing when nobody answers', () => {
		const { root, home } = make()
		const answer = run(root, home)
		expect(formatBare(answer)).toBe(
			'do: nothing to save\nask: Nothing to save. See the checkpoints outside this repository?\nno one to ask: say there is nothing to save, and offer nothing.\non yes: checkpoint list --others\n',
		)
	})

	it('shows the help outside a repository, offering the checkpoints outside the folder', () => {
		const { outside, home } = make()
		const answer = run(outside, home)
		expect(answer).toMatchObject({ do: 'help', otherwise: 'ask nothing.' })
		expect(answer.ask).toContain('outside this folder')
		expect(answer.steps).toEqual(['on yes: checkpoint list --others'])
	})

	it('names the checkpoint in the first line', () => {
		expect(formatBare({ do: 'save', slug: 'a', steps: [] })).toBe('do: save a\n')
	})
})
