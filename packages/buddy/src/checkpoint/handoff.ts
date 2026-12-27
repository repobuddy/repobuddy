/*
 * The lines that take a resume somewhere else: into another repository, or into the worktree of this one that
 * has the checkpoint's branch. One home for what each harness can do; the harness references of the checkpoint
 * skill say where each fact comes from.
 */

import { join, resolve, sep } from 'node:path'

/** A path as one shell word. */
const word = (path: string) => (/^[\w@%+=:,./\\-]+$/.test(path) ? path : `'${path.replace(/'/g, `'\\''`)}'`)

/** A prompt as one shell word. Single quotes keep a `$` mention from expanding. */
const prompt = (text: string) => `'${text}'`

/** The one command that starts a fresh session of `harness` in `root` and resumes there. */
export function freshSession(harness: string, root: string, slug: string): string {
	const run = prompt(`<command> resume ${slug}`)
	const plain = prompt(`Use the checkpoint skill to resume ${slug}`)
	if (harness === 'claude-code') return `cd ${word(root)} && claude ${run}`
	if (harness === 'codex') return `codex -C ${word(root)} ${run}`
	if (harness === 'copilot') return `copilot -C ${word(root)} -i ${run}`
	if (harness === 'gemini') return `cd ${word(root)} && gemini -i ${plain}`
	if (harness === 'grok') return `grok --cwd ${word(root)} ${run}`
	// `agent` may run Grok now, so name Cursor's own command.
	if (harness === 'cursor') return `cd ${word(root)} && cursor-agent ${run}`
	return `cd ${word(root)}, then start the harness with the prompt ${plain}`
}

/**
 * The lines for work in another repository: the one command for a fresh session first, then the in-session move
 * where the harness has one. No session is moved for the developer here.
 */
export function handoffLines(harness: string, root: string, slug: string): string[] {
	const fresh = `run: ${freshSession(harness, root, slug)}`
	// Agents tend to lead with the in-session move, so say the order to hand the two back in.
	const move = (extra: string[] = []) => [
		'give both of these, the fresh session first:',
		fresh,
		'or, to keep this conversation, which stays in context after the move:',
		`type here: /cd ${root}`,
		...extra,
		`then type: <command> resume ${slug}`,
	]
	if (harness === 'claude-code' || harness === 'codex') return move()
	if (harness === 'copilot')
		return move(['then type: /env (if it still lists the previous repo, use the command above)'])
	if (harness === 'cursor')
		return [fresh, `or in the editor: open ${root} as a folder and type <command> resume ${slug} in its Agent chat`]
	return [fresh]
}

/** What a resume does about a branch checked out in another worktree of the same repository. */
export interface Move {
	/** The question to put to the developer before the agent moves; absent when the harness asks itself. */
	ask?: string | undefined
	lines: string[]
}

/**
 * Claude Code and, with its tool on, Copilot CLI let the agent move the session; every other harness gets one
 * command to paste. `mainRoot` is the main checkout: Claude Code shows its own approval prompt for a worktree
 * outside its `.claude/worktrees/`, so only inside it is there a question to ask.
 */
export function worktreeMove(harness: string, checkout: string, mainRoot: string, slug: string): Move {
	const paste = `start a fresh session there: ${freshSession(harness, checkout, slug)}`
	const ask = `Move this session into ${checkout}?`
	const again = `then run checkpoint resume ${slug} again`
	if (harness === 'claude-code') {
		const inside = resolve(checkout).startsWith(join(mainRoot, '.claude', 'worktrees') + sep)
		return {
			ask: inside ? ask : undefined,
			lines: [
				`${inside ? 'on yes, ' : ''}call EnterWorktree with path ${JSON.stringify(checkout)}, ${again}`,
				...(inside ? [] : ["do not ask first: Claude Code's own prompt is the approval"]),
				`without that tool, or if it refuses, ${paste}`,
			],
		}
	}
	if (harness === 'copilot') {
		return {
			ask,
			lines: [
				`on yes, with your tool that changes the session's folder (setting sessionDirectoryTool): move to ${checkout}, read its AGENTS.md, ${again}`,
				`without that tool, ${paste}`,
			],
		}
	}
	if (harness === 'cursor') return { lines: [`open ${checkout} as a folder, or ${paste}`] }
	return { lines: [paste] }
}
