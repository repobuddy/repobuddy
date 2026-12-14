import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from '@jest/globals'
import { deleteCheckpoint } from './delete.js'
import { NotARepoError } from './list.js'
import { InvalidCheckpointError } from './write.js'

function sh(cwd: string, ...args: string[]) {
	return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}

function makeRepo() {
	const base = realpathSync(mkdtempSync(join(tmpdir(), 'checkpoint-delete-')))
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

function put(dir: string, slug: string, repo = 'app') {
	mkdirSync(dir, { recursive: true })
	const path = join(dir, `${slug}.md`)
	writeFileSync(path, `---\nrepo: ${repo}\n---\n\n## NEXT\n\nGo.\n\n## Not in git\n\nnothing\n`)
	return path
}

const common = (root: string) => join(root, '.git', 'repobuddy', 'checkpoints')
const checkout = (root: string) => join(root, '.agents', 'repobuddy', 'checkpoints')
const homeDir = (home: string) => join(home, '.agents', 'repobuddy', 'checkpoints')

/** A checkpoint in every folder, with the checkout's copy committed. */
function everywhere() {
	const repo = makeRepo()
	const paths = {
		common: put(common(repo.root), 'fix-it'),
		checkout: put(checkout(repo.root), 'fix-it'),
		home: put(homeDir(repo.home), 'fix-it'),
	}
	sh(repo.root, 'add', '-f', '.agents/repobuddy/checkpoints/fix-it.md')
	sh(repo.root, 'commit', '-q', '-m', 'docs: checkpoint fix-it')
	return { ...repo, paths }
}

describe('deleteCheckpoint', () => {
	it('removes every copy, and git rms the committed one', () => {
		const { root, home, paths } = everywhere()
		expect(deleteCheckpoint({ slug: 'fix-it', cwd: root, home })).toEqual([
			{ path: paths.common, how: 'rm' },
			{ path: paths.checkout, how: 'git rm' },
			{ path: paths.home, how: 'rm' },
		])
		for (const path of Object.values(paths)) expect(existsSync(path)).toBe(false)
		expect(sh(root, 'status', '--porcelain')).toBe('D  .agents/repobuddy/checkpoints/fix-it.md')
	})

	it('leaves the deletion of a committed copy unstaged with unstaged', () => {
		const { root, home, paths } = everywhere()
		expect(deleteCheckpoint({ slug: 'fix-it', cwd: root, home, unstaged: true })[1]).toEqual({
			path: paths.checkout,
			how: 'rm',
		})
		expect(sh(root, 'status', '--porcelain')).toBe('D .agents/repobuddy/checkpoints/fix-it.md')
	})

	it("keeps another repo's copy in the home folder", () => {
		const { root, home } = makeRepo()
		put(common(root), 'fix-it')
		const other = put(homeDir(home), 'fix-it', 'acme/other')
		expect(deleteCheckpoint({ slug: 'fix-it', cwd: root, home })).toHaveLength(1)
		expect(existsSync(other)).toBe(true)
	})

	it('deletes the home copy outside a repo, and in the repo a path names', () => {
		const { base, root, home } = makeRepo()
		const loose = put(homeDir(home), 'loose', 'acme/other')
		expect(deleteCheckpoint({ slug: 'loose', cwd: base, home })).toEqual([{ path: loose, how: 'rm' }])
		const path = put(common(root), 'fix-it')
		expect(deleteCheckpoint({ slug: 'fix-it', cwd: base, repoPath: 'app', home })).toEqual([{ path, how: 'rm' }])
	})

	it('throws for a bad slug, a missing checkpoint, or a path outside a repo', () => {
		const { base, root, home } = makeRepo()
		expect(() => deleteCheckpoint({ slug: '../x', cwd: root, home })).toThrow(InvalidCheckpointError)
		expect(() => deleteCheckpoint({ slug: 'nope', cwd: root, home })).toThrow('no checkpoint nope to delete')
		expect(() => deleteCheckpoint({ slug: 'nope', cwd: base, home })).toThrow(InvalidCheckpointError)
		expect(() => deleteCheckpoint({ slug: 'x', cwd: base, repoPath: '.', home })).toThrow(NotARepoError)
	})
})
