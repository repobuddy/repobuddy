import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { type CheckpointRow, type ListOptions, listCheckpoints } from './list.js'
import { namedRow } from './pick.js'
import { InvalidCheckpointError, validateCheckpoint } from './write.js'

export interface ShowOptions extends ListOptions {
	/** A checkpoint slug, or the path of a checkpoint or plan file. */
	target: string
}

const isPath = (target: string) => target.includes('/') || target.includes('\\') || target.endsWith('.md')

export interface Shown {
	path: string
	content: string
}

const read = (row: CheckpointRow): Shown => ({ path: row.path, content: readFileSync(row.path, 'utf8') })

/**
 * The whole text of one checkpoint and the path it was read from. A slug is looked up as `resume` does, so it
 * reads the copy `resume` would open; when an unfinished plan file and an unfinished checkpoint share it, both
 * are returned, the second in `also`. A path must hold a checkpoint or a plan file, so this command does not
 * print any other file. Writes nothing.
 */
export function showCheckpoint(options: ShowOptions): Shown & { also?: Shown[] | undefined } {
	const { target } = options
	if (!isPath(target)) {
		const named = namedRow(listCheckpoints(options).checkpoints.filter((r) => r.slug === target))
		if (named.shared) return { ...read(named.shared.plan), also: [read(named.shared.checkpoint)] }
		if (!named.row) throw new InvalidCheckpointError(`no checkpoint ${target}`)
		return read(named.row)
	}
	const path = resolve(options.cwd ?? process.cwd(), target)
	if (!existsSync(path)) throw new InvalidCheckpointError(`no checkpoint at ${path}`)
	const content = readFileSync(path, 'utf8')
	// A plan has its own sections, so only its name says what it is.
	if (!path.endsWith('.plan.md')) validateCheckpoint(content)
	return { path, content }
}
