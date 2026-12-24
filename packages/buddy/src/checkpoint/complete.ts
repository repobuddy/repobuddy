import { readFileSync, writeFileSync } from 'node:fs'
import { listCheckpoints, parseCheckpoint } from './list.js'
import { InvalidCheckpointError, ResumedElsewhereError, replaceFrontMatter } from './write.js'

export interface CompleteOptions {
	slug: string
	/** A path in the repo whose checkpoint to mark. Without it, the repo `cwd` is in. */
	repoPath?: string | undefined
	/** Default `process.cwd()`. */
	cwd?: string | undefined
	/** Default `os.homedir()`. */
	home?: string | undefined
	/** Default `new Date()`; stamps `completed`. */
	now?: Date | undefined
	/** The `resumed.at` this session wrote when it resumed the checkpoint, if it did. */
	resumedAt?: string | undefined
	/** Mark it even when another session resumed it since. */
	force?: boolean | undefined
}

/**
 * Marks a checkpoint completed, in the copy `resume` would open, and keeps the file. Its settled decisions
 * and dead ends stay readable until `prune` deletes it.
 */
export function completeCheckpoint(options: CompleteOptions): { path: string; at: string } {
	const row = listCheckpoints(options).checkpoints.find((r) => r.slug === options.slug && r.kind === undefined)
	if (!row) throw new InvalidCheckpointError(`no checkpoint ${options.slug} to complete`)
	const text = readFileSync(row.path, 'utf8')
	const resumed = parseCheckpoint(text).resumed
	if (resumed && resumed.at !== options.resumedAt && !options.force) {
		throw new ResumedElsewhereError(
			`another session resumed ${row.path} at ${resumed.at ?? 'an unknown time'}; ask before completing it, then run again with --force`,
		)
	}
	const at = (options.now ?? new Date()).toISOString().replace(/\.\d{3}Z$/, 'Z')
	writeFileSync(
		row.path,
		replaceFrontMatter(text, ['resumed', 'status', 'completed'], ['status: completed', `completed: ${at}`]),
	)
	return { path: row.path, at }
}
