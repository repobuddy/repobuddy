import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from '@jest/globals'
import { consolidateCheckpoint, formatConsolidated } from './consolidate.js'
import { listCheckpoints } from './list.js'
import { formatResume, type ResumeOptions, resumeCheckpoint } from './resume.js'
import { showCheckpoint } from './show.js'
import { storeFolder, storeRoot } from './store.js'
import { writeCheckpoint } from './write.js'

const NOW = new Date('2026-11-22T12:00:00Z')

function sh(cwd: string, ...args: string[]) {
	return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}

function init(dir: string, origin?: string) {
	mkdirSync(dir, { recursive: true })
	sh(dir, 'init', '-q', '-b', 'main')
	sh(dir, 'config', 'user.email', 'test@example.com')
	sh(dir, 'config', 'user.name', 'test')
	sh(dir, 'config', 'commit.gpgsign', 'false')
	sh(dir, 'commit', '-q', '--allow-empty', '-m', 'init')
	if (origin) sh(dir, 'remote', 'add', 'origin', origin)
}

/** `app` and a repository `lib` beside it, one folder outside both, and an empty home folder. */
function make() {
	const base = realpathSync(mkdtempSync(join(tmpdir(), 'checkpoint-answer-')))
	const root = join(base, 'repos', 'app')
	const home = join(base, 'home')
	const outside = join(base, 'plain')
	init(root, 'https://github.com/acme/app.git')
	mkdirSync(home)
	mkdirSync(outside)
	return { base, root, home, outside }
}

const body = (fields: Record<string, string>, next = 'Go.', decision = '') =>
	`---\n${Object.entries(fields)
		.map(([k, v]) => `${k}: ${v}`)
		.join(
			'\n',
		)}\n---\n\n# Title\n\n## NEXT — resume here\n\n${next}\n${decision && `\n## Settled decisions\n\n- ${decision}\n`}\n## Not in git\n\nnothing\n`

function put(dir: string, slug: string, text: string) {
	mkdirSync(dir, { recursive: true })
	const path = join(dir, `${slug}.md`)
	writeFileSync(path, text)
	return path
}

const store = (home: string, key = 'github.com/acme/app') => storeFolder(home, key)

function plan(root: string, slug: string, next = 'Plan step.') {
	const dir = join(root, '.agents', 'plans')
	mkdirSync(dir, { recursive: true })
	const path = join(dir, `${slug}.plan.md`)
	writeFileSync(
		path,
		`---\nname: ${slug}\ntodos:\n  - id: a\n    content: do it\n    status: pending\n---\n\n# Plan\n\n## NEXT\n\n${next}\n`,
	)
	return path
}

function run(cwd: string, home: string, extra: Partial<ResumeOptions> = {}) {
	return resumeCheckpoint({
		cwd,
		home,
		now: NOW,
		harness: 'claude-code',
		session: 's1',
		probe: () => 'gone',
		sessionLookup: () => undefined,
		...extra,
	})
}

describe('resume given nothing', () => {
	it('opens the only unfinished checkpoint, and no completed one', () => {
		const { root, home } = make()
		const path = put(store(home), 'live', body({ branch: 'main' }))
		put(store(home), 'old', body({ status: 'completed' }))
		expect(run(root, home)).toMatchObject({ verdict: 'continue', path })
	})

	it('asks which of several, naming each with its next action', () => {
		const { root, home } = make()
		put(store(home), 'one', body({}, 'First.'))
		put(store(home), 'two', body({}, 'Second.'))
		const result = run(root, home)
		expect(result).toMatchObject({ verdict: 'pick', stop: true, ask: 'Which one?' })
		expect(formatResume(result)).toContain('one: Title; next: First.')
		expect(formatResume(result)).toContain('no one to ask: open none, and list them all.')
	})

	it('asks whether to delete when only completed ones are left, and opens none', () => {
		const { root, home } = make()
		const path = put(store(home), 'old', body({ status: 'completed' }))
		put(store(home), 'older', body({ status: 'completed' }))
		const result = run(root, home, { confirmed: true })
		expect(result).toMatchObject({ verdict: 'only-completed', stop: true })
		expect(result.ask).toContain('All of them, only the ones you name, or none')
		expect(result.otherwise).toContain('delete nothing')
		expect(readFileSync(path, 'utf8')).not.toContain('resumed:')
	})

	it('says there is nothing, and that checkpoints live per repo outside one', () => {
		const { root, outside, home } = make()
		const none = run(root, home)
		expect(none).toMatchObject({ verdict: 'not-found', stop: true, otherwise: 'offer nothing.' })
		expect(none.ask).toBe('See the checkpoints outside this repository?')
		expect(none.steps).toEqual(['on yes: checkpoint list --others'])
		const outer = run(outside, home)
		expect(formatResume(outer)).toContain('Checkpoints live per repo')
		expect(outer.ask).toBe('See the checkpoints outside this folder?')
	})

	it('offers nothing when the name given has no checkpoint', () => {
		const { root, home } = make()
		expect(run(root, home, { target: 'gone' }).ask).toBeUndefined()
	})

	it('names the nearby repositories outside one', () => {
		const { base, home } = make()
		put(store(home), 'one', body({}))
		put(storeRoot(home), 'h', body({}))
		put(storeRoot(home), 'i', body({}))
		const result = run(join(base, 'repos'), home)
		expect(formatResume(result)).toContain(join(base, 'repos', 'app'))
		expect(result.steps[0]).toContain('checkpoint handoff <slug> <repo root>')
	})
})

describe('work done in a worktree through the shell, the session still in the main checkout', () => {
	it('records the worktree written to, so a resume from the main checkout moves there', () => {
		const { base, root, home } = make()
		const linked = join(base, 'shell-worktree')
		sh(root, 'worktree', 'add', '-q', '-b', 'side', linked)
		const content = body({}).replace(/^(repo|branch|commit):.*\n/gm, '')
		writeCheckpoint({ cwd: root, home, slug: 'x', repoPath: linked, content, now: NOW })
		const result = run(root, home, { target: 'x' })
		expect(result).toMatchObject({ verdict: 'checked-out-elsewhere', stop: true })
		expect(formatResume(result)).toContain(linked)
	})
})

describe('a name a plan file and a checkpoint share', () => {
	it('opens neither, names both and offers to consolidate', () => {
		const { root, home } = make()
		const path = put(store(home), 'x', body({}))
		const planPath = plan(root, 'x')
		const result = run(root, home, { target: 'x', confirmed: true })
		expect(result).toMatchObject({ verdict: 'shared-name', stop: true })
		expect(formatResume(result)).toContain(planPath)
		expect(formatResume(result)).toContain(path)
		expect(result.ask).toContain('consolidate')
		expect(readFileSync(path, 'utf8')).not.toContain('resumed:')
		expect(run(root, home).verdict).toBe('shared-name')
	})

	it('opens the plan when the checkpoint is completed', () => {
		const { root, home } = make()
		put(store(home), 'x', body({ status: 'completed' }))
		const planPath = plan(root, 'x')
		expect(run(root, home, { target: 'x' })).toMatchObject({ verdict: 'continue', path: planPath })
		expect(showCheckpoint({ cwd: root, home, target: 'x' }).path).toBe(planPath)
	})

	it('shows both', () => {
		const { root, home } = make()
		const path = put(store(home), 'x', body({}))
		const planPath = plan(root, 'x')
		const shown = showCheckpoint({ cwd: root, home, target: 'x' })
		expect([shown.path, ...(shown.also ?? []).map((s) => s.path)]).toEqual([planPath, path])
	})

	it('consolidates into the plan, with the decisions and the later next action, and keeps the checkpoint', () => {
		const { root, home } = make()
		const path = put(store(home), 'x', body({ updated: '2100-01-01T00:00:00Z' }, 'Checkpoint step.', 'Use yaml.'))
		const planPath = plan(root, 'x')
		const result = consolidateCheckpoint({ cwd: root, home, slug: 'x' })
		expect(result.nextFrom).toBe('checkpoint')
		const merged = readFileSync(planPath, 'utf8')
		expect(merged).toContain('Use yaml.')
		expect(merged).toContain('Checkpoint step.')
		expect(merged).not.toContain('Plan step.')
		expect(existsSync(path)).toBe(true)
		expect(formatConsolidated('x', result)).toContain('ask: ')
		expect(formatConsolidated('x', result)).toContain('no one to ask: keep it.')
		expect(formatConsolidated('x', result)).toContain(`resume ${planPath}`)
	})

	it('keeps the next action of the plan when it was saved later', () => {
		const { root, home } = make()
		put(store(home), 'x', body({ updated: '2000-01-01T00:00:00Z' }, 'Checkpoint step.'))
		const planPath = plan(root, 'x')
		expect(consolidateCheckpoint({ cwd: root, home, slug: 'x' }).nextFrom).toBe('plan')
		expect(readFileSync(planPath, 'utf8')).toContain('Plan step.')
		expect(() => consolidateCheckpoint({ cwd: root, home, slug: 'y' })).toThrow('both named y')
	})
})

describe('the next action of a consolidated plan', () => {
	const later = { updated: '2100-01-01T00:00:00Z' }

	it.each([
		['after its title', '# Plan\n\nWhy.\n', /# Plan\n\n## NEXT — resume here\n\nCheckpoint step\./],
		['at its end without a title', 'Why.\n', /Why\.\n\n## NEXT — resume here\n\nCheckpoint step\./],
	])('goes into a plan that has none, %s', (_, text, expected) => {
		const { root, home } = make()
		put(store(home), 'x', body(later, 'Checkpoint step.'))
		const planPath = plan(root, 'x')
		writeFileSync(planPath, readFileSync(planPath, 'utf8').replace(/# Plan[\s\S]*$/, text))
		consolidateCheckpoint({ cwd: root, home, slug: 'x' })
		expect(readFileSync(planPath, 'utf8')).toMatch(expected)
	})

	it('stays the plan’s when the later checkpoint names none', () => {
		const { root, home } = make()
		const path = put(store(home), 'x', body(later))
		writeFileSync(path, readFileSync(path, 'utf8').replace(/## NEXT[\s\S]*?(?=## Not in git)/, ''))
		const planPath = plan(root, 'x')
		expect(consolidateCheckpoint({ cwd: root, home, slug: 'x' }).nextFrom).toBe('plan')
		expect(readFileSync(planPath, 'utf8')).toContain('Plan step.')
	})
})

describe('a checkpoint of another repository', () => {
	const lib = 'github.com/acme/lib'

	it('gives the move lines when the repository is beside this one, and opens nothing', () => {
		const { base, root, home } = make()
		init(join(base, 'repos', 'lib'), 'git@github.com:acme/lib.git')
		const path = put(store(home, lib), 'far', body({ repo: lib }))
		const result = run(root, home, { target: 'far', confirmed: true })
		expect(result).toMatchObject({ verdict: 'other-repo', stop: true })
		expect(formatResume(result)).toContain(`That repository is at ${join(base, 'repos', 'lib')}.`)
		expect(result.steps).toContain(`type here: /cd ${join(base, 'repos', 'lib')}`)
		expect(readFileSync(path, 'utf8')).not.toContain('resumed:')
	})

	it('takes the path the developer gives, and asks again when it is not that repository', () => {
		const { base, root, home, outside } = make()
		const elsewhere = join(base, 'deep', 'er', 'lib')
		init(elsewhere, 'https://github.com/acme/lib.git')
		put(store(home, lib), 'far', body({ repo: lib }))
		expect(run(root, home, { target: 'far' })).toMatchObject({ verdict: 'repo-unknown', stop: true })
		expect(run(root, home, { target: 'far', repoAt: elsewhere }).verdict).toBe('other-repo')
		const wrong = run(root, home, { target: 'far', repoAt: outside })
		expect(wrong.verdict).toBe('repo-unknown')
		expect(formatResume(wrong)).toContain('is not a checkout of it')
		expect(wrong.otherwise).toContain('--repo-at none')
	})

	it('resumes here, naming the repository, when it is not on this machine', () => {
		const { root, home } = make()
		put(store(home, lib), 'far', body({ repo: lib, branch: 'gone', commit: 'abc1234' }))
		const result = run(root, home, { target: 'far', repoAt: 'none' })
		expect(result.verdict).toBe('continue')
		expect(formatResume(result)).toContain(`is for repo ${lib}, which is not on this machine`)
	})

	it('is not resumed by a session outside every repository either', () => {
		const { base, root, home, outside } = make()
		put(storeRoot(home), 'h', body({ repo: 'acme/app' }))
		const result = run(outside, home, { target: 'h' })
		expect(result.verdict).toBe('repo-unknown')
		expect(run(outside, home, { target: 'h', repoAt: root }).verdict).toBe('other-repo')
		put(storeRoot(home), 'none', body({}))
		expect(run(outside, home, { target: 'none' }).verdict).toBe('continue')
		expect(run(join(base, 'repos'), home, { target: 'h' }).verdict).toBe('other-repo')
	})

	it('is found by name from another repository when it sits in the root of the store', () => {
		const { base, root, home } = make()
		put(storeRoot(home), 'far', body({ repo: lib }))
		const asked = run(root, home, { target: 'far' })
		expect(asked).toMatchObject({ verdict: 'repo-unknown', stop: true })
		expect(asked.otherwise).toContain('--repo-at none')
		init(join(base, 'repos', 'lib'), 'https://github.com/acme/lib.git')
		const found = run(root, home, { target: 'far' })
		expect(found.verdict).toBe('other-repo')
		expect(found.steps).toContain(`type here: /cd ${join(base, 'repos', 'lib')}`)
	})

	it('asks which when several repositories hold the name', () => {
		const { root, home } = make()
		put(store(home, lib), 'far', body({}))
		put(store(home, 'github.com/acme/web'), 'far', body({}))
		expect(run(root, home, { target: 'far' }).verdict).toBe('pick')
	})
})

describe('the question a finding asks', () => {
	it('offers to reopen a completed checkpoint before deletion', () => {
		const { root, home } = make()
		put(store(home), 'old', body({ status: 'completed' }))
		const result = run(root, home, { target: 'old' })
		expect(result).toMatchObject({ verdict: 'completed', ask: 'Reopen it?' })
		expect(result.steps[0]).toContain('if not: ask "Delete the completed checkpoint old?"')
	})

	it('moves into the worktree that has the branch', () => {
		const { base, root, home } = make()
		const linked = join(base, 'linked')
		sh(root, 'worktree', 'add', '-q', '-b', 'side', linked)
		put(store(home), 'x', body({ branch: 'side' }))
		const claude = run(root, home, { target: 'x' })
		expect(claude).toMatchObject({ verdict: 'checked-out-elsewhere', stop: true, ask: undefined })
		expect(claude.steps[0]).toContain(`EnterWorktree with path ${JSON.stringify(linked)}`)
		const copilot = run(root, home, { target: 'x', harness: 'copilot' })
		expect(copilot.otherwise).toContain('do not move')
		expect(run(root, home, { target: 'x', harness: 'codex' }).steps).toEqual([
			`start a fresh session there: codex -C ${linked} '<command> resume x'`,
			expect.stringContaining('`elsewhere` section of checkpoint.extensions'),
		])
	})

	it('prints the `elsewhere` section an extension gives, the one of the repository before the one of the user', () => {
		const { base, root, home } = make()
		sh(root, 'worktree', 'add', '-q', '-b', 'side', join(base, 'linked'))
		put(store(home), 'x', body({ branch: 'side' }))
		const offers = () => run(root, home, { target: 'x', harness: 'codex' }).steps.slice(1)
		const extend = (dir: string, text: string) => put(join(dir, '.agents', 'references'), 'checkpoint.extensions', text)

		const users = extend(home, '## elsewhere\n\nOffer to page the owner.\n')
		expect(offers()).toEqual([expect.stringContaining(users), 'Offer to page the owner.'])
		const repos = extend(
			root,
			'## check\n\nNothing.\n\n## elsewhere\n\nOffer a note.\nSay who asked.\n\n## offer\n\nNo.\n',
		)
		expect(offers()).toEqual([expect.stringContaining(repos), 'Offer a note.\nSay who asked.'])
		// A file that leaves the point alone does not hide the next one.
		extend(root, '## elsewhere\n\n## offer\n\nNo.\n')
		expect(offers()[1]).toBe('Offer to page the owner.')
	})

	it('asks for each finding it can go past', () => {
		const { root, home } = make()
		put(store(home), 'dep', body({}))
		put(
			store(home),
			'x',
			body({ commit: 'abc1234', 'depends-on': '[dep]' })
				.replace('nothing', ' M src/gone.ts')
				.replace('---\n\n# Title', 'resumed:\n  at: 2026-11-22T00:00:00Z\n---\n\n# Title'),
		)
		const result = run(root, home, { target: 'x' })
		expect(result.ask).toContain('Open it anyway?')
		expect(result.ask).toContain('Resume dep first')
		expect(result.ask).toContain('Go on?')
		// A goal the commits met is finished without agreement, so the question does not cover it.
		expect(result.ask).toContain('Unless those commits met the goal')
		expect(result.steps.join('\n')).toContain('if it met the goal, ask nothing below')
		expect(result.ask).toContain('Go on without what is missing?')
		expect(result.otherwise).toBe('open nothing, and report what is above.')
	})
})

describe('listing outside the folder', () => {
	it('leaves out this repository, and says which nearby ones are completed', () => {
		const { base, root, home, outside } = make()
		put(store(home), 'mine', body({ status: 'completed' }))
		put(store(home, 'github.com/acme/lib'), 'theirs', body({}))
		put(storeRoot(home), 'loose', body({}))
		const others = listCheckpoints({ cwd: root, home, others: true }).checkpoints.map((r) => r.slug)
		expect(others.sort()).toEqual(['loose', 'theirs'])
		expect(listCheckpoints({ cwd: outside, home, others: true }).checkpoints).toHaveLength(3)
		const nearby = listCheckpoints({ cwd: join(base, 'repos'), home }).nearby
		expect(nearby?.repos[0]?.checkpoints[0]?.completed).toBeDefined()
	})
})
