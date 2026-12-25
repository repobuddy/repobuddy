import { execFileSync } from 'node:child_process'
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	realpathSync,
	renameSync,
	rmSync,
	writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { describe, expect, it } from '@jest/globals'
import { commitCheckpoints } from './commit.js'
import { deleteCheckpoint } from './delete.js'
import { formatList, listCheckpoints, parseCheckpoint, readRepo } from './list.js'
import { resumeCheckpoint } from './resume.js'
import { repoKey, storeFolder, storeKeys, storeRoot } from './store.js'
import { ResumedElsewhereError, writeCheckpoint } from './write.js'

function sh(cwd: string, ...args: string[]) {
	return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}

function tempDir() {
	return realpathSync(mkdtempSync(join(tmpdir(), 'checkpoint-store-')))
}

/** A repo with one commit on `main`, with `origin` set to `url` when one is given. */
function makeRepo(base: string, name: string, url?: string) {
	const root = join(base, name)
	mkdirSync(root, { recursive: true })
	sh(root, 'init', '-q', '-b', 'main')
	sh(root, 'config', 'user.email', 'test@example.com')
	sh(root, 'config', 'user.name', 'test')
	sh(root, 'config', 'commit.gpgsign', 'false')
	sh(root, 'config', 'core.hooksPath', '/dev/null')
	writeFileSync(join(root, 'README.md'), 'x\n')
	sh(root, 'add', 'README.md')
	sh(root, 'commit', '-q', '-m', 'init')
	if (url) sh(root, 'remote', 'add', 'origin', url)
	return root
}

function setup(url: string | undefined = 'git@github.com:acme/app.git') {
	const base = tempDir()
	const home = join(base, 'home')
	mkdirSync(home)
	return { base, home, root: makeRepo(base, 'app', url) }
}

const text = (title: string, fields = '') =>
	`---\n${fields}---\n\n# ${title}\n\n## NEXT — resume here\n\nGo.\n\n## Not in git\n\nnothing\n`

function put(dir: string, slug: string, content: string) {
	mkdirSync(dir, { recursive: true })
	const path = join(dir, `${slug}.md`)
	writeFileSync(path, content)
	return path
}

const commonDirFolder = (root: string) => join(root, '.git', 'repobuddy', 'checkpoints')

const list = (cwd: string, home: string, all = false) => listCheckpoints({ cwd, home, all })

const resume = (cwd: string, home: string, target: string) =>
	resumeCheckpoint({ target, cwd, home, harness: 'claude-code', session: 's1', probe: () => 'gone' })

describe('repoKey', () => {
	it.each([
		['git@github.com:Acme/App.git', 'github.com/acme/app'],
		['https://github.com/acme/app', 'github.com/acme/app'],
		['https://user:token@github.com/acme/app.git/', 'github.com/acme/app'],
		['ssh://git@github.com:22/acme/app.git', 'github.com/acme/app'],
		['git@gitlab.example.com:group/sub/app.git', 'gitlab.example.com/group/sub/app'],
		['work-alias:acme/app', 'work-alias/acme/app'],
		['https://host.example/../x/./app', 'host.example/x/app'],
	])('keys %s as %s', (url, key) => {
		expect(repoKey(url, '/code/app')).toBe(key)
	})

	it('keeps apart the same owner/name on two hosts, and a fork from its upstream', () => {
		const keys = ['git@github.com:acme/app', 'git@gitlab.com:acme/app', 'git@github.com:me/app'].map((u) =>
			repoKey(u, '/code/app'),
		)
		expect(new Set(keys).size).toBe(3)
	})

	it.each([[null], ['/srv/git/app.git'], ['../app'], ['file:///srv/git/app.git'], ['C:\\git\\app'], ['https://host']])(
		'keys %s by the main checkout folder and its path',
		(url) => {
			expect(repoKey(url, '/code/app')).toMatch(/^local\/app-[0-9a-f]{8}$/)
		},
	)

	it('gives two folders of one name with no remote their own keys', () => {
		expect(repoKey(null, '/a/app')).not.toBe(repoKey(null, '/b/app'))
	})
})

describe('storeKeys', () => {
	it('has none before anything is stored', () => {
		expect(storeKeys(tempDir())).toEqual([])
	})
})

describe('a repository with no remote', () => {
	it('shares one key across its worktrees, and keeps it when deleted and made again in place', () => {
		const { base, home, root } = setup('')
		const linked = join(base, 'linked')
		sh(root, 'worktree', 'add', '-q', '-b', 'side', linked)
		const key = readRepo(root)?.key
		expect(readRepo(linked)?.key).toBe(key)
		const path = writeCheckpoint({ slug: 'fix-it', content: text('Fix'), cwd: root, home })
		rmSync(root, { recursive: true })
		makeRepo(base, 'app')
		expect(list(root, home).checkpoints.map((r) => r.path)).toEqual([path])
		expect(parseCheckpoint(readFileSync(path, 'utf8')).fields['repo']).toBe('app')
	})
})

describe('the home store', () => {
	it('survives a re-clone, with repo, branch and commit in the front matter', () => {
		const { base, home, root } = setup()
		const path = writeCheckpoint({ slug: 'fix-it', content: text('Fix'), cwd: root, home })
		expect(path).toBe(join(home, '.agents', 'repobuddy', 'checkpoints', 'github.com', 'acme', 'app', 'fix-it.md'))
		expect(parseCheckpoint(readFileSync(path, 'utf8')).fields).toMatchObject({
			repo: 'github.com/acme/app',
			branch: 'main',
			commit: sh(root, 'rev-parse', '--short', 'HEAD'),
		})
		rmSync(root, { recursive: true })
		const again = makeRepo(base, 'elsewhere', 'https://github.com/acme/app.git')
		expect(list(again, home).checkpoints.map((r) => r.path)).toEqual([path])
	})

	it("lists this repo's checkpoints, and every repo's with --all", () => {
		const { base, home, root } = setup()
		const other = makeRepo(base, 'other', 'git@gitlab.com:acme/app.git')
		writeCheckpoint({ slug: 'mine', content: text('Mine'), cwd: root, home })
		writeCheckpoint({ slug: 'theirs', content: text('Theirs'), cwd: other, home })
		put(storeRoot(home), 'loose', text('Loose'))
		put(storeRoot(home), 'flat-mine', text('Flat', 'repo: acme/app\n'))
		// A host folder that ends in `.md` is not a checkpoint.
		put(storeFolder(home, 'example.md/a/b'), 'deep', text('Deep'))

		expect(
			list(root, home)
				.checkpoints.map((r) => r.slug)
				.sort(),
		).toEqual(['flat-mine', 'mine'])
		const all = list(root, home, true)
		expect(all.checkpoints.map((r) => r.slug).sort()).toEqual(['deep', 'flat-mine', 'loose', 'mine', 'theirs'])
		expect(storeKeys(home)).toEqual(['example.md/a/b', 'github.com/acme/app', 'gitlab.com/acme/app'])
		const out = formatList(all)
		expect(out).toContain('  repo: gitlab.com/acme/app')
		expect(out).toContain(`  in ${join(storeFolder(home, 'gitlab.com/acme/app'), 'theirs.md')}`)
		expect(out).not.toContain('repo: github.com/acme/app')

		const outside = list(base, home, true)
		expect(outside.checkpoints).toHaveLength(5)
		expect(outside.nearby).toBeUndefined()
	})

	it("keeps each repo's slug apart in --all", () => {
		const { base, home, root } = setup()
		const other = makeRepo(base, 'other', 'git@gitlab.com:acme/app.git')
		writeCheckpoint({ slug: 'fix-it', content: text('Mine'), cwd: root, home })
		writeCheckpoint({ slug: 'fix-it', content: text('Theirs'), cwd: other, home })
		expect(
			list(root, home, true)
				.checkpoints.map((r) => r.title)
				.sort(),
		).toEqual(['Mine', 'Theirs'])
	})

	it('names the repos under a folder whose checkpoints are in the store', () => {
		const { base, home, root } = setup()
		writeCheckpoint({ slug: 'fix-it', content: text('Fix'), cwd: root, home })
		expect(list(base, home).nearby?.repos.map((r) => [r.root, r.checkpoints.map((c) => c.slug)])).toEqual([
			[root, ['fix-it']],
		])
	})

	it("stops on another host's checkpoint of the same owner/name", () => {
		const { base, home, root } = setup()
		const other = makeRepo(base, 'other', 'git@gitlab.com:acme/app.git')
		const path = writeCheckpoint({ slug: 'fix-it', content: text('Fix'), cwd: other, home })
		const result = resume(root, home, path)
		expect(result.verdict).toBe('other-repo')
		expect(result.findings[0]?.message).toBe(
			'Checkpoint fix-it is for repo gitlab.com/acme/app, not github.com/acme/app.',
		)
	})

	it("keeps a renamed remote's checkpoints under the old key until its folder is moved", () => {
		const { home, root } = setup()
		writeCheckpoint({ slug: 'fix-it', content: text('Fix'), cwd: root, home })
		sh(root, 'remote', 'set-url', 'origin', 'git@github.com:newco/tool.git')
		expect(list(root, home).checkpoints).toEqual([])
		expect(list(root, home, true).checkpoints.map((r) => r.key)).toEqual(['github.com/acme/app'])

		const to = storeFolder(home, 'github.com/newco/tool')
		mkdirSync(dirname(to), { recursive: true })
		renameSync(storeFolder(home, 'github.com/acme/app'), to)
		expect(resume(root, home, 'fix-it').verdict).toBe('continue')
	})

	it('resolves the checkout by branch across clones, one checked out in none', () => {
		const { base, home, root } = setup()
		sh(root, 'switch', '-q', '-c', 'feat')
		writeCheckpoint({ slug: 'fix-it', content: text('Fix'), cwd: root, home })
		// A real clone, so it holds the commit the checkpoint records. Two repos made apart share it only
		// when both are made within one second.
		const second = join(base, 'second')
		sh(base, 'clone', '-q', '--branch', 'main', root, second)
		sh(second, 'remote', 'set-url', 'origin', 'git@github.com:acme/app.git')
		const result = resume(second, home, 'fix-it')
		expect(result.verdict).toBe('not-checked-out')
		expect(result.findings[0]?.message).toBe('Branch feat is not checked out in any worktree of this repo.')
		const linked = join(base, 'linked')
		sh(second, 'worktree', 'add', '-q', '-b', 'feat', linked)
		expect(resume(second, home, 'fix-it').verdict).toBe('checked-out-elsewhere')
		expect(resume(linked, home, 'fix-it').verdict).toBe('continue')
	})

	it('copies a store checkpoint into the checkout with commit', () => {
		const { home, root } = setup()
		writeCheckpoint({ slug: 'fix-it', content: text('Fix'), cwd: root, home })
		const identity = { home: '/srv/people/sam', user: 'samwise', host: 'shire-box' }
		const result = commitCheckpoints({ slugs: ['fix-it'], cwd: root, home, identity })
		expect(result.paths).toEqual([join('.agents', 'repobuddy', 'checkpoints', 'fix-it.md')])
		expect(sh(root, 'show', '--name-only', '--format=', 'HEAD')).toBe('.agents/repobuddy/checkpoints/fix-it.md')
	})

	it('deletes the store copy', () => {
		const { home, root } = setup()
		const path = writeCheckpoint({ slug: 'fix-it', content: text('Fix'), cwd: root, home })
		expect(deleteCheckpoint({ slug: 'fix-it', cwd: root, home })).toEqual([{ path, how: 'rm' }])
	})
})

describe('a checkpoint in an old place', () => {
	it('is listed and resumed from the common git dir', () => {
		const { home, root } = setup()
		const old = put(commonDirFolder(root), 'fix-it', text('Old', 'branch: main\n'))
		expect(list(root, home).checkpoints.map((r) => r.path)).toEqual([old])
		const result = resume(root, home, 'fix-it')
		expect([result.verdict, result.path]).toEqual(['continue', old])
	})

	it('moves to the store on save, from the common git dir and the store root', () => {
		const { home, root } = setup()
		const common = put(commonDirFolder(root), 'fix-it', text('Old', 'created: 2026-01-01\nupdated: 2026-01-02\n'))
		const flat = put(storeRoot(home), 'fix-it', text('Older', 'repo: acme/app\nupdated: 2026-01-01\n'))
		const path = writeCheckpoint({ slug: 'fix-it', content: text('New'), cwd: root, home })
		expect([existsSync(common), existsSync(flat)]).toEqual([false, false])
		expect(parseCheckpoint(readFileSync(path, 'utf8')).fields['created']).toBe('2026-01-01')
		expect(list(root, home).checkpoints.map((r) => [r.path, r.olderCopies])).toEqual([[path, []]])
	})

	it("leaves another repo's checkpoint of the same slug in the store root", () => {
		const { home, root } = setup()
		const flat = put(storeRoot(home), 'fix-it', text('Other', 'repo: acme/other\n'))
		writeCheckpoint({ slug: 'fix-it', content: text('New'), cwd: root, home })
		expect(existsSync(flat)).toBe(true)
	})

	it('is not overwritten on save when another session resumed it', () => {
		const { home, root } = setup()
		const old = put(
			commonDirFolder(root),
			'fix-it',
			text('Old', 'branch: main\nresumed:\n  at: 2026-01-01T00:00:00Z\n'),
		)
		const save = (resumedAt?: string) =>
			writeCheckpoint({ slug: 'fix-it', content: text('New'), cwd: root, home, resumedAt })
		expect(() => save()).toThrow(ResumedElsewhereError)
		expect(existsSync(old)).toBe(true)
		save('2026-01-01T00:00:00Z')
		expect(existsSync(old)).toBe(false)
	})
})
