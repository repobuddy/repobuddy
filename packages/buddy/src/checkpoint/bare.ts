/*
 * What the skill named with nothing else asked means. The agent judges its own session; everything a file can
 * say is read here.
 */

import { type CheckpointRow, type ListOptions, listCheckpoints } from './list.js'
import { deleteQuestion } from './pick.js'

export interface BareOptions extends ListOptions {
	/** No earlier request and no tool use in this session. */
	fresh?: boolean | undefined
	/** The session has work to save. */
	unsaved?: boolean | undefined
	/** The slugs of the checkpoints this session resumed or wrote. */
	mine?: string[] | undefined
	/** Work of this session fell outside the goal of its checkpoint. */
	strayed?: boolean | undefined
}

export interface BareAnswer {
	do: 'resume' | 'save' | 'reply' | 'help' | 'nothing to save'
	/** With `save`, the one checkpoint to save, finishing it when nothing is left. */
	slug?: string | undefined
	ask?: string | undefined
	otherwise?: string | undefined
	steps: string[]
}

const OUTSIDE = 'on yes: checkpoint list --others'
/** Every harness the skill knows takes `/clear`, though some call it an alias of `/new`. */
const CLEAR_FIRST = [
	'reply with the lines below, and open no checkpoint; write `<command>` as references/command.md gives it',
	'Clear this session first with `/clear`, then resume one:',
]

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
	if (mine.length === 1 && !options.strayed) return { do: 'save', slug: mine[0]?.slug, steps: [] }

	// The rest of this repository's, one the session holds, such as a plan file, ahead. Outside a repository there is none.
	const rest = list.repo ? here.filter((r) => !mine.some((m) => m.path === r.path)) : []
	rest.sort((a, b) => Number(slugs.includes(b.slug)) - Number(slugs.includes(a.slug)))
	const rows = [...mine, ...rest]
	if (rows.length > 0) {
		// A slug finds nothing from here when the checkpoint is filed elsewhere, so such a one goes by its path.
		const lines = rows.flatMap((r) => [
			`- ${r.title} (${r.slug})`,
			...(r.next ? [`  next: ${r.next}`] : []),
			`  <command> resume ${here.includes(r) ? r.slug : r.path}`,
		])
		return { do: 'reply', steps: [...CLEAR_FIRST, ...lines] }
	}
	if (!list.repo) {
		return {
			do: 'help',
			ask: 'Which action? And shall I show the checkpoints outside this folder?',
			otherwise: 'ask nothing.',
			steps: [OUTSIDE],
		}
	}
	const done = list.checkpoints.filter((r) => r.completed).map((r) => r.slug)
	if (done.length > 0) return { do: 'nothing to save', ...deleteQuestion(done) }
	return {
		do: 'nothing to save',
		ask: 'Nothing to save. See the checkpoints outside this repository?',
		otherwise: 'say there is nothing to save, and offer nothing.',
		steps: [OUTSIDE],
	}
}

export function formatBare(answer: BareAnswer): string {
	const out = [`do: ${answer.do}${answer.slug ? ` ${answer.slug}` : ''}`]
	if (answer.ask) out.push(`ask: ${answer.ask}`)
	if (answer.otherwise) out.push(`no one to ask: ${answer.otherwise}`)
	out.push(...answer.steps)
	return `${out.join('\n')}\n`
}
