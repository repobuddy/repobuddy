import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { type DeletedCopy, deleteCheckpoint } from './delete.js'
import { type CheckpointRow, type ListOptions, listCheckpoints, parseCheckpoint } from './list.js'
import { branchMerged, type MergedBy, type PullRequestLookup } from './merged.js'
import { InvalidCheckpointError } from './write.js'

export interface PruneOptions extends ListOptions {
	/** Delete the completed checkpoints. Without it, nothing is deleted. */
	yes?: boolean | undefined
	/** Delete nothing, even with `yes`. */
	dryRun?: boolean | undefined
	/** With `yes`, delete only these slugs. Each must be completed. */
	only?: string[] | undefined
	/** Default asks `gh`. */
	lookup?: PullRequestLookup | undefined
}

export interface PruneRow {
	slug: string
	title: string
	path: string
	branch?: string | undefined
}

export interface PruneResult {
	/** Marked completed: the only checkpoints prune deletes. */
	completed: Array<PruneRow & { completed: string }>
	/** Not marked, but the branch is merged: each needs the leftovers pass first. */
	merged: Array<PruneRow & { mergedBy: MergedBy }>
	/** GitHub could not be asked, so a squash-merged branch may be missing from `merged`. */
	hostUnavailable: boolean
	/** The copies removed, per slug; empty on a listing. */
	deleted: Array<{ slug: string; copies: DeletedCopy[] }>
}

const pruneRow = ({ slug, title, path, branch }: CheckpointRow): PruneRow => ({ slug, title, path, branch })

/**
 * Lists the checkpoints that are done with, and with `yes` deletes the completed ones. This is the only
 * place that decides which checkpoints `prune` may delete: those with `status: completed`. A merged
 * branch is reported, never deleted on, and age plays no part. Plan files are never listed.
 */
export function pruneCheckpoints(options: PruneOptions = {}): PruneResult {
	const list = listCheckpoints(options)
	const result: PruneResult = { completed: [], merged: [], hostUnavailable: false, deleted: [] }
	for (const row of list.checkpoints) {
		if (row.kind !== undefined) continue
		if (row.completed !== undefined) {
			result.completed.push({ ...pruneRow(row), completed: row.completed })
		} else if (list.repo && row.branch) {
			const { fields } = parseCheckpoint(readFileSync(row.path, 'utf8'))
			const state = { root: list.repo.root, branch: row.branch, commit: fields['commit'], created: fields['created'] }
			const { by, hostUnavailable } = branchMerged(state, options.lookup)
			if (by) result.merged.push({ ...pruneRow(row), mergedBy: by })
			if (hostUnavailable) result.hostUnavailable = true
		}
	}

	const unfinished = (options.only ?? []).filter((slug) => !result.completed.some((r) => r.slug === slug))
	if (unfinished.length > 0) {
		throw new InvalidCheckpointError(`not marked completed, so nothing was deleted: ${unfinished.join(', ')}`)
	}
	if (!options.yes || options.dryRun) return result
	const repoPath = options.repoPath === undefined ? undefined : resolve(options.cwd ?? '.', options.repoPath)
	for (const { slug } of result.completed) {
		if (options.only && !options.only.includes(slug)) continue
		// A committed copy is left unstaged, so the deletion does not land in the user's next commit.
		const copies = deleteCheckpoint({ slug, repoPath, unstaged: true, cwd: options.cwd, home: options.home })
		result.deleted.push({ slug, copies })
	}
	return result
}

const HOW_MERGED: Record<MergedBy, string> = {
	'merge-commit': 'merged into the default branch',
	'same-content': 'its changes are in the default branch',
	'pull-request': 'its pull request is merged',
}

/** The result as text. */
export function formatPrune(result: PruneResult): string {
	const out: string[] = []
	if (result.deleted.length > 0) {
		for (const { slug, copies } of result.deleted) {
			for (const copy of copies) out.push(`deleted ${slug}: ${copy.path}`)
		}
	} else if (result.completed.length === 0) out.push('No completed checkpoint to delete.')
	else {
		out.push('Completed, deleted by prune --yes:')
		for (const r of result.completed) out.push(`  ${r.title} (${r.slug}), completed ${r.completed}`)
		out.push('Nothing was deleted.')
	}
	if (result.merged.length > 0) {
		out.push('Branch merged but never marked completed, so not deleted:')
		for (const r of result.merged) out.push(`  ${r.title} (${r.slug}), ${r.branch}: ${HOW_MERGED[r.mergedBy]}`)
	}
	if (result.hostUnavailable) out.push('Could not ask GitHub, so a squash-merged branch may be missing above.')
	return `${out.join('\n')}\n`
}
