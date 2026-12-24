import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, rmSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, relative, resolve } from 'node:path'
import { NotARepoError, namesRepo, parseCheckpoint, readRepo } from './list.js'
import { checkoutFolder, commonFolder, storeFolder, storeRoot } from './store.js'
import { InvalidCheckpointError } from './write.js'

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/

export interface DeleteOptions {
	slug: string
	/** A path in the repo whose checkpoint to delete. Without it, the repo `cwd` is in. */
	repoPath?: string | undefined
	/** Remove a committed copy with plain `rm`, leaving the deletion unstaged, instead of `git rm`. */
	unstaged?: boolean | undefined
	/** Default `process.cwd()`. */
	cwd?: string | undefined
	/** Default `os.homedir()`. */
	home?: string | undefined
}

export interface DeletedCopy {
	path: string
	/** `git rm` for a committed copy whose deletion is staged, else `rm`. */
	how: 'rm' | 'git rm'
}

/**
 * Deletes every copy of a checkpoint, as step 7 of the skill's references/resume.md describes: the
 * repo's folder in the home store, its common git dir, this checkout's `.agents/repobuddy/checkpoints/`,
 * and the copy in the store's root when its `repo:` names the repo (outside a repo, that one only). A committed copy is removed
 * with `git rm`, so its deletion is staged for the work's final commit.
 */
export function deleteCheckpoint(options: DeleteOptions): DeletedCopy[] {
	if (!SLUG.test(options.slug)) {
		throw new InvalidCheckpointError(`"${options.slug}" is not a kebab-case slug such as flaky-login-test`)
	}
	const cwd = resolve(options.cwd ?? process.cwd())
	const target = options.repoPath === undefined ? cwd : resolve(cwd, options.repoPath)
	const repo = readRepo(target)
	if (!repo && options.repoPath !== undefined) throw new NotARepoError(`${target} is not in a git repo`)
	const file = `${options.slug}.md`
	const home = options.home ?? homedir()
	const homeCopy = join(storeRoot(home), file)
	const deleted: DeletedCopy[] = []

	if (repo) {
		for (const copy of [join(storeFolder(home, repo.key), file), join(commonFolder(repo.commonDir), file)]) {
			if (existsSync(copy)) {
				rmSync(copy)
				deleted.push({ path: copy, how: 'rm' })
			}
		}
		const checkout = join(checkoutFolder(repo.root), file)
		const rel = relative(repo.root, checkout).split('\\').join('/')
		const tracked =
			spawnSync('git', ['-C', repo.root, 'ls-files', '--error-unmatch', '--', rel], { encoding: 'utf8' }).status === 0
		if (tracked && !options.unstaged) {
			const r = spawnSync('git', ['-C', repo.root, 'rm', '-q', '-f', '--', rel], { encoding: 'utf8' })
			if (r.status !== 0) throw new Error(`git rm failed: ${`${r.stdout}${r.stderr}`.trim()}`)
			deleted.push({ path: checkout, how: 'git rm' })
		} else if (existsSync(checkout)) {
			rmSync(checkout)
			deleted.push({ path: checkout, how: 'rm' })
		}
		if (existsSync(homeCopy)) {
			if (namesRepo(parseCheckpoint(readFileSync(homeCopy, 'utf8')).fields['repo'], repo)) {
				rmSync(homeCopy)
				deleted.push({ path: homeCopy, how: 'rm' })
			}
		}
	} else if (existsSync(homeCopy)) {
		rmSync(homeCopy)
		deleted.push({ path: homeCopy, how: 'rm' })
	}

	if (deleted.length === 0) throw new InvalidCheckpointError(`no checkpoint ${options.slug} to delete`)
	return deleted
}
