import { execFileSync } from 'node:child_process'
import { chmodSync, mkdirSync, mkdtempSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from '@jest/globals'
import {
	formatAge,
	formatList,
	harnessSessionLookup,
	listCheckpoints,
	liveness,
	NotARepoError,
	originName,
	type ProcessProbe,
	parseCheckpoint,
	parsePlan,
	planUnfinished,
	procStartId,
	rowForFile,
	type SessionLookup,
} from './list.js'

const NOW = new Date('2026-11-22T12:00:00Z')

function sh(cwd: string, ...args: string[]) {
	return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}

function tempDir(prefix: string) {
	return realpathSync(mkdtempSync(join(tmpdir(), prefix)))
}

/** A repo with one commit on `main`, checked out in a folder named `app`. */
function makeRepo() {
	const base = tempDir('checkpoint-list-')
	const root = join(base, 'app')
	mkdirSync(root)
	sh(root, 'init', '-q', '-b', 'main')
	sh(root, 'config', 'user.email', 'test@example.com')
	sh(root, 'config', 'user.name', 'test')
	sh(root, 'config', 'commit.gpgsign', 'false')
	writeFileSync(join(root, 'README.md'), 'x\n')
	sh(root, 'add', 'README.md')
	sh(root, 'commit', '-q', '-m', 'init')
	const home = join(base, 'home')
	mkdirSync(home)
	return { base, root, home }
}

function checkpoint(fields: Record<string, string>, title: string, next: string, extra = '') {
	const fm = Object.entries(fields)
		.map(([k, v]) => `${k}: ${v}`)
		.join('\n')
	return `---\n${fm}\n${extra}---\n\n# ${title}\n\n## NEXT — resume here\n\n${next}\n\n## Goal\n\nDone.\n`
}

function write(dir: string, slug: string, text: string) {
	mkdirSync(dir, { recursive: true })
	writeFileSync(join(dir, `${slug}.md`), text)
}

const commonFolder = (root: string) => join(root, '.git', 'repobuddy', 'checkpoints')
const checkoutFolder = (root: string) => join(root, '.agents', 'repobuddy', 'checkpoints')
const homeFolder = (home: string) => join(home, '.agents', 'repobuddy', 'checkpoints')

const neverProbe: ProcessProbe = () => {
	throw new Error('probe should not run')
}

describe('parseCheckpoint', () => {
	it('reads fields, a flow depends-on, the resumed block, the title and the NEXT line', () => {
		const text = checkpoint(
			{ repo: 'acme/app', branch: 'feat/x', updated: '2026-11-20', 'depends-on': '[a, "b"]' },
			'Fix the thing',
			'Run `pnpm test` in packages/x.',
			'resumed:\n  at: 2026-11-21T10:00:00Z      # UTC, now\n  harness: claude-code\n  pid: 42\n',
		)
		const parsed = parseCheckpoint(text)
		expect(parsed.fields).toEqual({ repo: 'acme/app', branch: 'feat/x', updated: '2026-11-20' })
		expect(parsed.dependsOn).toEqual(['a', 'b'])
		expect(parsed.resumed).toEqual({ at: '2026-11-21T10:00:00Z', harness: 'claude-code', pid: '42' })
		expect(parsed.title).toBe('Fix the thing')
		expect(parsed.next).toBe('Run `pnpm test` in packages/x.')
	})

	it('reads a block depends-on list', () => {
		expect(parseCheckpoint('---\ndepends-on:\n  - a\n- b\nbranch: x\n---\n# T\n').dependsOn).toEqual(['a', 'b'])
	})

	it('has no title or NEXT when the body lacks them', () => {
		const parsed = parseCheckpoint('---\nbranch: x\n---\n\nno heading\n')
		expect(parsed.title).toBeUndefined()
		expect(parsed.next).toBeUndefined()
	})
})

const CURSOR_PLAN = [
	'---',
	'name: Add the export',
	'overview: "Export the report as CSV."',
	'todos:',
	'  - id: parse',
	'    content: Parse the rows',
	'    status: completed',
	'  - id: write',
	"    content: 'Write the CSV'",
	'    status: pending',
	'  - id: drop',
	'    content: Old idea',
	'    status: cancelled',
	'isProject: false',
	'---',
	'',
	'# Export plan',
	'',
	'## NEXT',
	'',
	'Write `toCsv` in src/csv.ts.',
	'',
].join('\n')

/** An SDD plan: no ids, a top-level dash list, and a `status`. */
const sddPlan = (status: string, todo: string) =>
	`---\nstatus: ${status}\ntodos:\n- content: Spec it\n  status: completed\n- content: Build it\n  status: ${todo}\n---\n\n# Mission\n`

describe('parsePlan', () => {
	it("reads Cursor's name, overview and todos with ids, and the NEXT line", () => {
		const plan = parsePlan(CURSOR_PLAN)
		expect(plan.fields).toMatchObject({
			name: 'Add the export',
			overview: 'Export the report as CSV.',
			isProject: 'false',
		})
		expect(plan.todos).toEqual([
			{ id: 'parse', content: 'Parse the rows', status: 'completed' },
			{ id: 'write', content: 'Write the CSV', status: 'pending' },
			{ id: 'drop', content: 'Old idea', status: 'cancelled' },
		])
		expect(plan.title).toBe('Export plan')
		expect(plan.next).toBe('Write `toCsv` in src/csv.ts.')
	})

	it('reads an SDD plan whose todos have no ids, and a todo without a status as pending', () => {
		expect(parsePlan(sddPlan('active', 'pending')).todos).toEqual([
			{ id: undefined, content: 'Spec it', status: 'completed' },
			{ id: undefined, content: 'Build it', status: 'pending' },
		])
		expect(parsePlan('---\ntodos:\n  - content: a\n---\n').todos).toEqual([
			{ id: undefined, content: 'a', status: 'pending' },
		])
	})

	it('skips blank, comment and non-key lines, and keys before the first dash, and reads an unclosed front matter', () => {
		const text = [
			'---',
			'todos:',
			'',
			'  # a note',
			'  content: orphan',
			'  - just text',
			'  - content: a',
			'    status: in_progress',
		].join('\n')
		expect(parsePlan(text).todos).toEqual([{ id: undefined, content: 'a', status: 'in_progress' }])
	})

	it('has no todos without front matter or a todos list', () => {
		expect(parsePlan('# Plan\n').todos).toEqual([])
		expect(parsePlan('---\nname: x\n---\n').todos).toEqual([])
	})
})

describe('planUnfinished', () => {
	it('is unfinished while a todo is pending or in progress, with none in progress too', () => {
		expect(planUnfinished(parsePlan(sddPlan('active', 'pending')))).toBe(true)
		expect(planUnfinished(parsePlan(sddPlan('in-progress', 'in_progress')))).toBe(true)
	})

	it('is finished when every todo is completed or cancelled, when it has no todos, or when its status ends it', () => {
		expect(planUnfinished(parsePlan(sddPlan('active', 'completed')))).toBe(false)
		expect(planUnfinished(parsePlan(sddPlan('active', 'cancelled')))).toBe(false)
		expect(planUnfinished(parsePlan('---\nname: x\n---\n'))).toBe(false)
		expect(planUnfinished(parsePlan(sddPlan('landed', 'pending')))).toBe(false)
	})
})

describe('originName', () => {
	it.each([
		['git@github.com:acme/app.git', 'acme/app'],
		['https://github.com/acme/app.git', 'acme/app'],
		['https://github.com/acme/app', 'acme/app'],
		['ssh://git@host:22/acme/app.git', 'acme/app'],
		['app', undefined],
	])('%s -> %s', (url, name) => {
		expect(originName(url)).toBe(name)
	})
})

describe('liveness', () => {
	const marker = {
		at: '2026-11-22T09:00:00Z',
		harness: 'claude-code',
		session: 's1',
		pid: '42',
		started: 'Sun Nov 22 08:59:00 2026',
	}
	const runs =
		(session: string | undefined): SessionLookup =>
		() =>
			session
	const opts = (probe: ProcessProbe, committed = false, sessionLookup: SessionLookup = runs('s1')) => ({
		committed,
		now: NOW,
		probe,
		sessionLookup,
	})
	const claude: ProcessProbe = () => ({ comm: 'claude', started: 'Sun Nov  22 08:59:00 2026' })

	it('is alive when the pid runs the harness, started at the recorded time, and runs the recorded session', () => {
		const l = liveness(marker, opts(claude))
		expect(l).toMatchObject({ state: 'alive', session: 's1', age: '3h' })
	})

	it('is dead when the process runs a different session now, as after /clear', () => {
		expect(liveness(marker, opts(claude, false, runs('s2')))).toMatchObject({
			state: 'dead',
			reason: 'pid 42 now runs session s2',
		})
	})

	it('is unknown when the process runs but the harness cannot say which session', () => {
		expect(liveness(marker, opts(claude, false, runs(undefined)))).toMatchObject({
			state: 'unknown',
			reason: 'cannot tell which session pid 42 runs',
		})
		expect(liveness({ ...marker, session: undefined }, opts(claude)).state).toBe('unknown')
		const { sessionLookup: _, ...noLookup } = opts(claude)
		expect(liveness(marker, noLookup).state).toBe('unknown')
	})

	it('is dead when the pid is gone, runs something else, or restarted', () => {
		expect(
			liveness(
				marker,
				opts(() => 'gone'),
			).state,
		).toBe('dead')
		expect(
			liveness(
				marker,
				opts(() => ({ comm: 'bash', started: marker.started })),
			).state,
		).toBe('dead')
		expect(
			liveness(
				marker,
				opts(() => ({ comm: 'claude', started: 'Mon Nov 23 08:59:00 2026' }), false, runs('s2')),
			),
		).toMatchObject({ state: 'dead', reason: 'pid 42 was restarted' })
	})

	// `ps` derives the time from the boot time and the clock, so the text moves when the clock does.
	const drifted = { comm: 'claude', started: 'Sun Nov 22 09:00:23 2026' }

	describe('after the clock moved', () => {
		it('is alive when the start id still matches, whatever the time text says', () => {
			const withId = { ...marker, 'start-id': 'boot-a:100' }
			expect(
				liveness(
					withId,
					opts(() => ({ ...drifted, startId: 'boot-a:100' })),
				).state,
			).toBe('alive')
		})

		it.each([
			['a reused pid', 'boot-a:200'],
			['a reboot', 'boot-b:100'],
		])('is dead after %s, even when the time text and the session match', (_, startId) => {
			const withId = { ...marker, 'start-id': 'boot-a:100' }
			expect(
				liveness(
					withId,
					opts(() => ({ comm: 'claude', started: marker.started, startId })),
				),
			).toMatchObject({ state: 'dead', reason: 'pid 42 was restarted' })
		})

		it('is alive with a marker that has no start id when the harness says the pid runs its session', () => {
			expect(
				liveness(
					marker,
					opts(() => ({ ...drifted, startId: 'boot-a:100' })),
				).state,
			).toBe('alive')
		})

		it('is dead with a marker that has no start id when the harness cannot name its session', () => {
			for (const lookup of [runs(undefined), runs('s2')]) {
				expect(
					liveness(
						marker,
						opts(() => drifted, false, lookup),
					),
				).toMatchObject({ state: 'dead', reason: 'pid 42 was restarted' })
			}
			expect(
				liveness(
					{ ...marker, session: undefined },
					opts(() => drifted, false, runs(undefined)),
				).state,
			).toBe('dead')
		})

		it('compares the time text when the probe reads no start id', () => {
			const withId = { ...marker, 'start-id': 'boot-a:100' }
			expect(liveness(withId, opts(claude)).state).toBe('alive')
		})
	})

	it('reads the start id from the boot id and field 22 of the process stat', () => {
		const proc = mkdtempSync(join(tmpdir(), 'proc-'))
		mkdirSync(join(proc, 'sys', 'kernel', 'random'), { recursive: true })
		writeFileSync(join(proc, 'sys', 'kernel', 'random', 'boot_id'), 'boot-a\n')
		mkdirSync(join(proc, '42'))
		// The name may hold spaces and parentheses, so the fields count from the last `)`.
		const fields = Array.from({ length: 30 }, (_, i) => String(i + 3))
		writeFileSync(join(proc, '42', 'stat'), `42 (a) b (c) ${fields.join(' ')}\n`)

		expect(procStartId(42, proc)).toBe('boot-a:22')
		expect(procStartId(43, proc)).toBeUndefined()
		writeFileSync(join(proc, '42', 'stat'), '42 (short) S 1\n')
		expect(procStartId(42, proc)).toBeUndefined()
	})

	it('is unknown when it cannot be checked, never dead', () => {
		expect(
			liveness(
				marker,
				opts(() => 'error'),
			).state,
		).toBe('unknown')
		expect(liveness({ ...marker, pid: undefined }, opts(neverProbe)).state).toBe('unknown')
		expect(liveness({ ...marker, started: undefined }, opts(neverProbe)).state).toBe('unknown')
		expect(liveness({ ...marker, harness: 'codex' }, opts(neverProbe)).state).toBe('unknown')
		expect(liveness(marker, opts(neverProbe, true)).state).toBe('unknown')
	})
})

describe('formatAge', () => {
	it('uses minutes, then hours up to two days, then days', () => {
		expect(formatAge(5 * 60_000)).toBe('5m')
		expect(formatAge(47 * 3_600_000)).toBe('47h')
		expect(formatAge(72 * 3_600_000)).toBe('3d')
	})
})

describe('listCheckpoints', () => {
	it('lists the common dir, the checkout and matching home checkpoints, newest updated first', () => {
		const { root, home } = makeRepo()
		write(commonFolder(root), 'older', checkpoint({ branch: 'main', updated: '2026-11-01' }, 'Older', 'Do A.'))
		write(
			checkoutFolder(root),
			'committed',
			checkpoint({ branch: 'main', updated: '2026-11-10' }, 'Committed', 'Do B.'),
		)
		write(
			homeFolder(home),
			'stray',
			checkpoint({ repo: 'app', branch: 'none', updated: '2026-11-15' }, 'Stray', 'Do C.'),
		)
		write(homeFolder(home), 'elsewhere', checkpoint({ repo: 'other/repo', updated: '2026-11-21' }, 'Other', 'Do D.'))

		const list = listCheckpoints({ cwd: root, home, now: NOW, probe: neverProbe })
		expect(list.repo?.root).toBe(root)
		expect(list.checkpoints.map((c) => [c.slug, c.folder])).toEqual([
			['stray', 'home'],
			['committed', 'checkout'],
			['older', 'common'],
		])
		expect(list.checkpoints[0]?.checkedOut).toBeUndefined()
		expect(list.checkpoints[1]).toMatchObject({ branch: 'main', checkedOut: 'here', next: 'Do B.' })
	})

	it('says whether each checkpoint names this repo', () => {
		const { root, home } = makeRepo()
		sh(root, 'remote', 'add', 'origin', 'git@github.com:acme/widget.git')
		write(commonFolder(root), 'by-origin', checkpoint({ repo: 'acme/widget', updated: '2026-11-21' }, 'A', 'Go.'))
		write(commonFolder(root), 'by-folder', checkpoint({ repo: 'app', updated: '2026-11-20' }, 'B', 'Go.'))
		write(commonFolder(root), 'foreign', checkpoint({ repo: 'other/repo', updated: '2026-11-19' }, 'C', 'Go.'))
		write(commonFolder(root), 'no-repo', checkpoint({ updated: '2026-11-18' }, 'D', 'Go.'))
		const rows = listCheckpoints({ cwd: root, home, now: NOW }).checkpoints
		expect(rows.map((r) => [r.slug, r.namesThisRepo])).toEqual([
			['by-origin', true],
			['by-folder', true],
			['foreign', false],
			['no-repo', undefined],
		])
	})

	it('matches a home checkpoint by origin owner/name', () => {
		const { root, home } = makeRepo()
		sh(root, 'remote', 'add', 'origin', 'git@github.com:acme/widget.git')
		write(homeFolder(home), 'mine', checkpoint({ repo: 'acme/widget', updated: '2026-11-15' }, 'Mine', 'Go.'))
		expect(listCheckpoints({ cwd: root, home, now: NOW }).checkpoints.map((c) => c.slug)).toEqual(['mine'])
	})

	it('lists a slug once, from the newest copy, the common dir winning a tie', () => {
		const { root, home } = makeRepo()
		write(commonFolder(root), 'a', checkpoint({ updated: '2026-11-01' }, 'Common A', 'x'))
		write(checkoutFolder(root), 'a', checkpoint({ updated: '2026-11-05' }, 'Checkout A', 'x'))
		write(commonFolder(root), 'b', checkpoint({ updated: '2026-11-05' }, 'Common B', 'x'))
		write(checkoutFolder(root), 'b', checkpoint({ updated: '2026-11-05' }, 'Checkout B', 'x'))

		const rows = listCheckpoints({ cwd: root, home, now: NOW }).checkpoints
		expect(rows.map((r) => [r.slug, r.title, r.olderCopies.map((o) => o.folder)])).toEqual([
			['a', 'Checkout A', ['common']],
			['b', 'Common B', ['checkout']],
		])
	})

	it('names the worktree that holds the branch, and none when no checkout does', () => {
		const { base, root, home } = makeRepo()
		const wt = join(base, 'app-feat')
		sh(root, 'worktree', 'add', '-q', '-b', 'feat', wt)
		write(commonFolder(root), 'feat', checkpoint({ branch: 'feat', updated: '2026-11-02' }, 'Feat', 'x'))
		write(commonFolder(root), 'gone', checkpoint({ branch: 'gone', updated: '2026-11-01' }, 'Gone', 'x'))

		const listed = listCheckpoints({ cwd: root, home, now: NOW })
		const fromMain = listed.checkpoints
		expect(fromMain.map((r) => r.checkedOut)).toEqual([wt, null])
		const text = formatList(listed)
		expect(text).toContain(`  branch: feat, at ${wt}\n`)
		expect(text).toContain('  branch: gone, not checked out\n')

		const fromWorktree = listCheckpoints({ cwd: wt, home, now: NOW })
		expect(fromWorktree.repo?.mainName).toBe('app')
		expect(fromWorktree.checkpoints.map((r) => r.checkedOut)).toEqual(['here', null])
	})

	it('marks waits on only for a depends-on that still has a checkpoint', () => {
		const { root, home } = makeRepo()
		write(commonFolder(root), 'first', checkpoint({ updated: '2026-11-01' }, 'First', 'x'))
		write(
			commonFolder(root),
			'second',
			checkpoint({ updated: '2026-11-02', 'depends-on': '[first, finished]' }, 'Second', 'x'),
		)
		const second = listCheckpoints({ cwd: root, home, now: NOW }).checkpoints[0]
		expect(second).toMatchObject({ slug: 'second', dependsOn: ['first', 'finished'], waitsOn: ['first'] })
	})

	it('reads a committed marker as unknown without probing', () => {
		const { root, home } = makeRepo()
		const marker = 'resumed:\n  at: 2026-11-22T09:00:00Z\n  harness: claude-code\n  pid: 42\n  started: x\n'
		write(checkoutFolder(root), 'c', checkpoint({ updated: '2026-11-01' }, 'C', 'x', marker))
		sh(root, 'add', '-f', '.agents/repobuddy/checkpoints/c.md')
		sh(root, 'commit', '-q', '-m', 'checkpoint')
		const row = listCheckpoints({ cwd: root, home, now: NOW, probe: neverProbe }).checkpoints[0]
		expect(row?.liveness).toMatchObject({ state: 'unknown', age: '3h' })
	})

	it('probes an uncommitted marker', () => {
		const { root, home } = makeRepo()
		const marker =
			'resumed:\n  at: 2026-11-22T09:00:00Z\n  harness: claude-code\n  session: s9\n  pid: 42\n  started: x\n'
		write(commonFolder(root), 'c', checkpoint({ updated: '2026-11-01' }, 'C', 'x', marker))
		const probe: ProcessProbe = () => ({ comm: 'claude', started: 'x' })
		const sessionLookup: SessionLookup = () => 's9'
		const row = listCheckpoints({ cwd: root, home, now: NOW, probe, sessionLookup }).checkpoints[0]
		expect(row?.liveness).toMatchObject({ state: 'alive', session: 's9' })
	})

	describe('with Claude Code session files in a fake HOME', () => {
		const started = 'Sun Nov 22 08:59:00 2026'
		const probe: ProcessProbe = () => ({ comm: 'claude', started })
		const setup = (state?: string) => {
			const { root, home } = makeRepo()
			const marker = `resumed:\n  at: 2026-11-22T09:00:00Z\n  harness: claude-code\n  session: A\n  pid: 4242\n  started: ${started}\n`
			write(commonFolder(root), 'c', checkpoint({ updated: '2026-11-01' }, 'C', 'x', marker))
			const sessions = join(home, '.claude', 'sessions')
			mkdirSync(sessions, { recursive: true })
			if (state !== undefined) writeFileSync(join(sessions, '4242.json'), state)
			const read = () => listCheckpoints({ cwd: root, home, now: NOW, probe, env: {} }).checkpoints[0]?.liveness
			return { home, sessions, liveness: read }
		}
		const file = (fields: Record<string, unknown>) =>
			JSON.stringify({ pid: 4242, procStart: started, status: 'busy', version: '2.1.308', ...fields })

		it('is alive while the process runs the recorded session', () => {
			expect(setup(file({ sessionId: 'A' })).liveness()).toMatchObject({ state: 'alive', session: 'A' })
		})

		it('is dead after /clear starts another session in the same process', () => {
			expect(setup(file({ sessionId: 'B' })).liveness()).toMatchObject({
				state: 'dead',
				reason: 'pid 4242 now runs session B',
			})
		})

		it('is unknown, never dead, when the session file is missing', () => {
			expect(setup().liveness()?.state).toBe('unknown')
		})

		it('is unknown, never dead, when the session file is unreadable', () => {
			const { sessions, liveness } = setup()
			mkdirSync(join(sessions, '4242.json'))
			expect(liveness()?.state).toBe('unknown')
			expect(setup('{not json').liveness()?.state).toBe('unknown')
		})

		it('is unknown, never dead, when the session file has no sessionId', () => {
			expect(setup(file({})).liveness()?.state).toBe('unknown')
			expect(setup(file({ sessionId: '' })).liveness()?.state).toBe('unknown')
		})

		it('is unknown when the file names another pid', () => {
			expect(setup(file({ sessionId: 'B', pid: 1 })).liveness()?.state).toBe('unknown')
		})

		it('reads CLAUDE_CONFIG_DIR in place of ~/.claude', () => {
			const { home } = setup()
			const config = join(home, 'config')
			mkdirSync(join(config, 'sessions'), { recursive: true })
			writeFileSync(join(config, 'sessions', '4242.json'), file({ sessionId: 'B' }))
			expect(harnessSessionLookup(home, { CLAUDE_CONFIG_DIR: config })('claude-code', 4242)).toBe('B')
			expect(harnessSessionLookup(home, {})('claude-code', 4242)).toBeUndefined()
			expect(harnessSessionLookup(home, { CLAUDE_CONFIG_DIR: config })('codex', 4242)).toBeUndefined()
		})
	})

	it('probes with ps by default: a live pid running another program is dead, and so is a gone pid', () => {
		const { root, home } = makeRepo()
		const marker = (pid: number) =>
			`resumed:\n  at: 2026-11-22T09:00:00Z\n  harness: claude-code\n  pid: ${pid}\n  started: x\n`
		write(commonFolder(root), 'node', checkpoint({ updated: '2026-11-02' }, 'Node', 'x', marker(process.pid)))
		write(commonFolder(root), 'gone', checkpoint({ updated: '2026-11-01' }, 'Gone', 'x', marker(2 ** 22 + 7)))
		const rows = listCheckpoints({ cwd: root, home, now: NOW }).checkpoints
		expect(rows[0]?.liveness).toMatchObject({ state: 'dead', reason: expect.stringMatching(/^pid \d+ is now /) })
		expect(rows[1]?.liveness?.state).toMatch(/^(dead|unknown)$/)
	})

	it('lists another repo given its path, with here meaning the current checkout only', () => {
		const one = makeRepo()
		const two = makeRepo()
		write(commonFolder(two.root), 'theirs', checkpoint({ branch: 'main', updated: '2026-11-01' }, 'Theirs', 'x'))
		const list = listCheckpoints({ cwd: one.root, repoPath: two.root, home: one.home, now: NOW })
		expect(list.repo?.root).toBe(two.root)
		expect(list.checkpoints[0]).toMatchObject({ slug: 'theirs', checkedOut: two.root })
	})

	it('reads every home checkpoint outside a repo', () => {
		const dir = tempDir('checkpoint-norepo-')
		const home = join(dir, 'home')
		write(homeFolder(home), 'h', checkpoint({ repo: 'any/repo', updated: '2026-11-01' }, 'H', 'x'))
		const list = listCheckpoints({ cwd: dir, home, now: NOW })
		expect(list.repo).toBeNull()
		expect(list.folders.map((f) => f.folder)).toEqual(['home'])
		expect(list.checkpoints.map((c) => c.slug)).toEqual(['h'])
	})

	it('finds the repos under the folder that hold checkpoints outside a repo, once per common dir', () => {
		const { base, root, home } = makeRepo()
		const nested = join(base, 'group', 'lib')
		mkdirSync(nested, { recursive: true })
		sh(nested, 'init', '-q', '-b', 'main')
		mkdirSync(join(base, 'group', 'empty'))
		sh(join(base, 'group', 'empty'), 'init', '-q', '-b', 'main')
		sh(root, 'worktree', 'add', '-q', '-b', 'side', join(base, 'side'))
		const deep = join(base, 'a', 'b', 'c', 'deep')
		mkdirSync(deep, { recursive: true })
		sh(deep, 'init', '-q', '-b', 'main')
		write(commonFolder(root), 'mine', checkpoint({ branch: 'main', updated: '2026-11-02' }, 'Mine', 'x'))
		write(commonFolder(root), 'older', checkpoint({ branch: 'main', updated: '2026-11-01' }, 'Older', 'y'))
		write(commonFolder(nested), 'lib-work', checkpoint({ updated: '2026-11-03' }, 'Lib', 'z'))
		write(commonFolder(deep), 'too-deep', checkpoint({}, 'Deep', 'w'))
		const list = listCheckpoints({ cwd: base, home, now: NOW })
		expect(list.repo).toBeNull()
		expect(list.nearby?.under).toBe(base)
		expect(list.nearby?.repos.map((r) => [r.root, r.checkpoints.map((c) => c.slug)])).toEqual([
			[root, ['mine', 'older']],
			[nested, ['lib-work']],
		])
		expect(list.nearby?.repos[0]?.checkpoints[0]).toEqual({
			slug: 'mine',
			title: 'Mine',
			path: join(commonFolder(root), 'mine.md'),
			branch: 'main',
			updated: '2026-11-02',
			next: 'x',
		})
		expect(listCheckpoints({ cwd: base, home, now: NOW, scanDepth: 4 }).nearby?.repos).toHaveLength(3)
	})

	it('skips an unreadable folder and a folder whose .git is not a repo', () => {
		const dir = tempDir('checkpoint-norepo-')
		const locked = join(dir, 'locked')
		mkdirSync(join(locked, 'inner'), { recursive: true })
		mkdirSync(join(dir, 'broken', '.git'), { recursive: true })
		chmodSync(locked, 0o000)
		try {
			expect(listCheckpoints({ cwd: dir, home: join(dir, 'home'), now: NOW }).nearby?.repos).toEqual([])
		} finally {
			chmodSync(locked, 0o755)
		}
	})

	it('lists the unfinished plans in .cursor/plans and .agents/plans, and skips finished ones', () => {
		const { root, home } = makeRepo()
		write(commonFolder(root), 'saved', checkpoint({ branch: 'main', updated: '2000-01-01' }, 'Saved', 'Do A.'))
		const cursor = join(root, '.cursor', 'plans')
		const agents = join(root, '.agents', 'plans')
		mkdirSync(cursor, { recursive: true })
		mkdirSync(agents, { recursive: true })
		writeFileSync(join(cursor, 'export.plan.md'), CURSOR_PLAN)
		writeFileSync(join(agents, 'mission.plan.md'), sddPlan('active', 'pending'))
		writeFileSync(join(agents, 'landed.plan.md'), sddPlan('active', 'completed'))
		writeFileSync(join(agents, 'notes.md'), sddPlan('active', 'pending'))

		const list = listCheckpoints({ cwd: root, home, now: NOW, probe: neverProbe })
		expect(list.folders.filter((f) => f.folder === 'plan').map((f) => f.path)).toEqual([cursor, agents])
		const plans = list.checkpoints.filter((c) => c.kind === 'plan')
		expect(plans.map((c) => c.slug).sort()).toEqual(['export', 'mission'])
		expect(plans.find((c) => c.slug === 'export')).toMatchObject({
			title: 'Add the export',
			path: join(cursor, 'export.plan.md'),
			folder: 'plan',
			overview: 'Export the report as CSV.',
			todo: 'Write the CSV',
			todos: { done: 2, total: 3 },
			next: 'Write `toCsv` in src/csv.ts.',
			liveness: undefined,
		})
		expect(plans.find((c) => c.slug === 'mission')).toMatchObject({
			title: 'Mission',
			todo: 'Build it',
			next: undefined,
		})
		expect(plans[0]?.updated).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/)
		expect(list.checkpoints[list.checkpoints.length - 1]?.slug).toBe('saved')
		expect(list.checkpoints[list.checkpoints.length - 1]?.kind).toBeUndefined()
	})

	it('titles a plan with neither a name nor a heading by its slug', () => {
		const { root, home } = makeRepo()
		const dir = join(root, '.agents', 'plans')
		mkdirSync(dir, { recursive: true })
		writeFileSync(join(dir, 'bare.plan.md'), '---\ntodos:\n  - content: a\n---\n')
		const [row] = listCheckpoints({ cwd: root, home, now: NOW, probe: neverProbe }).checkpoints
		expect(row).toMatchObject({ kind: 'plan', slug: 'bare', title: 'bare', overview: undefined })
	})

	it("works out an unfinished plan's resume marker", () => {
		const { root, home } = makeRepo()
		const agents = join(root, '.agents', 'plans')
		mkdirSync(agents, { recursive: true })
		writeFileSync(
			join(agents, 'mission.plan.md'),
			sddPlan('active', 'pending').replace(
				'---\n\n#',
				'resumed:\n  at: 2026-11-22T09:00:00Z\n  harness: codex\n---\n\n#',
			),
		)
		const [row] = listCheckpoints({ cwd: root, home, now: NOW, probe: neverProbe }).checkpoints
		expect(row?.liveness).toMatchObject({ state: 'unknown', age: '3h' })
	})

	it('reads the row of a home checkpoint file the listing does not hold', () => {
		const { root, home } = makeRepo()
		write(homeFolder(home), 'elsewhere', checkpoint({ repo: 'other/repo', updated: '2026-11-21' }, 'Other', 'Do D.'))
		const list = listCheckpoints({ cwd: root, home, now: NOW, probe: neverProbe })
		expect(list.checkpoints).toEqual([])
		const row = rowForFile(join(homeFolder(home), 'elsewhere.md'), list, { cwd: root, home, now: NOW })
		expect(row).toMatchObject({ slug: 'elsewhere', folder: 'home', namesThisRepo: false, next: 'Do D.' })
	})

	it('has no nearby in a repo', () => {
		const { root, home } = makeRepo()
		expect(listCheckpoints({ cwd: root, home, now: NOW }).nearby).toBeUndefined()
	})

	it('throws NotARepoError for a repo path outside a repo', () => {
		const dir = tempDir('checkpoint-norepo-')
		expect(() => listCheckpoints({ cwd: dir, repoPath: dir, home: dir })).toThrow(NotARepoError)
	})
})

describe('formatList', () => {
	it('says there are none and names the folders', () => {
		const text = formatList({ repo: null, folders: [{ folder: 'home', path: '/h' }], checkpoints: [] })
		expect(text).toBe('No checkpoints in /h.\n')
	})

	it("names each row's repo outside a repo", () => {
		const dir = tempDir('checkpoint-norepo-')
		const home = join(dir, 'home')
		write(homeFolder(home), 'a', checkpoint({ repo: 'acme/app', branch: 'feat', updated: '2026-11-02' }, 'A', 'x'))
		write(homeFolder(home), 'b', checkpoint({ updated: '2026-11-01' }, 'B', 'y'))
		const text = formatList(listCheckpoints({ cwd: dir, home, now: NOW }))
		expect(text).toBe(
			[
				'A (a)',
				'  repo: acme/app',
				'  branch: feat',
				'  updated: 2026-11-02',
				'  next: x',
				`  in ${join(homeFolder(home), 'a.md')}`,
				'B (b)',
				'  repo: none',
				'  updated: 2026-11-01',
				'  next: y',
				`  in ${join(homeFolder(home), 'b.md')}`,
				'',
				'This folder is not in a git repo, so this lists only the checkpoints that belong to no repo.',
				"For a repo's, start the session in it or pass its path; `list --all` lists every repo's.",
				`No repo under ${dir} has checkpoints.`,
				'',
			].join('\n'),
		)
	})

	it('names the repos under the folder that hold checkpoints when none is listed here', () => {
		const text = formatList({
			repo: null,
			folders: [{ folder: 'home', path: '/h' }],
			checkpoints: [],
			nearby: {
				under: '/code',
				repos: [
					{
						root: '/code/app',
						commonDir: '/code/app/.git',
						checkpoints: [
							{
								slug: 'a',
								title: 'A',
								path: '/code/app/.git/repobuddy/checkpoints/a.md',
								branch: 'main',
								updated: '2026-11-02',
								next: 'x',
							},
							{ slug: 'b', title: 'B', path: '/code/app/.git/repobuddy/checkpoints/b.md' },
						],
					},
				],
			},
		})
		expect(text).toBe(
			[
				'No checkpoints in /h.',
				'',
				'This folder is not in a git repo, so this lists only the checkpoints that belong to no repo.',
				"For a repo's, start the session in it or pass its path; `list --all` lists every repo's.",
				'Repos under /code with checkpoints:',
				'/code/app',
				'  A (a)',
				'    branch: main',
				'    updated: 2026-11-02',
				'    next: x',
				'  B (b)',
				'',
			].join('\n'),
		)
	})

	it('renders a plan row with its todos', () => {
		const text = formatList({
			repo: { root: '/r', commonDir: '/r/.git', mainName: 'r', key: 'local/r-0' },
			folders: [],
			checkpoints: [
				{
					kind: 'plan',
					slug: 'export',
					title: 'Add the export',
					path: '/r/.cursor/plans/export.plan.md',
					folder: 'plan',
					updated: '2026-11-02T10:00:00Z',
					next: 'Write it.',
					dependsOn: [],
					waitsOn: [],
					todo: 'Write the CSV',
					todos: { done: 1, total: 2 },
					olderCopies: [],
				},
			],
		})
		expect(text).toBe(
			[
				'Add the export (export), a plan',
				'  updated: 2026-11-02T10:00:00Z',
				'  todos: 1 of 2 done',
				'  next todo: Write the CSV',
				'  next: Write it.',
				'  in /r/.cursor/plans/export.plan.md',
				'',
			].join('\n'),
		)
	})

	it('renders each row', () => {
		const text = formatList({
			repo: { root: '/r', commonDir: '/r/.git', mainName: 'r', key: 'local/r-0' },
			folders: [],
			checkpoints: [
				{
					slug: 'a',
					title: 'Fix A',
					path: '/r/.agents/repobuddy/checkpoints/a.md',
					folder: 'checkout',
					branch: 'feat',
					checkedOut: 'here',
					updated: '2026-11-02',
					next: 'Run it.',
					dependsOn: ['b'],
					waitsOn: ['b'],
					liveness: { state: 'unknown', age: '3h', reason: 'no pid or start time' },
					olderCopies: [{ path: '/c/a.md', folder: 'common', updated: '2026-11-01' }],
				},
			],
		})
		expect(text).toBe(
			[
				'Fix A (a)',
				'  branch: feat, here',
				'  updated: 2026-11-02',
				'  next: Run it.',
				'  waits on b',
				'  resumed 3h ago, not paused since: it may be open in another session, or that session ended (no pid or start time)',
				'  in this checkout',
				'  older copy in the common git dir: /c/a.md',
				'',
			].join('\n'),
		)
	})
})
