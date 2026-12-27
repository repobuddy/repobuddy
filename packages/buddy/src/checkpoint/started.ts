import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'

type Started = { kind: string; what: string; url?: string; failed?: boolean }

export type StartedResult = {
	items: Started[]
	/** Why the list may miss something. */
	partial?: string
}

type Block = {
	type?: string
	id?: string
	name?: string
	input?: Record<string, unknown>
	tool_use_id?: string
	content?: unknown
	is_error?: boolean
}

/** What a shell command starts, by how it opens. */
const commands: Array<[string, RegExp]> = [
	['pr', /^gh pr (create|merge|ready)\b/],
	['issue', /^gh issue create\b/],
	['release', /^(gh release create|(npm|pnpm|yarn)( -r| --recursive)? publish)\b/],
	['run', /^gh (workflow run|run rerun)\b/],
	['push', /^git push\b/],
	['worktree', /^git worktree add\b/],
	['branch', /^git ((switch|checkout)( -\S+)*? (-c|-C|-b|-B|--create)|branch(?= +[^- ]))\b/],
	['stash', /^git stash( push| save| -|$)/],
	['tag', /^git tag +[^- ]/],
	['process', /^(nohup\b|docker (compose )?(run|up)\b.* -d\b|tmux new)|(?<![&>])&$/],
	['file', /^mktemp\b/],
]

/** The segments of a command line, without the bodies of its heredocs. */
function segments(command: string): string[] {
	const code = command.replace(/(<<-?\s*(["']?)(\w+)\2[^\n]*)\n[\s\S]*?\n\s*\3(?=\n|$)/g, '$1')
	return code
		.split(/\n|&&|\|\||;|(?<!>)\|/)
		.map((segment) => segment.trim())
		.filter((segment) => segment !== '')
}

/** A segment as the command it runs, without what may stand before it. */
function bareCommand(segment: string): string {
	return segment
		.replace(/^[({]\s*/, '')
		.replace(/^(\w+=\S*\s+)+/, '')
		.replace(/^(sudo|timeout \S+)\s+/, '')
		.replace(/^git -C \S+/, 'git')
}

function clip(text: string): string {
	const line = text.replace(/\s+/g, ' ').trim()
	return line.length > 160 ? `${line.slice(0, 157)}...` : line
}

function str(value: unknown): string {
	return typeof value === 'string' ? value : ''
}

/** What one tool call started. */
function startedBy(name: string, input: Record<string, unknown>): Array<[string, string]> {
	if (name === 'Bash') {
		const command = str(input['command'])
		if (input['run_in_background'] === true) {
			const description = str(input['description'])
			return [['background', description ? `${clip(command)} (${description})` : command]]
		}
		// Jobs the command waits for have ended with it.
		const waited = /\bwait\b/.test(command)
		return segments(command).flatMap((segment) => {
			const bare = bareCommand(segment)
			const found = commands.find(([kind, pattern]) => pattern.test(bare) && !(waited && kind === 'process'))
			return found ? [[found[0], segment] as [string, string]] : []
		})
	}
	if (name === 'CronCreate') return [['scheduled', str(input['prompt'])]]
	if (name === 'ScheduleWakeup' && input['stop'] !== true) return [['scheduled', str(input['reason'])]]
	if (name === 'Monitor') return [['background', str(input['description'])]]
	if (name === 'Agent' || name === 'Task') return [['subagent', str(input['description'])]]
	if (name === 'Write') {
		const path = str(input['file_path'])
		if (path.startsWith('/tmp/') || path.startsWith(`${tmpdir()}/`)) return [['file', path]]
	}
	return []
}

function textOf(content: unknown): string {
	if (typeof content === 'string') return content
	if (!Array.isArray(content)) return ''
	return content.map((block) => str((block as { text?: unknown }).text)).join('\n')
}

/** The session's transcript files, its subagents' included. */
function transcripts(config: string, session: string): string[] {
	const projects = join(config, 'projects')
	if (!existsSync(projects)) return []
	return readdirSync(projects).flatMap((project) => {
		const main = join(projects, project, `${session}.jsonl`)
		const subagents = join(projects, project, session, 'subagents')
		const others = existsSync(subagents)
			? readdirSync(subagents)
					.filter((file) => file.endsWith('.jsonl'))
					.map((file) => join(subagents, file))
			: []
		return existsSync(main) ? [main, ...others] : others
	})
}

/**
 * What the session started, read from Claude Code's transcript on disk, which keeps the calls a
 * summarized conversation no longer holds. It is a list of candidates: the caller checks each one.
 */
export function startedBySession({
	session,
	env = process.env,
}: {
	session?: string
	env?: Record<string, string | undefined>
} = {}): StartedResult {
	const id = session ?? env['CLAUDE_CODE_SESSION_ID']
	if (!id) return { items: [], partial: 'no session id: only Claude Code transcripts are read' }
	const files = transcripts(env['CLAUDE_CONFIG_DIR'] ?? join(homedir(), '.claude'), id)
	if (files.length === 0) return { items: [], partial: `no Claude Code transcript of session ${id}` }

	const calls: Array<{ id: string | undefined; kind: string; what: string }> = []
	const results = new Map<string, Block>()
	let unread = 0
	for (const file of files) {
		for (const line of readFileSync(file, 'utf8').split('\n')) {
			if (line.trim() === '') continue
			let content: unknown
			try {
				content = (JSON.parse(line) as { message?: { content?: unknown } }).message?.content
			} catch {
				unread++
				continue
			}
			if (!Array.isArray(content)) continue
			for (const block of content as Block[]) {
				if (block.type === 'tool_result' && block.tool_use_id) results.set(block.tool_use_id, block)
				if (block.type !== 'tool_use') continue
				for (const [kind, what] of startedBy(str(block.name), block.input ?? {})) {
					calls.push({ id: block.id, kind, what: clip(what) })
				}
			}
		}
	}

	const items = new Map<string, Started>()
	for (const call of calls) {
		const result = call.id ? results.get(call.id) : undefined
		const url =
			/^(pr|issue|release)$/.test(call.kind) &&
			textOf(result?.content).match(/https:\/\/[^\s"'\\)]+\/(pull|pulls|issues|merge_requests|releases)\/[^\s"'\\)]+/)
		// The same command can open two pull requests: the address tells them apart.
		items.set(`${call.kind}: ${call.what} ${url ? url[0] : ''}`, {
			kind: call.kind,
			what: call.what,
			...(url ? { url: url[0] } : {}),
			...(result?.is_error ? { failed: true } : {}),
		})
	}
	return {
		items: [...items.values()],
		...(unread > 0 ? { partial: `${unread} line(s) of the transcript could not be read` } : {}),
	}
}

/** What makes an item of a kind done, said where the item is printed: in the instructions alone it gets skipped. */
const doneWhen: Record<string, string> = {
	pr: 'merged, and the runs it set off on the base branch passed; for a release pull request, the registry has the version',
	release: 'the registry has the version; a green run is not enough',
	run: 'it finished and passed',
	push: 'its work is merged, or the user knows it is not',
	worktree: 'removed, once its work landed with nothing uncommitted or unpushed',
	branch: 'merged and removed locally, with nothing unpushed; its merged remote branch may stay',
	stash: 'applied or dropped',
	process: 'stopped, or the user wants it running',
	background: 'ended, and its result was read',
	scheduled: 'fired or cancelled',
	subagent: 'ended, and its result was read',
	file: 'removed, or kept on purpose',
}

export function formatStarted({ items, partial }: StartedResult): string {
	const out: string[] = []
	if (partial) {
		out.push(
			`partial: ${partial}`,
			'also list what git and the git host show (pull requests, branches, worktrees, stashes), and tell the user the answer is partial and why',
		)
	}
	if (items.length === 0) out.push('nothing found in the transcript')
	else out.push('this session started these; read the state of each one now, and report each one:')
	for (const { kind, what, url, failed } of items) {
		out.push(`${kind}: ${what}${url ? ` -> ${url}` : ''}${failed ? ' (reported an error)' : ''}`)
	}
	for (const kind of new Set(items.map((item) => item.kind))) {
		if (doneWhen[kind]) out.push(`a ${kind} is done when: ${doneWhen[kind]}`)
	}
	out.push('then add what only the conversation shows: unanswered questions, promised follow-ups, unrecorded findings')
	return `${out.join('\n')}\n`
}
