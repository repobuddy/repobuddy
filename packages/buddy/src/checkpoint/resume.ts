import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
	type CheckpointList,
	type CheckpointRow,
	type ListOptions,
	listCheckpoints,
	parseCheckpoint,
	type RepoInfo,
	rowForFile,
} from './list.js'
import { markResumed } from './write.js'

/**
 * One check result of `checkpoint resume`. The first four stop the resume: the user or a wrapper has
 * to act before it can continue here. The rest need the user's yes, given back with `--confirmed`.
 */
type Finding =
	| { kind: 'not-found'; message: string; nearby: Array<{ root: string; path: string }> }
	| { kind: 'other-repo'; message: string; repo: string }
	| { kind: 'checked-out-elsewhere'; message: string; branch: string; checkout: string }
	| { kind: 'not-checked-out'; message: string; branch: string }
	| { kind: 'in-use'; message: string; state: 'alive' | 'unknown'; session?: string | undefined }
	| { kind: 'completed'; message: string; completed: string }
	| { kind: 'depends-on'; message: string; waitsOn: string[] }
	| { kind: 'commits-since'; message: string; range: string; count: number | null }
	| { kind: 'missing-not-in-git'; message: string; missing: string[] }

type Verdict = Finding['kind'] | 'continue'

const STOPS: ReadonlyArray<Verdict> = ['not-found', 'other-repo', 'checked-out-elsewhere', 'not-checked-out']

export interface ResumeResult {
	/** `continue`, or the kind of the first finding. */
	verdict: Verdict
	/** Whether the verdict stops the resume whatever the user says. */
	stop: boolean
	slug: string
	/** The copy to open; absent when no checkpoint was found. */
	path?: string | undefined
	title?: string | undefined
	branch?: string | undefined
	findings: Finding[]
	/** `## Not in git` items the command cannot check, such as a running process; the agent checks them. */
	unchecked: string[]
	/** The `resumed.at` written; present only when the verdict is `continue`. */
	resumedAt?: string | undefined
	/** The row the checks ran on, for a caller that wants more of it. */
	row?: CheckpointRow | undefined
}

export interface ResumeOptions extends ListOptions {
	/** A checkpoint slug, or the path of a checkpoint file. */
	target: string
	harness: string
	session: string
	pid?: number | undefined
	/** The user agreed to go on past the findings that only ask: write the marker anyway. */
	confirmed?: boolean | undefined
	/** Passed to `markResumed`, for tests. */
	startOf?: ((pid: number) => string | undefined) | undefined
}

function git(dir: string, args: string[]): string | null {
	const r = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8' })
	return r.status === 0 ? r.stdout.trim() : null
}

const isPath = (target: string) => target.includes('/') || target.includes('\\') || target.endsWith('.md')

/** The lines of the `## Not in git` section, without bullets; empty for "nothing". */
export function notInGitItems(text: string): string[] {
	const lines = text.split(/\r?\n/)
	const start = lines.findIndex((l) => /^##\s+Not in git\b/.test(l))
	if (start === -1) return []
	const items: string[] = []
	for (let i = start + 1; i < lines.length && !/^#{1,2}\s/.test(lines[i] as string); i++) {
		const line = lines[i] as string
		if (/^\s*```/.test(line)) continue
		const item = line
			.replace(/^\s*(?:[-*]|\d+\.)\s+/, '')
			.replace(/^`(.+)`$/, '$1')
			.trimEnd()
		if (!item.trim() || /^(nothing|none)\.?$/i.test(item.trim())) continue
		items.push(item)
	}
	return items
}

/** The path of a `git status --short` line, such as ` M src/a.ts` or `R  old -> new`; undefined for prose. */
export function statusPath(item: string): string | undefined {
	const m = /^(\?\?|[MADRCU ][MADRCU]|[MADRCU])\s+`?(\S+?(?: -> \S+?)?)`?(?:\s+[—–-]\s.*)?$/.exec(item)
	const path = m?.[2]?.split(' -> ').pop()
	return path && /[./]/.test(path) ? path : undefined
}

/** The paths `git status --porcelain` lists in `root`, renamed ones by their new path. */
function changedPaths(root: string): Set<string> {
	const out = spawnSync('git', ['-C', root, 'status', '--porcelain', '--untracked-files=all'], { encoding: 'utf8' })
	const paths = new Set<string>()
	for (const line of out.stdout.split('\n')) {
		if (line.length < 4) continue
		const path = line.slice(3).split(' -> ').pop() as string
		paths.add(path.replace(/^"|"$/g, ''))
	}
	return paths
}

function findRow(list: CheckpointList, target: string, options: ListOptions): CheckpointRow | undefined {
	if (!isPath(target)) return list.checkpoints.find((r) => r.slug === target)
	const full = resolve(options.cwd ?? process.cwd(), target)
	const row = list.checkpoints.find((r) => r.path === full || r.olderCopies.some((o) => o.path === full))
	if (row) return row.path === full ? row : rowForFile(full, list, options)
	return existsSync(full) ? rowForFile(full, list, options) : undefined
}

function repoLabel(repo: RepoInfo): string {
	return repo.remote ?? repo.origin ?? repo.mainName
}

/**
 * Runs the checks of the checkpoint skill's references/resume.md on one checkpoint and returns one
 * verdict. Writes the `resumed:` marker only when the verdict is `continue`.
 */
export function resumeCheckpoint(options: ResumeOptions): ResumeResult {
	const list = listCheckpoints(options)
	const slug = isPath(options.target)
		? options.target.replace(/^.*[\\/]/, '').replace(/(\.plan)?\.md$/, '')
		: options.target
	const row = findRow(list, options.target, options)
	const findings: Finding[] = []
	const unchecked: string[] = []

	if (!row) {
		const nearby = (list.nearby?.repos ?? []).flatMap((r) =>
			r.checkpoints.filter((c) => c.slug === slug).map((c) => ({ root: r.root, path: c.path })),
		)
		const where = list.repo ? `this repo (${list.repo.root})` : 'the home folder'
		const message =
			nearby.length > 0
				? `No checkpoint ${slug} in ${where}; it is in the repo at ${nearby.map((n) => n.root).join(', ')}.`
				: `No checkpoint ${slug} in ${where}.`
		findings.push({ kind: 'not-found', message, nearby })
		return { verdict: 'not-found', stop: true, slug, findings, unchecked }
	}

	const repo = list.repo
	if (row.namesThisRepo === false && repo) {
		findings.push({
			kind: 'other-repo',
			// Two hosts can hold the same `owner/name`, so then only the store keys tell them apart.
			message:
				row.key === undefined
					? `Checkpoint ${row.slug} is for repo ${row.repo}, not ${repoLabel(repo)}.`
					: `Checkpoint ${row.slug} is for repo ${row.key}, not ${repo.key}.`,
			repo: row.key ?? (row.repo as string),
		})
	} else if (row.branch && row.checkedOut !== undefined && row.checkedOut !== 'here') {
		if (row.checkedOut === null) {
			findings.push({
				kind: 'not-checked-out',
				message: `Branch ${row.branch} is not checked out in any worktree of this repo.`,
				branch: row.branch,
			})
		} else {
			findings.push({
				kind: 'checked-out-elsewhere',
				message: `Branch ${row.branch} is checked out at ${row.checkedOut}.`,
				branch: row.branch,
				checkout: row.checkedOut,
			})
		}
	}

	if (findings.length === 0) {
		if (row.liveness && row.liveness.state !== 'dead') {
			const state = row.liveness.state
			const ago = row.liveness.age ? `${row.liveness.age} ago` : `at ${row.liveness.at ?? 'an unknown time'}`
			findings.push({
				kind: 'in-use',
				message:
					state === 'alive'
						? `Open in session \`${row.liveness.session ?? 'unknown'}\`.`
						: `Resumed ${ago}, not paused since: it may be open in another session, or that session ended (${row.liveness.reason}).`,
				state,
				session: row.liveness.session,
			})
		}
		if (row.completed !== undefined) {
			findings.push({
				kind: 'completed',
				message: `Marked completed at ${row.completed}; resuming it reopens it.`,
				completed: row.completed,
			})
		}
		if (row.waitsOn.length > 0) {
			findings.push({
				kind: 'depends-on',
				message: `Depends on ${row.waitsOn.join(', ')}, which still ${row.waitsOn.length === 1 ? 'has a checkpoint' : 'have checkpoints'}.`,
				waitsOn: row.waitsOn,
			})
		}
		const root = repo ? git(options.cwd ?? process.cwd(), ['rev-parse', '--show-toplevel']) : null
		const text = readFileSync(row.path, 'utf8')
		const commit = parseCheckpoint(text).fields['commit']
		if (root && commit && commit !== 'none') {
			const range = `${commit}..HEAD`
			if (git(root, ['cat-file', '-e', `${commit}^{commit}`]) === null) {
				findings.push({
					kind: 'commits-since',
					message: `Commit ${commit} is not in this checkout's history: the branch was rewritten since the checkpoint.`,
					range,
					count: null,
				})
			} else {
				const count = Number(git(root, ['rev-list', '--count', range]) ?? '0')
				if (count > 0) {
					findings.push({
						kind: 'commits-since',
						message: `${count} commit${count === 1 ? '' : 's'} since the checkpoint: git log ${range} --oneline`,
						range,
						count,
					})
				}
			}
		}
		const items = notInGitItems(text)
		if (items.length > 0) {
			const changed = root ? changedPaths(root) : undefined
			const missing: string[] = []
			for (const item of items) {
				const path = statusPath(item)
				if (path && changed) {
					if (!changed.has(path)) missing.push(item)
				} else unchecked.push(item)
			}
			if (missing.length > 0) {
				findings.push({
					kind: 'missing-not-in-git',
					message: `Missing here from ## Not in git: ${missing.join('; ')}`,
					missing,
				})
			}
		}
	}

	const first = findings[0]
	const stop = first !== undefined && STOPS.includes(first.kind)
	const verdict: Verdict = first === undefined || (!stop && options.confirmed) ? 'continue' : first.kind
	const result: ResumeResult = {
		verdict,
		stop,
		slug: row.slug,
		path: row.path,
		title: row.title,
		branch: row.branch,
		findings,
		unchecked,
		row,
	}
	if (verdict === 'continue') {
		result.resumedAt = markResumed({
			path: row.path,
			harness: options.harness,
			session: options.session,
			pid: options.pid,
			now: options.now,
			startOf: options.startOf,
		}).at
	}
	return result
}

/** The verdict as text: the verdict line, each finding's message (a stop line word for word), then the rest. */
export function formatResume(result: ResumeResult): string {
	const out = [`verdict: ${result.verdict}`]
	for (const f of result.findings) out.push(f.message)
	if (result.path) out.push(`path: ${result.path}`)
	for (const item of result.unchecked) out.push(`check by hand (## Not in git): ${item}`)
	if (result.resumedAt) out.push(`resumed at: ${result.resumedAt}`)
	else if (result.verdict !== 'continue')
		out.push(
			result.stop
				? 'not resumed: this verdict stops the resume'
				: 'not resumed: ask the user, then run again with --confirmed',
		)
	return `${out.join('\n')}\n`
}
