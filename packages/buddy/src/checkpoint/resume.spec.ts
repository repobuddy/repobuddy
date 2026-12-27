import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from '@jest/globals'
import { parseCheckpoint } from './list.js'
import { formatResume, notInGitItems, type ResumeOptions, resumeCheckpoint, statusPath } from './resume.js'

const NOW = new Date('2026-11-22T12:00:00Z')

function sh(cwd: string, ...args: string[]) {
	return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}

/** A repo with one commit on `main`, checked out in a folder named `app`, and an empty home folder. */
function makeRepo() {
	const base = realpathSync(mkdtempSync(join(tmpdir(), 'checkpoint-resume-')))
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

function save(root: string, slug: string, fields: Record<string, string>, notInGit = 'nothing') {
	const dir = join(root, '.git', 'repobuddy', 'checkpoints')
	mkdirSync(dir, { recursive: true })
	const fm = Object.entries(fields)
		.map(([k, v]) => `${k}: ${v}`)
		.join('\n')
	const path = join(dir, `${slug}.md`)
	writeFileSync(
		path,
		`---\n${fm}\n---\n\n# Fix ${slug}\n\n## NEXT — resume here\n\nGo.\n\n## Not in git\n\n${notInGit}\n`,
	)
	return path
}

function run(cwd: string, home: string, target: string, extra: Partial<ResumeOptions> = {}) {
	return resumeCheckpoint({
		target,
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

const head = (root: string) => sh(root, 'rev-parse', '--short', 'HEAD')

describe('resumeCheckpoint', () => {
	it('continues here and writes the marker when every check passes', () => {
		const { root, home } = makeRepo()
		const path = save(root, 'fix-it', { repo: 'app', branch: 'main', commit: head(root) })
		const result = run(root, home, 'fix-it')
		expect(result).toMatchObject({
			verdict: 'continue',
			stop: false,
			path,
			findings: [],
			resumedAt: NOW.toISOString().replace('.000', ''),
		})
		expect(parseCheckpoint(readFileSync(path, 'utf8')).resumed).toEqual({
			at: '2026-11-22T12:00:00Z',
			harness: 'claude-code',
			session: 's1',
		})
		expect(formatResume(result)).toBe(`verdict: continue\npath: ${path}\nresumed at: 2026-11-22T12:00:00Z\n`)
	})

	it('stops with the exact line when another checkout holds the branch, and writes nothing', () => {
		const { base, root, home } = makeRepo()
		const linked = join(base, 'linked')
		sh(root, 'worktree', 'add', '-q', '-b', 'side', linked)
		const path = save(root, 'fix-it', { repo: 'app', branch: 'side', commit: head(root) })
		const before = readFileSync(path, 'utf8')
		const result = run(root, home, 'fix-it', { confirmed: true })
		expect(result.verdict).toBe('checked-out-elsewhere')
		expect(result.stop).toBe(true)
		// The line before it says to copy it: printed bare, agents fold it into a sentence of their own.
		expect(formatResume(result)).toMatch(
			/^verdict: checked-out-elsewhere\nreport this stop with the next line first, .*:\n/,
		)
		expect(formatResume(result)).toContain(`:\nBranch side is checked out at ${linked}.\n`)
		expect(formatResume(result)).toContain('not resumed: this verdict stops the resume')
		expect(readFileSync(path, 'utf8')).toBe(before)
	})

	it('stops when no checkout holds the branch', () => {
		const { root, home } = makeRepo()
		save(root, 'fix-it', { repo: 'app', branch: 'gone', commit: 'none' })
		const result = run(root, home, 'fix-it')
		expect(result.verdict).toBe('not-checked-out')
		expect(result.findings[0]?.message).toBe('Branch gone is not checked out in any worktree of this repo.')
		expect(formatResume(result)).toMatch(
			/\nreport this stop with the next line first, .*:\nBranch gone is not checked out/,
		)
	})

	it('stops when the checkpoint names another repo', () => {
		const { root, home } = makeRepo()
		save(root, 'fix-it', { repo: 'acme/other', branch: 'main' })
		expect(run(root, home, 'fix-it').verdict).toBe('repo-unknown')
	})

	it('reports the commits since the checkpoint with their range, and asks', () => {
		const { root, home } = makeRepo()
		const commit = head(root)
		const path = save(root, 'fix-it', { repo: 'app', branch: 'main', commit })
		writeFileSync(join(root, 'a.txt'), 'a\n')
		sh(root, 'add', 'a.txt')
		sh(root, 'commit', '-q', '-m', 'a')
		const result = run(root, home, 'fix-it')
		expect(result.verdict).toBe('commits-since')
		expect(result.stop).toBe(false)
		expect(result.findings[0]).toMatchObject({ range: `${commit}..HEAD`, count: 1 })
		expect(formatResume(result)).toContain(`1 commit since the checkpoint: git log ${commit}..HEAD --oneline`)
		expect(formatResume(result)).toContain('ask the user, then run again with --confirmed')
		expect(parseCheckpoint(readFileSync(path, 'utf8')).resumed).toBeUndefined()

		const confirmed = run(root, home, 'fix-it', { confirmed: true })
		expect(confirmed.verdict).toBe('continue')
		expect(confirmed.findings).toHaveLength(1)
		expect(parseCheckpoint(readFileSync(path, 'utf8')).resumed?.at).toBe('2026-11-22T12:00:00Z')
	})

	it('reports a commit that is not in the history', () => {
		const { root, home } = makeRepo()
		save(root, 'fix-it', { repo: 'app', branch: 'main', commit: 'deadbee' })
		const result = run(root, home, 'fix-it')
		expect(result.findings[0]).toMatchObject({ kind: 'commits-since', count: null })
	})

	it('reports a dependency that still has a checkpoint', () => {
		const { root, home } = makeRepo()
		save(root, 'first', { repo: 'app', branch: 'none' })
		save(root, 'fix-it', { repo: 'app', branch: 'main', commit: head(root), 'depends-on': '[first, done]' })
		const result = run(root, home, 'fix-it')
		expect(result.verdict).toBe('depends-on')
		expect(result.findings[0]?.message).toBe('Depends on first, which still has a checkpoint.')
	})

	it('names a missing ## Not in git change, and leaves prose items to check by hand', () => {
		const { root, home } = makeRepo()
		writeFileSync(join(root, 'README.md'), 'changed\n')
		save(
			root,
			'fix-it',
			{ repo: 'app', branch: 'main', commit: head(root) },
			'- ` M README.md`\n- ?? src/new.ts\n- the dev server on port 3000',
		)
		const result = run(root, home, 'fix-it')
		expect(result.verdict).toBe('missing-not-in-git')
		expect(result.findings[0]).toMatchObject({ missing: ['?? src/new.ts'] })
		expect(result.unchecked).toEqual(['the dev server on port 3000'])
		expect(formatResume(result)).toContain('check by hand (## Not in git): the dev server on port 3000')
	})

	it('asks before opening a checkpoint whose session may still run', () => {
		const { root, home } = makeRepo()
		const path = save(root, 'fix-it', { repo: 'app', branch: 'main', commit: head(root) })
		writeFileSync(
			path,
			readFileSync(path, 'utf8').replace(
				'---\n\n#',
				'resumed:\n  at: 2026-11-22T09:00:00Z\n  harness: codex\n---\n\n#',
			),
		)
		const result = run(root, home, 'fix-it')
		expect(result.verdict).toBe('in-use')
		expect(result.findings[0]?.message).toMatch(/^Resumed 3h ago, not paused since/)
	})

	it('says when the session that resumed it still runs', () => {
		const { root, home } = makeRepo()
		const path = save(root, 'fix-it', { repo: 'app', branch: 'main', commit: head(root) })
		writeFileSync(
			path,
			readFileSync(path, 'utf8').replace(
				'---\n\n#',
				'resumed:\n  at: 2026-11-22T09:00:00Z\n  harness: claude-code\n  session: other\n  pid: 42\n  started: Sun\n---\n\n#',
			),
		)
		const result = run(root, home, 'fix-it', {
			probe: () => ({ comm: 'claude', started: 'Sun' }),
			sessionLookup: () => 'other',
		})
		expect(result.findings[0]).toMatchObject({ kind: 'in-use', state: 'alive', message: 'Open in session `other`.' })
	})

	it('opens a path the listing does not hold, from another repo', () => {
		const { root, home } = makeRepo()
		const other = makeRepo()
		save(root, 'near', { repo: 'app', branch: 'none' })
		const path = save(other.root, 'far', { repo: 'elsewhere', branch: 'main', 'depends-on': '[near, gone]' })
		const result = run(root, home, path)
		expect(result).toMatchObject({ verdict: 'repo-unknown', slug: 'far', path })
		expect(result.row?.waitsOn).toEqual(['near'])
	})

	it('opens the older copy a path names', () => {
		const { root, home } = makeRepo()
		save(root, 'fix-it', { repo: 'app', branch: 'none', updated: '2026-11-22' })
		const dir = join(root, '.agents', 'repobuddy', 'checkpoints')
		mkdirSync(dir, { recursive: true })
		const older = join(dir, 'fix-it.md')
		writeFileSync(
			older,
			'---\nrepo: app\nbranch: none\nupdated: 2026-01-01\n---\n\n## NEXT\n\nGo.\n\n## Not in git\n\nnothing\n',
		)
		const result = run(root, home, older)
		expect(result).toMatchObject({ verdict: 'continue', path: older })
	})

	it('opens an unfinished plan by its slug and marks the plan file itself', () => {
		const { root, home } = makeRepo()
		const dir = join(root, '.cursor', 'plans')
		mkdirSync(dir, { recursive: true })
		const path = join(dir, 'csv-export.plan.md')
		writeFileSync(path, '---\nname: CSV export\ntodos:\n  - content: Write it\n    status: pending\n---\n\n# CSV\n')
		const result = run(root, home, 'csv-export')
		expect(result).toMatchObject({ verdict: 'continue', slug: 'csv-export', path, title: 'CSV export', findings: [] })
		expect(result.row?.kind).toBe('plan')
		expect(parseCheckpoint(readFileSync(path, 'utf8')).resumed).toMatchObject({ session: 's1' })
	})

	it('opens a finished plan its path names, which the listing leaves out', () => {
		const { root, home } = makeRepo()
		const dir = join(root, '.agents', 'plans')
		mkdirSync(dir, { recursive: true })
		const path = join(dir, 'done.plan.md')
		writeFileSync(path, '---\ntodos:\n  - content: Ship\n    status: completed\n---\n\n# Done\n')
		expect(run(root, home, 'done').verdict).toBe('not-found')
		const result = run(root, home, path)
		expect(result).toMatchObject({ verdict: 'continue', slug: 'done', path })
		expect(result.row).toMatchObject({ kind: 'plan', todos: { done: 1, total: 1 }, todo: undefined })
	})

	it('names a missing plan by its slug', () => {
		const { root, home } = makeRepo()
		expect(run(root, home, join(root, '.cursor', 'plans', 'gone.plan.md')).slug).toBe('gone')
	})

	it('is not found, and names the repo under the current folder that holds it', () => {
		const { base, root, home } = makeRepo()
		save(root, 'fix-it', { repo: 'app', branch: 'main' })
		const result = run(base, home, 'fix-it')
		expect(result).toMatchObject({ verdict: 'not-found', stop: true, findings: [{ nearby: [{ root }] }] })
		expect(result.findings[0]?.message).toBe(`No checkpoint fix-it in the home folder; it is in the repo at ${root}.`)
		expect(run(root, home, 'nope').findings[0]?.message).toBe(`No checkpoint nope in this repo (${root}).`)
		expect(run(root, home, join(root, 'nope.md')).verdict).toBe('not-found')
	})

	it('continues outside a repo, leaving ## Not in git to check by hand', () => {
		const { base, home } = makeRepo()
		const dir = join(home, '.agents', 'repobuddy', 'checkpoints')
		mkdirSync(dir, { recursive: true })
		writeFileSync(
			join(dir, 'loose.md'),
			'---\nbranch: none\ncommit: none\n---\n\n## NEXT\n\nGo.\n\n## Not in git\n\n M notes.md\n',
		)
		const result = run(base, home, 'loose')
		expect(result).toMatchObject({ verdict: 'continue', unchecked: [' M notes.md'] })
	})
})

describe('notInGitItems', () => {
	it('reads the items without bullets, and none for nothing', () => {
		expect(notInGitItems('## Not in git\n\nnothing\n')).toEqual([])
		expect(notInGitItems('## NEXT\n\nGo.\n')).toEqual([])
		expect(notInGitItems('## Not in git\n\n```\n M a.ts\n```\n1. b\n* c\n\n## Suggested skills\n\n- d\n')).toEqual([
			' M a.ts',
			'b',
			'c',
		])
	})
})

describe('statusPath', () => {
	it.each([
		[' M src/a.ts', 'src/a.ts'],
		['M  src/a.ts', 'src/a.ts'],
		['?? notes.md', 'notes.md'],
		['R  old.ts -> new.ts', 'new.ts'],
		['M `src/a.ts` — half done', 'src/a.ts'],
		['A deployed preview', undefined],
		['M Makefile', undefined],
		['the dev server on port 3000', undefined],
	])('%j is %j', (item, path) => {
		expect(statusPath(item)).toBe(path)
	})
})
