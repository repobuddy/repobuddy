import { readFileSync, writeFileSync } from 'node:fs'
import { type ListOptions, listCheckpoints, parseCheckpoint } from './list.js'
import { carryOver, InvalidCheckpointError } from './write.js'

export interface ConsolidateOptions extends ListOptions {
	slug: string
}

export interface Consolidated {
	/** The plan file, the one record from now on. */
	plan: string
	/** The checkpoint, still on disk until the developer agrees to delete it. */
	checkpoint: string
	/** Which of the two the next action came from. */
	nextFrom: 'plan' | 'checkpoint'
}

/** The lines of the `## NEXT` section, heading included; undefined without one. */
function nextSection(lines: string[]): { start: number; end: number } | undefined {
	const start = lines.findIndex((l) => /^##\s+NEXT\b/.test(l))
	if (start === -1) return undefined
	let end = start + 1
	while (end < lines.length && !/^#{1,2}\s/.test(lines[end] as string)) end++
	return { start, end }
}

/** `text` with the `## NEXT` section `from` has, in place of its own, or after its title when it has none. */
function takeNext(text: string, from: string): string {
	const source = from.replace(/\r\n/g, '\n').split('\n')
	const theirs = nextSection(source) as { start: number; end: number }
	const section = source.slice(theirs.start, theirs.end)
	while (!section[section.length - 1]?.trim()) section.pop()
	const lines = text.replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n')
	const own = nextSection(lines)
	if (own) lines.splice(own.start, own.end - own.start, ...section, ...(own.end < lines.length ? [''] : []))
	else {
		const title = lines.findIndex((l) => /^#\s/.test(l))
		lines.splice(title === -1 ? lines.length : title + 1, 0, '', ...section)
	}
	return `${lines.join('\n')}\n`
}

/**
 * Puts an unfinished checkpoint into the unfinished plan file of the same name: its settled decisions and dead
 * ends are added to the plan, and the plan takes its next action when the checkpoint was saved later. The
 * checkpoint is left for the developer to delete.
 */
export function consolidateCheckpoint(options: ConsolidateOptions): Consolidated {
	const rows = listCheckpoints(options).checkpoints.filter((r) => r.slug === options.slug && !r.completed)
	const plan = rows.find((r) => r.kind === 'plan')
	const checkpoint = rows.find((r) => r.kind === undefined)
	if (!plan || !checkpoint) {
		throw new InvalidCheckpointError(`no unfinished plan file and unfinished checkpoint both named ${options.slug}`)
	}
	const text = readFileSync(checkpoint.path, 'utf8')
	const { fields, next } = parseCheckpoint(text)
	const saved = Date.parse(fields['updated'] ?? '')
	// A plan records no time of its own, so its file's does: `list` gives that as `updated`.
	// A checkpoint edited by hand may have no next action to give.
	const later = next !== undefined && saved > Date.parse(plan.updated as string)
	const merged = carryOver(readFileSync(plan.path, 'utf8'), text)
	writeFileSync(plan.path, later ? takeNext(merged, text) : merged)
	return { plan: plan.path, checkpoint: checkpoint.path, nextFrom: later ? 'checkpoint' : 'plan' }
}

/** What `consolidate` prints: what it did, and the question whether to delete the checkpoint. */
export function formatConsolidated(slug: string, result: Consolidated): string {
	return [
		`consolidated into ${result.plan}; ## NEXT is from the ${result.nextFrom}`,
		`ask: The plan now holds the decisions and dead ends of ${result.checkpoint}. Delete that checkpoint?`,
		'no one to ask: keep it.',
		`on yes: checkpoint delete ${slug} --unstaged`,
		`then, either way, go on with the plan: checkpoint resume ${result.plan}`,
		'',
	].join('\n')
}
