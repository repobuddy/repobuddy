/*
 * What the skill named with nothing else asked means. The agent judges its own session; everything a file can
 * say is read here.
 */

import { type ListOptions, listCheckpoints } from './list.js'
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
	do: 'resume' | 'save' | 'help' | 'nothing to save'
	/** With `save`, the one checkpoint to save, finishing it when nothing is left. */
	slug?: string | undefined
	ask?: string | undefined
	otherwise?: string | undefined
	steps: string[]
}

const OUTSIDE = 'on yes: checkpoint list --others'

export function bareAnswer(options: BareOptions): BareAnswer {
	if (options.fresh) return { do: 'resume', steps: [] }
	if (options.unsaved) return { do: 'save', steps: [] }
	const list = listCheckpoints(options)
	const slugs = [...new Set(options.mine ?? [])]
	// A checkpoint of the session's may be filed for another repository, so look in all of them.
	const every = slugs.length > 0 ? listCheckpoints({ ...options, all: true }).checkpoints : []
	const mine = slugs.filter((s) => every.some((r) => r.slug === s && r.kind === undefined && !r.completed))
	if (mine.length === 1 && !options.strayed) return { do: 'save', slug: mine[0], steps: [] }

	const open = list.checkpoints.some((r) => !r.completed)
	const help: BareAnswer = {
		do: 'help',
		ask: 'Which action?',
		otherwise: 'ask nothing.',
		steps: [],
	}
	// Two or more of its own, or work beyond the one: nothing single to save, unless nothing here is unfinished.
	if (mine.length > 0) return open || !list.repo ? help : { do: 'save', steps: [] }
	if (!list.repo) {
		return {
			...help,
			ask: 'Which action? And shall I show the checkpoints outside this folder?',
			steps: [OUTSIDE],
		}
	}
	if (open) return help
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
