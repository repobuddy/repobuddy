/*
 * What the skill named with nothing else asked means. The agent judges its own session; everything a file can
 * say is read here.
 */

import { type CheckpointRow, type ListOptions, listCheckpoints } from './list.js'

export interface BareOptions extends ListOptions {
	/** No earlier request and no tool use in this session. */
	fresh?: boolean | undefined
	/** The session has work to save. */
	unsaved?: boolean | undefined
	/** The slugs of the checkpoints this session resumed or wrote. */
	mine?: string[] | undefined
}

export interface BareAnswer {
	do: 'resume' | 'save' | 'reply' | 'wrap-up'
	steps: string[]
}

/** Every harness the skill knows takes `/clear`, though some call it an alias of `/new`. */
const CLEAR_FIRST = [
	'reply with the lines below, and open no checkpoint; write `<command>` as references/command.md gives it',
	'Clear this session first with `/clear`, then resume one:',
]

const WRAP_UP = 'To see whether this session can be closed: <command> wrap-up'

const unfinished = (row: CheckpointRow) => !row.completed

export function bareAnswer(options: BareOptions): BareAnswer {
	if (options.fresh) return { do: 'resume', steps: [] }
	if (options.unsaved) return { do: 'save', steps: [] }
	const list = listCheckpoints(options)
	const slugs = [...new Set(options.mine ?? [])]
	// A checkpoint of the session's may be filed for another repository, so look in all of them.
	const every = slugs.length > 0 ? listCheckpoints({ ...options, all: true }).checkpoints : []
	const here = list.checkpoints.filter(unfinished)
	const find = (rows: CheckpointRow[], slug: string) => rows.find((r) => r.slug === slug && r.kind === undefined)
	const mine = slugs.flatMap((s) => find(here, s) ?? find(every.filter(unfinished), s) ?? [])

	// The rest of this repository's, one the session holds, such as a plan file, ahead. Outside a repository there is none.
	const rest = list.repo ? here.filter((r) => !mine.some((m) => m.path === r.path)) : []
	rest.sort((a, b) => Number(slugs.includes(b.slug)) - Number(slugs.includes(a.slug)))
	const rows = [...mine, ...rest]
	if (rows.length === 0) return { do: 'wrap-up', steps: [] }
	// A slug finds nothing from here when the checkpoint is filed elsewhere, so such a one goes by its path.
	const lines = rows.flatMap((r) => [
		`- ${r.title} (${r.slug})`,
		...(r.next ? [`  next: ${r.next}`] : []),
		`  <command> resume ${here.includes(r) ? r.slug : r.path}`,
	])
	return { do: 'reply', steps: [...CLEAR_FIRST, ...lines, WRAP_UP] }
}

export const formatBare = (answer: BareAnswer): string => `${[`do: ${answer.do}`, ...answer.steps].join('\n')}\n`
