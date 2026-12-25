import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it, jest } from '@jest/globals'
import { completeCheckpoint } from './complete.js'
import { branchMerged, type MergedPullRequest, type PullRequestLookup } from './merged.js'
import { formatPrune, pruneCheckpoints } from './prune.js'
import { storeRoot } from './store.js'
import { InvalidCheckpointError, writeCheckpoint } from './write.js'

function sh(cwd: string, ...args: string[]) {
	return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}

function commit(root: string, file: string, text: string) {
	writeFileSync(join(root, file), text)
	sh(root, 'add', file)
	sh(root, 'commit', '-q', '-m', file)
	return sh(root, 'rev-parse', 'HEAD')
}

function makeRepo() {
	const base = realpathSync(mkdtempSync(join(tmpdir(), 'checkpoint-prune-')))
	const root = join(base, 'app')
	const home = join(base, 'home')
	mkdirSync(root)
	mkdirSync(home)
	sh(root, 'init', '-q', '-b', 'main')
	sh(root, 'config', 'user.email', 'test@example.com')
	sh(root, 'config', 'user.name', 'test')
	sh(root, 'config', 'commit.gpgsign', 'false')
	commit(root, 'README.md', 'x\n')
	return { root, home, cwd: root }
}

/** A branch off `main` with one commit, checked back out to `main`. */
function branch(root: string, name: string) {
	sh(root, 'checkout', '-q', '-b', name)
	const tip = commit(root, `${name}.txt`, `${name}\n`)
	sh(root, 'checkout', '-q', 'main')
	return tip
}

function squash(root: string, name: string) {
	sh(root, 'merge', '-q', '--squash', name)
	sh(root, 'commit', '-q', '-m', `squash ${name}`)
}

function put(root: string, slug: string, front = '') {
	const dir = join(root, '.git', 'repobuddy', 'checkpoints')
	mkdirSync(dir, { recursive: true })
	const path = join(dir, `${slug}.md`)
	writeFileSync(path, `---\nrepo: app\n${front}---\n\n# ${slug}\n\n## NEXT\n\nGo.\n\n## Not in git\n\nnothing\n`)
	return path
}

const DONE = 'status: completed\ncompleted: 2026-12-20T00:00:00Z\n'
const noHost: PullRequestLookup = () => undefined

describe('pruneCheckpoints', () => {
	function store() {
		const repo = makeRepo()
		branch(repo.root, 'merged')
		squash(repo.root, 'merged')
		branch(repo.root, 'open')
		const paths = {
			done: put(repo.root, 'done', DONE),
			merged: put(repo.root, 'merged', 'branch: merged\n'),
			open: put(repo.root, 'open', 'branch: open\n'),
			old: put(repo.root, 'old', 'branch: main\ncreated: 2020-01-01\nupdated: 2020-01-01\n'),
		}
		return { ...repo, paths, lookup: noHost }
	}
	const all = (paths: Record<string, string>) => Object.values(paths).map((p) => existsSync(p))

	it('lists completed and merged ones, never one for its age', () => {
		const { paths, ...options } = store()

		const result = pruneCheckpoints(options)

		expect(result.completed.map((r) => r.slug)).toEqual(['done'])
		expect(result.merged.map((r) => [r.slug, r.mergedBy])).toEqual([['merged', 'same-content']])
		expect(result.deleted).toEqual([])
		expect(all(paths)).toEqual([true, true, true, true])
	})

	it('deletes nothing on a dry run, even with yes', () => {
		const { paths, ...options } = store()

		expect(pruneCheckpoints({ ...options, yes: true, dryRun: true }).deleted).toEqual([])
		expect(all(paths)).toEqual([true, true, true, true])
	})

	it('deletes only the completed ones on yes', () => {
		const { paths, ...options } = store()

		const result = pruneCheckpoints({ ...options, yes: true })

		expect(result.deleted.map((d) => d.slug)).toEqual(['done'])
		expect(all(paths)).toEqual([false, true, true, true])
		expect(formatPrune(result)).toContain(`deleted done: ${paths.done}`)
	})

	it('deletes only the slugs named', () => {
		const { paths, ...options } = store()
		const other = put(options.root, 'other', DONE)

		pruneCheckpoints({ ...options, yes: true, only: ['other'] })

		expect(existsSync(other)).toBe(false)
		expect(existsSync(paths.done)).toBe(true)
	})

	it('deletes nothing when a named slug is not completed', () => {
		const { paths, ...options } = store()

		expect(() => pruneCheckpoints({ ...options, yes: true, only: ['done', 'merged'] })).toThrow(InvalidCheckpointError)
		expect(all(paths)).toEqual([true, true, true, true])
	})

	it('leaves the deletion of a committed copy unstaged', () => {
		const { root, home, cwd } = makeRepo()
		const dir = join(root, '.agents', 'repobuddy', 'checkpoints')
		mkdirSync(dir, { recursive: true })
		commit(root, '.agents/repobuddy/checkpoints/done.md', `---\n${DONE}---\n`)

		pruneCheckpoints({ cwd, home, yes: true, repoPath: '.', lookup: noHost })

		expect(sh(root, 'status', '--porcelain')).toBe('D .agents/repobuddy/checkpoints/done.md')
		expect(sh(root, 'diff', '--cached', '--name-only')).toBe('')
	})

	it('says when there is nothing, and when the host could not be asked', () => {
		const { root, home, cwd } = makeRepo()
		sh(root, 'remote', 'add', 'origin', 'git@github.com:o/app.git')
		branch(root, 'open')
		put(root, 'open', 'branch: open\n')

		const text = formatPrune(pruneCheckpoints({ cwd, home, lookup: noHost }))

		expect(text).toContain('No completed checkpoint to delete.')
		expect(text).toContain('Could not ask GitHub')
	})

	it('prints both lists', () => {
		const { paths, ...options } = store()

		const text = formatPrune(pruneCheckpoints(options))

		expect(text).toContain('done (done), completed 2026-12-20T00:00:00Z')
		expect(text).toContain('merged (merged), merged: its changes are in the default branch')
		expect(text).toContain('Nothing was deleted.')
	})
})

describe('branchMerged', () => {
	const check = (root: string, name: string, extra: { commit?: string; created?: string } = {}, lookup = noHost) =>
		branchMerged({ root, branch: name, ...extra }, lookup).by

	it('knows a merge commit, with the branch kept or deleted', () => {
		const { root } = makeRepo()
		const tip = branch(root, 'topic')
		sh(root, 'merge', '-q', '--no-ff', 'topic', '-m', 'merge topic')

		expect(check(root, 'topic')).toBe('merge-commit')
		sh(root, 'branch', '-q', '-D', 'topic')
		expect(check(root, 'topic', { commit: tip })).toBe('merge-commit')
	})

	it('knows a squash merge by its content, with the branch deleted too', () => {
		const { root } = makeRepo()
		const tip = branch(root, 'topic')
		squash(root, 'topic')
		sh(root, 'branch', '-q', '-D', 'topic')

		expect(check(root, 'topic', { commit: tip })).toBe('same-content')
	})

	it('does not count a branch with no commit of its own, an unmerged one, or the default branch', () => {
		const { root } = makeRepo()
		sh(root, 'branch', 'fresh')
		branch(root, 'open')
		const head = sh(root, 'rev-parse', 'HEAD')

		expect(check(root, 'fresh')).toBeUndefined()
		expect(check(root, 'open')).toBeUndefined()
		expect(check(root, 'main')).toBeUndefined()
		expect(check(root, 'none')).toBeUndefined()
		expect(check(root, 'gone', { commit: head })).toBeUndefined()
		expect(check(root, 'gone', { commit: 'none' })).toBeUndefined()
	})

	describe('with a squash merge the default branch changed since', () => {
		function changed() {
			const { root } = makeRepo()
			sh(root, 'remote', 'add', 'origin', 'https://github.com/o/app.git')
			const tip = branch(root, 'topic')
			squash(root, 'topic')
			commit(root, 'topic.txt', 'changed again\n')
			return { root, tip }
		}
		const pr = (headRefOid: string, more: Partial<MergedPullRequest> = {}) =>
			jest.fn<PullRequestLookup>(() => [
				{ headRefOid, mergedAt: '2026-12-20T00:00:00Z', isCrossRepository: false, ...more },
			])

		it('asks GitHub, since git alone cannot tell', () => {
			const { root, tip } = changed()
			const lookup = pr(tip)

			expect(check(root, 'topic')).toBeUndefined()
			expect(check(root, 'topic', { created: '2026-12-01' }, lookup)).toBe('pull-request')
			expect(lookup).toHaveBeenCalledWith('o/app', 'topic')
			sh(root, 'branch', '-q', '-D', 'topic')
			expect(check(root, 'topic', {}, lookup)).toBe('pull-request')
		})

		it('ignores a pull request from a fork, or merged before the checkpoint', () => {
			const { root, tip } = changed()

			expect(check(root, 'topic', {}, pr(tip, { isCrossRepository: true }))).toBeUndefined()
			expect(check(root, 'topic', { created: '2026-12-21' }, pr(tip))).toBeUndefined()
		})

		it('ignores one the branch has moved past', () => {
			const { root, tip } = changed()
			sh(root, 'checkout', '-q', 'topic')
			commit(root, 'more.txt', 'more\n')

			expect(check(root, 'topic', {}, pr(tip))).toBeUndefined()
		})

		it('names the host of a GitHub Enterprise repo', () => {
			const { root, tip } = changed()
			sh(root, 'remote', 'set-url', 'origin', 'git@github.acme.com:o/app.git')
			const lookup = pr(tip)

			check(root, 'topic', {}, lookup)

			expect(lookup).toHaveBeenCalledWith('github.acme.com/o/app', 'topic')
		})
	})
})

describe('checkpoints in the home store', () => {
	const body = '# T\n\n## NEXT\n\nGo.\n\n## Dead ends\n\n- Polling races.\n\n## Not in git\n\nnothing\n'
	const text = `---\n---\n\n${body}`

	it('are completed, continued and pruned where the store keeps them', () => {
		const { root, home, cwd } = makeRepo()
		const old = writeCheckpoint({ slug: 'old', content: text, cwd, home })
		expect(old.startsWith(storeRoot(home))).toBe(true)

		expect(completeCheckpoint({ slug: 'old', cwd, home }).path).toBe(old)
		const next = writeCheckpoint({
			slug: 'next',
			content: '---\n---\n\n## NEXT\n\nGo.\n\n## Not in git\n\nnothing\n',
			continues: ['old'],
			cwd,
			home,
		})
		const result = pruneCheckpoints({ cwd, home, yes: true, lookup: noHost })

		expect(readFileSync(next, 'utf8')).toContain('- Polling races.')
		expect(result.deleted).toEqual([{ slug: 'old', copies: [{ path: old, how: 'rm' }] }])
		expect([existsSync(old), existsSync(next)]).toEqual([false, true])
		expect(existsSync(join(root, '.git', 'repobuddy'))).toBe(false)
	})

	it('are pruned with the copy an earlier version left in the common git dir', () => {
		const { root, home, cwd } = makeRepo()
		const common = put(root, 'topic', 'updated: 2026-11-01\n')
		const stored = writeCheckpoint({ slug: 'other', content: text, cwd, home }).replace(/other\.md$/, 'topic.md')
		writeFileSync(stored, `---\n${DONE}updated: 2026-12-01\n---\n\n${body}`)

		pruneCheckpoints({ cwd, home, yes: true, lookup: noHost })

		expect([existsSync(common), existsSync(stored)]).toEqual([false, false])
	})
})
