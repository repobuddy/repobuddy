import type { CheckpointRow } from './list.js'

/** What one name stands for: the row a resume opens, or both when the developer has to say which. */
export interface Named {
	row?: CheckpointRow | undefined
	/** An unfinished plan file and an unfinished checkpoint of the name. */
	shared?: { plan: CheckpointRow; checkpoint: CheckpointRow } | undefined
}

/**
 * What one name means among `rows`, as `resume` and `show` both read it. An unfinished plan file wins over a
 * completed checkpoint of the same name.
 */
export function namedRow(rows: CheckpointRow[]): Named {
	const plan = rows.find((r) => r.kind === 'plan')
	const checkpoint = rows.find((r) => r.kind === undefined)
	if (plan && checkpoint) return checkpoint.completed === undefined ? { shared: { plan, checkpoint } } : { row: plan }
	return { row: checkpoint ?? plan }
}

/** The question whether to delete completed checkpoints: it names each, and takes all of them or some. */
export function deleteQuestion(slugs: string[]): { ask: string; otherwise: string; steps: string[] } {
	const many = slugs.length > 1
	return {
		ask: many
			? `Delete the completed checkpoints ${slugs.join(', ')}? All of them, only the ones you name, or none.`
			: `Delete the completed checkpoint ${slugs[0]}?`,
		otherwise: 'delete nothing, and say they are still there.',
		steps: [`on yes: checkpoint prune --yes ${slugs.map((s) => `--only ${s}`).join(' ')} (drop the ones not picked)`],
	}
}
