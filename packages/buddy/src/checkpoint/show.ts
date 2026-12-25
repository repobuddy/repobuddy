import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { type ListOptions, listCheckpoints } from './list.js'
import { InvalidCheckpointError, validateCheckpoint } from './write.js'

export interface ShowOptions extends ListOptions {
	/** A checkpoint slug, or the path of a checkpoint or plan file. */
	target: string
}

const isPath = (target: string) => target.includes('/') || target.includes('\\') || target.endsWith('.md')

/**
 * The whole text of one checkpoint and the path it was read from. A slug is looked up as `list` does, in the
 * home store and the older places, taking the copy `resume` would open. A path must hold a checkpoint or a
 * plan file, so this command does not print any other file. Writes nothing.
 */
export function showCheckpoint(options: ShowOptions): { path: string; content: string } {
	const { target } = options
	if (!isPath(target)) {
		const rows = listCheckpoints(options).checkpoints.filter((r) => r.slug === target)
		const row = rows.find((r) => r.kind === undefined) ?? rows[0]
		if (!row) throw new InvalidCheckpointError(`no checkpoint ${target}`)
		return { path: row.path, content: readFileSync(row.path, 'utf8') }
	}
	const path = resolve(options.cwd ?? process.cwd(), target)
	if (!existsSync(path)) throw new InvalidCheckpointError(`no checkpoint at ${path}`)
	const content = readFileSync(path, 'utf8')
	// A plan has its own sections, so only its name says what it is.
	if (!path.endsWith('.plan.md')) validateCheckpoint(content)
	return { path, content }
}
