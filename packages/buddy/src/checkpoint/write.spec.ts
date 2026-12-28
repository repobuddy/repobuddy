import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from '@jest/globals'
import { NotARepoError, parseCheckpoint, procStartId, readRepo } from './list.js'
import { storeFolder } from './store.js'
import {
	carryOver,
	checkpointFolder,
	InvalidCheckpointError,
	markResumed,
	ResumedElsewhereError,
	validateCheckpoint,
	writeCheckpoint,
} from './write.js'

function sh(cwd: string, ...args: string[]) {
	return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}

function tempDir(prefix: string) {
	return realpathSync(mkdtempSync(join(tmpdir(), prefix)))
}

/** A repo with one commit on `main`, checked out in a folder named `app`, and an empty home folder. */
function makeRepo() {
	const base = tempDir('checkpoint-write-')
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

const repoStore = (root: string, home: string) => storeFolder(home, readRepo(root)?.key as string)

const TEXT =
	'---\nbranch: main\nupdated: 2026-11-22\n---\n\n# Fix it\n\n## NEXT — resume here\n\nRun it.\n\n## Not in git\n\nnothing\n'

describe('validateCheckpoint', () => {
	it('accepts a checkpoint with front matter, NEXT and Not in git', () => {
		expect(() => validateCheckpoint(TEXT)).not.toThrow()
	})

	it.each([
		['no front matter', '# Fix it\n\n## NEXT\n\nRun it.\n\n## Not in git\n\nnothing\n', /front matter/],
		['an unclosed front matter', '---\nbranch: main\n\n## NEXT\n\n## Not in git\n', /front matter/],
		['no NEXT', '---\nbranch: main\n---\n\n## Not in git\n\nnothing\n', /## NEXT/],
		['no Not in git', '---\nbranch: main\n---\n\n## NEXT\n\nRun it.\n', /## Not in git/],
	])('rejects %s', (_name, text, message) => {
		expect(() => validateCheckpoint(text)).toThrow(message)
	})
})

describe('checkpointFolder', () => {
	it("is the repo's store folder from a linked worktree too", () => {
		const { base, root, home } = makeRepo()
		const linked = join(base, 'linked')
		sh(root, 'worktree', 'add', '-q', '-b', 'side', linked)
		expect(checkpointFolder({ cwd: linked, home })).toBe(repoStore(root, home))
	})

	it('is the repo the path is in', () => {
		const { base, root, home } = makeRepo()
		expect(checkpointFolder({ cwd: base, repoPath: 'app', home })).toBe(repoStore(root, home))
	})

	it('is the home folder with toHome, or outside a repo', () => {
		const { base, root, home } = makeRepo()
		const folder = join(home, '.agents', 'repobuddy', 'checkpoints')
		expect(checkpointFolder({ cwd: root, home, toHome: true })).toBe(folder)
		expect(checkpointFolder({ cwd: base, home })).toBe(folder)
	})

	it('defaults to the repo the current directory is in', () => {
		expect(checkpointFolder()).toBe(repoStore(process.cwd(), homedir()))
	})

	it('throws NotARepoError for a repo path outside a repo', () => {
		const { base, home } = makeRepo()
		expect(() => checkpointFolder({ cwd: base, repoPath: '.', home })).toThrow(NotARepoError)
	})
})

describe('writeCheckpoint', () => {
	it("writes the text to <slug>.md in the repo's store folder, creating it", () => {
		const { root, home } = makeRepo()
		const now = new Date('2026-11-22T10:00:00.500Z')
		const path = writeCheckpoint({ slug: 'fix-it', content: TEXT, cwd: root, home, now })
		expect(path).toBe(join(repoStore(root, home), 'fix-it.md'))
		const commit = sh(root, 'rev-parse', '--short', 'HEAD')
		expect(readFileSync(path, 'utf8')).toBe(
			TEXT.replace(
				'branch: main\nupdated: 2026-11-22\n',
				`repo: app\nbranch: main\ncommit: ${commit}\ncreated: 2026-11-22T10:00:00Z\nupdated: 2026-11-22T10:00:00Z\n`,
			),
		)
		expect(sh(root, 'status', '--porcelain')).toBe('')
	})

	it('replaces an existing checkpoint and ends the file with a newline', () => {
		const { root, home } = makeRepo()
		writeCheckpoint({ slug: 'fix-it', content: TEXT, cwd: root, home })
		const path = writeCheckpoint({
			slug: 'fix-it',
			content: TEXT.replace('Run it.', 'Run it again.').trimEnd(),
			cwd: root,
			home,
		})
		expect(readFileSync(path, 'utf8')).toContain('Run it again.\n\n## Not in git\n\nnothing\n')
	})

	it('derives repo, branch and commit from the checkout, keeps created, and removes a resumed block', () => {
		const { base, root, home } = makeRepo()
		sh(root, 'remote', 'add', 'origin', 'git@github.com:acme/app.git')
		const linked = join(base, 'linked')
		sh(root, 'worktree', 'add', '-q', '-b', 'side', linked)
		const given = TEXT.replace(
			'branch: main\n',
			'focus: it\nrepo: wrong\nbranch: wrong\ncommit: 0000000\ncreated: 2026-01-01\nresumed:\n  at: 2026-11-22T09:00:00Z\n',
		)
		const first = writeCheckpoint({
			slug: 'fix-it',
			content: TEXT,
			cwd: linked,
			home,
			now: new Date('2026-11-20T00:00:00Z'),
		})
		writeFileSync(
			first,
			`${readFileSync(first, 'utf8').replace('---\n\n#', 'resumed:\n  at: 2026-11-22T09:00:00Z\n---\n\n#')}`,
		)
		const path = writeCheckpoint({
			slug: 'fix-it',
			content: given,
			cwd: linked,
			home,
			now: new Date('2026-11-22T10:00:00Z'),
			resumedAt: '2026-11-22T09:00:00Z',
		})
		const parsed = parseCheckpoint(readFileSync(path, 'utf8'))
		expect(parsed.fields).toEqual({
			focus: 'it',
			repo: 'github.com/acme/app',
			branch: 'side',
			commit: sh(linked, 'rev-parse', '--short', 'HEAD'),
			created: '2026-11-20T00:00:00Z',
			updated: '2026-11-22T10:00:00Z',
		})
		expect(parsed.resumed).toBeUndefined()
	})

	it("keeps this session's resumed block with keepResumed", () => {
		const { root, home } = makeRepo()
		const path = writeCheckpoint({ slug: 'fix-it', content: TEXT, cwd: root, home })
		const { at } = markResumed({
			path,
			harness: 'claude-code',
			session: 's1',
			pid: 42,
			now: new Date('2026-11-22T09:00:00Z'),
			startOf: () => 'Sun Nov 22 08:59:00 2026',
			startIdOf: () => undefined,
		})
		writeCheckpoint({ slug: 'fix-it', content: TEXT, cwd: root, home, resumedAt: at, keepResumed: true })
		expect(parseCheckpoint(readFileSync(path, 'utf8')).resumed).toEqual({
			at,
			harness: 'claude-code',
			session: 's1',
			pid: '42',
			started: 'Sun Nov 22 08:59:00 2026',
		})
		writeCheckpoint({ slug: 'fix-it', content: TEXT, cwd: root, home, resumedAt: at })
		expect(parseCheckpoint(readFileSync(path, 'utf8')).resumed).toBeUndefined()
	})

	it('keeps the branch and commit of the file it replaces with keepBranch', () => {
		const { root, home } = makeRepo()
		sh(root, 'switch', '-q', '-c', 'feat')
		sh(root, 'commit', '-q', '--allow-empty', '-m', 'feat')
		const commit = sh(root, 'rev-parse', '--short', 'HEAD')
		writeCheckpoint({ slug: 'fix-it', content: TEXT, cwd: root, home })
		sh(root, 'switch', '-q', 'main')

		const path = writeCheckpoint({ slug: 'fix-it', content: TEXT, cwd: root, home, keepBranch: true })

		expect(parseCheckpoint(readFileSync(path, 'utf8')).fields).toMatchObject({ branch: 'feat', commit })
	})

	it('takes the branch of the checkout with keepBranch when there is no earlier file', () => {
		const { root, home } = makeRepo()
		const path = writeCheckpoint({ slug: 'fix-it', content: TEXT, cwd: root, home, keepBranch: true })
		expect(parseCheckpoint(readFileSync(path, 'utf8')).fields['branch']).toBe('main')
	})

	it.each([
		['no commit', 'branch: feat\n', { branch: 'feat', commit: 'none' }],
		['no branch', '', { branch: 'main' }],
	])('with keepBranch, handles an earlier file with %s', (_name, fields, expected) => {
		const { root, home } = makeRepo()
		const folder = repoStore(root, home)
		mkdirSync(folder, { recursive: true })
		writeFileSync(join(folder, 'fix-it.md'), TEXT.replace('branch: main\n', fields))

		const path = writeCheckpoint({ slug: 'fix-it', content: TEXT, cwd: root, home, keepBranch: true })

		expect(parseCheckpoint(readFileSync(path, 'utf8')).fields).toMatchObject(expected)
	})

	it('needs resumedAt to keep the resumed block', () => {
		const { root, home } = makeRepo()
		expect(() => writeCheckpoint({ slug: 'fix-it', content: TEXT, cwd: root, home, keepResumed: true })).toThrow(
			InvalidCheckpointError,
		)
	})

	it('refuses to overwrite a checkpoint another session resumed since, unless forced', () => {
		const { root, home } = makeRepo()
		const path = writeCheckpoint({ slug: 'fix-it', content: TEXT, cwd: root, home })
		markResumed({ path, harness: 'claude-code', session: 'other', now: new Date('2026-11-22T11:00:00Z') })
		expect(() => writeCheckpoint({ slug: 'fix-it', content: TEXT, cwd: root, home })).toThrow(ResumedElsewhereError)
		expect(() =>
			writeCheckpoint({ slug: 'fix-it', content: TEXT, cwd: root, home, resumedAt: '2026-11-22T10:00:00Z' }),
		).toThrow(/after this one \(2026-11-22T10:00:00Z\)/)
		writeCheckpoint({ slug: 'fix-it', content: TEXT, cwd: root, home, force: true })
		expect(parseCheckpoint(readFileSync(path, 'utf8')).resumed).toBeUndefined()
	})

	it('keeps the given fields in the home folder, with none for a missing branch and commit', () => {
		const { root, home } = makeRepo()
		const path = writeCheckpoint({
			slug: 'fix-it',
			content: '---\nrepo: acme/far\n---\n\n## NEXT\n\nGo.\n\n## Not in git\n\nnothing',
			cwd: root,
			home,
			toHome: true,
			now: new Date('2026-11-22T10:00:00Z'),
		})
		expect(parseCheckpoint(readFileSync(path, 'utf8')).fields).toEqual({
			repo: 'acme/far',
			branch: 'none',
			commit: 'none',
			created: '2026-11-22T10:00:00Z',
			updated: '2026-11-22T10:00:00Z',
		})
	})

	it.each(['Fix-It', 'fix_it', '../fix', 'fix-', ''])('rejects the slug %j', (slug) => {
		const { root, home } = makeRepo()
		expect(() => writeCheckpoint({ slug, content: TEXT, cwd: root, home })).toThrow(InvalidCheckpointError)
	})
})

describe('markResumed', () => {
	const now = new Date('2026-11-22T10:15:00.123Z')

	it('adds the block at the end of the front matter and returns its at', () => {
		const { root, home } = makeRepo()
		const path = writeCheckpoint({ slug: 'fix-it', content: TEXT, cwd: root, home })
		const result = markResumed({
			path,
			harness: 'claude-code',
			session: 's1',
			pid: 42,
			now,
			startOf: () => 'Sun Nov 22 10:00:00 2026',
			startIdOf: () => 'boot-a:100',
		})
		expect(result).toEqual({ path, at: '2026-11-22T10:15:00Z' })
		expect(parseCheckpoint(readFileSync(path, 'utf8')).resumed).toEqual({
			at: '2026-11-22T10:15:00Z',
			harness: 'claude-code',
			session: 's1',
			pid: '42',
			started: 'Sun Nov 22 10:00:00 2026',
			'start-id': 'boot-a:100',
		})
		expect(readFileSync(path, 'utf8')).toMatch(/\nupdated: \S+\nresumed:\n {2}at: 2026-11-22T10:15:00Z\n/)
	})

	it('replaces an older block and keeps the body', () => {
		const { root, home } = makeRepo()
		const old = TEXT.replace(
			'---\n\n#',
			'resumed:\n  at: 2026-01-01T00:00:00Z\n  harness: codex\n  session: old\n---\n\n#',
		)
		const path = writeCheckpoint({ slug: 'fix-it', content: TEXT, cwd: root, home })
		writeFileSync(path, old)
		markResumed({ path, harness: 'claude-code', session: 's2', now })
		const text = readFileSync(path, 'utf8')
		expect(text.match(/^resumed:/gm)).toHaveLength(1)
		expect(text).not.toContain('old')
		expect(parseCheckpoint(text).resumed).toEqual({ at: '2026-11-22T10:15:00Z', harness: 'claude-code', session: 's2' })
		expect(text.endsWith('## Not in git\n\nnothing\n')).toBe(true)
	})

	it('marks a plan file, which has no `## Not in git` section, and still refuses one with no front matter', () => {
		const { root } = makeRepo()
		const dir = join(root, '.cursor', 'plans')
		mkdirSync(dir, { recursive: true })
		const path = join(dir, 'x.plan.md')
		writeFileSync(path, '---\nname: X\ntodos:\n  - content: a\n    status: pending\n---\n\n# X\n')
		markResumed({ path, harness: 'claude-code', session: 's1', now })
		const text = readFileSync(path, 'utf8')
		expect(text).toContain('    status: pending\nresumed:\n  at: 2026-11-22T10:15:00Z\n')
		expect(text.endsWith('---\n\n# X\n')).toBe(true)
		writeFileSync(path, '# X\n')
		expect(() => markResumed({ path, harness: 'claude-code', session: 's1', now })).toThrow(InvalidCheckpointError)
	})

	it('leaves started out when the start time cannot be read', () => {
		const { root, home } = makeRepo()
		const path = writeCheckpoint({ slug: 'fix-it', content: TEXT, cwd: root, home })
		markResumed({
			path,
			harness: 'claude-code',
			session: 's1',
			pid: 42,
			now,
			startOf: () => undefined,
			startIdOf: () => undefined,
		})
		expect(parseCheckpoint(readFileSync(path, 'utf8')).resumed).toEqual({
			at: '2026-11-22T10:15:00Z',
			harness: 'claude-code',
			session: 's1',
			pid: '42',
		})
	})

	it('reads the start time of a live process with ps, and stamps the current time', () => {
		const { root, home } = makeRepo()
		const path = writeCheckpoint({ slug: 'fix-it', content: TEXT, cwd: root, home })
		const before = Date.now()
		const { at } = markResumed({ path, harness: 'claude-code', session: 's1', pid: process.pid })
		expect(Date.parse(at)).toBeGreaterThanOrEqual(Math.floor(before / 1000) * 1000)
		const resumed = parseCheckpoint(readFileSync(path, 'utf8')).resumed
		expect(resumed?.pid).toBe(String(process.pid))
		expect(resumed?.started).toMatch(/\d{4}$/)
		expect((resumed as Record<string, string>)['start-id']).toBe(procStartId(process.pid))
	})

	it('leaves started out for a process that does not exist', () => {
		const { root, home } = makeRepo()
		const path = writeCheckpoint({ slug: 'fix-it', content: TEXT, cwd: root, home })
		markResumed({ path, harness: 'claude-code', session: 's1', pid: 2 ** 22 + 1 })
		expect(parseCheckpoint(readFileSync(path, 'utf8')).resumed?.started).toBeUndefined()
	})

	it('throws for a missing file', () => {
		const { root } = makeRepo()
		expect(() => markResumed({ path: join(root, 'nope.md'), harness: 'h', session: 's' })).toThrow(
			InvalidCheckpointError,
		)
	})
})

describe('carryOver', () => {
	const old = [
		'## Settled decisions',
		'',
		'- Use UTC: user said.',
		'- Keep the slug,',
		'  even on a rename.',
		'',
		'## Dead ends',
		'',
		'Polling failed because it races.',
		'',
		'## Not in git',
		'',
		'nothing',
	].join('\n')

	it('appends the entries a section lacks', () => {
		const text =
			'## NEXT\n\nGo.\n\n## Settled decisions\n\n- Use UTC: user said.\n- New one.\n\n## Not in git\n\nnothing\n'

		expect(carryOver(text, old)).toBe(
			'## NEXT\n\nGo.\n\n## Settled decisions\n\n- Use UTC: user said.\n- New one.\n- Keep the slug,\n  even on a rename.\n\n## Dead ends\n\nPolling failed because it races.\n\n## Not in git\n\nnothing\n',
		)
	})

	it('adds a section at the end when nothing comes after it', () => {
		expect(carryOver('## NEXT\n\nGo.\n', '## Dead ends\n\n- a\n')).toBe('## NEXT\n\nGo.\n\n## Dead ends\n\n- a\n')
	})

	it('changes nothing when there is nothing to carry', () => {
		const text = '## NEXT\n\nGo.\n'
		expect(carryOver(text, '## NEXT\n\nOld.\n')).toBe(text)
		expect(carryOver(`${text}\n## Dead ends\n\n- a\n`, '## Dead ends\n\n* a\n')).toBe(`${text}\n## Dead ends\n\n- a\n`)
	})
})

describe('writeCheckpoint --continues', () => {
	const body = '# T\n\n## NEXT\n\nGo.\n\n## Not in git\n\nnothing\n'

	function store() {
		const base = mkdtempSync(join(tmpdir(), 'checkpoint-continues-'))
		const options = { cwd: base, home: join(base, 'home') }
		writeCheckpoint({
			...options,
			slug: 'old',
			content: `---\n---\n\n${body}\n## Dead ends\n\n- Polling races.\n`,
		})
		return options
	}

	it("merges the old checkpoint's dead ends into the new one", () => {
		const options = store()

		const path = writeCheckpoint({ ...options, slug: 'new', content: `---\n---\n\n${body}`, continues: ['old'] })

		expect(readFileSync(path, 'utf8')).toContain('## Dead ends\n\n- Polling races.\n\n## Not in git')
	})

	it.each(['new', 'missing'])('refuses to continue %s, writing nothing', (slug) => {
		const options = store()

		expect(() =>
			writeCheckpoint({ ...options, slug: 'new', content: `---\n---\n\n${body}`, continues: [slug] }),
		).toThrow(InvalidCheckpointError)
		expect(existsSync(join(options.home, '.agents', 'repobuddy', 'checkpoints', 'new.md'))).toBe(false)
	})
})
