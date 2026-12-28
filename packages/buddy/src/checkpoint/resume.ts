import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { handoffLines, worktreeMove } from './handoff.js'
import {
	type CheckpointList,
	type CheckpointRow,
	type ListOptions,
	listCheckpoints,
	namesRepo,
	nearbyRepos,
	parseCheckpoint,
	type RepoInfo,
	readRepo,
	rowForFile,
} from './list.js'
import { deleteQuestion, namedRow } from './pick.js'
import { markResumed } from './write.js'

/**
 * One check result of `checkpoint resume`. The first four stop the resume: the user or a wrapper has
 * to act before it can continue here. The rest need the user's yes, given back with `--confirmed`.
 */
type Finding =
	| { kind: 'not-found'; message: string; nearby: Array<{ root: string; path: string }> }
	| { kind: 'pick'; message: string; slugs: string[] }
	| { kind: 'shared-name'; message: string; paths: string[] }
	| { kind: 'only-completed'; message: string; slugs: string[] }
	| { kind: 'other-repo'; message: string; repo: string; root?: string | undefined }
	| { kind: 'repo-unknown'; message: string; repo: string }
	| { kind: 'checked-out-elsewhere'; message: string; branch: string; checkout: string }
	| { kind: 'not-checked-out'; message: string; branch: string }
	| { kind: 'in-use'; message: string; state: 'alive' | 'unknown'; session?: string | undefined }
	| { kind: 'completed'; message: string; completed: string }
	| { kind: 'depends-on'; message: string; waitsOn: string[] }
	| { kind: 'commits-since'; message: string; range: string; count: number | null }
	| { kind: 'missing-not-in-git'; message: string; missing: string[] }

type Verdict = Finding['kind'] | 'continue'

const STOPS: ReadonlyArray<Verdict> = [
	'not-found',
	'pick',
	'shared-name',
	'only-completed',
	'other-repo',
	'repo-unknown',
	'checked-out-elsewhere',
	'not-checked-out',
]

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
	/** What to say besides the findings, such as the repository a checkpoint resumed here belongs to. */
	notes: string[]
	/** The lines to hand back or to carry out, such as a move. */
	steps: string[]
	/** The question to put to the developer. */
	ask?: string | undefined
	/** What to do when nobody can answer `ask`. */
	otherwise?: string | undefined
	/** `## Not in git` items the command cannot check, such as a running process; the agent checks them. */
	unchecked: string[]
	/** The `resumed.at` written; present only when the verdict is `continue`. */
	resumedAt?: string | undefined
	/** The row the checks ran on, for a caller that wants more of it. */
	row?: CheckpointRow | undefined
}

export interface ResumeOptions extends ListOptions {
	/** A checkpoint slug, or the path of a checkpoint or plan file. Without it, the only unfinished one. */
	target?: string | undefined
	/** Where the developer says the checkpoint's repository is: a path, or `none` when not on this machine. */
	repoAt?: string | undefined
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

function rowAt(list: CheckpointList, target: string, options: ListOptions): CheckpointRow | undefined {
	const full = resolve(options.cwd ?? process.cwd(), target)
	const row = list.checkpoints.find((r) => r.path === full || r.olderCopies.some((o) => o.path === full))
	if (row) return row.path === full ? row : rowForFile(full, list, options)
	return existsSync(full) ? rowForFile(full, list, options) : undefined
}

function repoLabel(repo: RepoInfo): string {
	return repo.remote ?? repo.origin ?? repo.mainName
}

/** A result that stops before any check: nothing to open, or the developer has to say what to open. */
function stopped(
	finding: Finding,
	more: Partial<Pick<ResumeResult, 'ask' | 'otherwise' | 'steps' | 'slug' | 'path' | 'row'>> = {},
): ResumeResult {
	return {
		verdict: finding.kind,
		stop: true,
		slug: '',
		findings: [finding],
		notes: [],
		steps: [],
		unchecked: [],
		...more,
	}
}

const summary = (r: { slug: string; title: string; next?: string | undefined; path: string }) =>
	`  ${r.slug}: ${r.title}${r.next ? `; next: ${r.next}` : ''} (${r.path})`

const nearbyLines = (list: CheckpointList) =>
	(list.nearby?.repos ?? []).flatMap((repo) => [
		repo.root,
		...repo.checkpoints.filter((c) => !c.completed).map(summary),
	])

/** Resume given nothing: the only unfinished checkpoint or plan file, or why there is none to open. */
function pickUnfinished(list: CheckpointList): string | ResumeResult {
	const open = list.checkpoints.filter((r) => r.completed === undefined)
	const slugs = [...new Set(open.map((r) => r.slug))]
	if (slugs.length === 1) return slugs[0] as string
	const nearby = nearbyLines(list)
	const elsewhere = nearby.length > 0 ? ['Checkpoints of repositories under this folder:', ...nearby] : []
	const perRepo = list.repo ? [] : ['Checkpoints live per repo, so a session outside one does not see them.']
	const steps = nearby.length > 0 ? ['for one of those: checkpoint handoff <slug> <repo root> --harness <name>'] : []
	if (slugs.length > 1) {
		return stopped(
			{
				kind: 'pick',
				message: ['Several checkpoints are unfinished:', ...open.map(summary), ...elsewhere].join('\n'),
				slugs,
			},
			{ ask: 'Which one?', otherwise: 'open none, and list them all.', steps },
		)
	}
	const done = list.checkpoints.map((r) => r.slug)
	if (done.length > 0) {
		return stopped(
			{ kind: 'only-completed', message: `Only completed checkpoints are left: ${done.join(', ')}.`, slugs: done },
			deleteQuestion(done),
		)
	}
	const where = list.repo ? `this repo (${list.repo.root})` : 'the home folder'
	const message = [`No checkpoint to resume in ${where}.`, ...perRepo, ...elsewhere].join('\n')
	return stopped(
		{ kind: 'not-found', message, nearby: [] },
		{
			ask: `See the checkpoints outside this ${list.repo ? 'repository' : 'folder'}?`,
			otherwise: 'offer nothing.',
			steps: ['on yes: checkpoint list --others', ...steps],
		},
	)
}

/** The checkout of the checkpoint's repository under the current folder or beside this repository. */
function findCheckout(row: CheckpointRow, list: CheckpointList, options: ResumeOptions): string | undefined {
	const cwd = resolve(options.cwd ?? process.cwd())
	const dirs = [cwd, ...(list.repo ? [dirname(list.repo.root)] : [])]
	for (const dir of dirs) {
		for (const found of nearbyRepos(dir, options.home ?? homedir(), options.scanDepth ?? 3, true)) {
			const repo = readRepo(found.root)
			if (repo && holds(repo, row)) return found.root
		}
	}
	return undefined
}

/** Whether a checkpoint is `repo`'s: by the store folder that holds it, else by what `repo:` records. */
function holds(repo: RepoInfo, row: CheckpointRow): boolean {
	return row.key === undefined ? namesRepo(row.repo, repo) : row.key === repo.key
}

/**
 * Where the work of a checkpoint of another repository goes on: there, when that repository is on this machine;
 * here, when it is not; and the developer says which when neither can be told.
 */
function otherRepo(row: CheckpointRow, list: CheckpointList, options: ResumeOptions): ResumeResult | string {
	const theirs = row.key ?? (row.repo as string)
	// Two hosts can hold the same `owner/name`, so then only the store keys tell them apart.
	const whose =
		row.key === undefined
			? `Checkpoint ${row.slug} is for repo ${row.repo}`
			: `Checkpoint ${row.slug} is for repo ${row.key}`
	const not = list.repo ? `, not ${row.key === undefined ? repoLabel(list.repo) : list.repo.key}` : ''
	const elsewhereIs = `${whose}${not}.`
	if (options.repoAt === 'none') return `${whose}, which is not on this machine.`
	let root: string | undefined
	if (options.repoAt !== undefined) {
		const given = readRepo(resolve(options.cwd ?? process.cwd(), options.repoAt))
		if (given && holds(given, row)) root = given.root
	} else root = findCheckout(row, list, options)
	const at = { slug: row.slug, path: row.path, row }
	if (root) {
		return stopped(
			{ kind: 'other-repo', message: elsewhereIs, repo: theirs, root },
			{ ...at, steps: [`That repository is at ${root}.`, ...handoffLines(options.harness, root, row.slug)] },
		)
	}
	const wrong = options.repoAt === undefined ? '' : ` ${options.repoAt} is not a checkout of it.`
	return stopped(
		{ kind: 'repo-unknown', message: `${elsewhereIs}${wrong}`, repo: theirs },
		{
			...at,
			ask: `Where is ${theirs} on this machine? Give its path, or say it is not here.`,
			otherwise: 'run again with --repo-at none, and say which repository it belongs to.',
			steps: ['run again with --repo-at <path>, or --repo-at none when it is not on this machine'],
		},
	)
}

/**
 * What the `elsewhere` extension point offers beside a move: the section itself, from the first of `roots` whose
 * `checkpoint.extensions` fills it. An agent that stops on the move often leaves unopened a file it is only told of.
 */
function elsewhereOffers(roots: string[]): string[] {
	for (const root of roots) {
		const path = join(root, '.agents', 'references', 'checkpoint.extensions.md')
		if (!existsSync(path)) continue
		const lines = readFileSync(path, 'utf8').split(/\r?\n/)
		const start = lines.findIndex((l) => /^##\s+elsewhere\s*$/.test(l))
		if (start === -1) continue
		const rest = lines.slice(start + 1)
		const end = rest.findIndex((l) => /^#{1,2}\s/.test(l))
		const text = rest
			.slice(0, end === -1 ? undefined : end)
			.join('\n')
			.trim()
		if (text) return [`beside the move, also give the user this offer, carrying none of it out (from ${path}):`, text]
	}
	return ['beside these, list what the `elsewhere` section of checkpoint.extensions offers, carrying none of it out']
}

/** What the developer is asked for a finding they can go past. */
function question(finding: Finding, slug: string): { ask: string; steps?: string[] } {
	switch (finding.kind) {
		case 'in-use':
			return { ask: 'It may be open in another session. Open it anyway?' }
		case 'completed':
			return {
				ask: 'Reopen it?',
				steps: [
					`if not: ask "Delete the completed checkpoint ${slug}?"; on yes: checkpoint prune --yes --only ${slug}; with no one to ask, delete nothing`,
				],
			}
		case 'depends-on':
			return { ask: `Resume ${finding.waitsOn.join(', ')} first, or go on with ${slug}?` }
		case 'commits-since':
			return {
				ask: 'Unless those commits met the goal: Go on?',
				steps: [
					'read that git log range first, and say whether it did ## NEXT or changed a settled decision; if it met the goal, ask nothing below and finish the checkpoint now instead of doing ## NEXT',
				],
			}
		default:
			return { ask: 'Go on without what is missing?', steps: ['name each missing item'] }
	}
}

/**
 * Picks the checkpoint the skill's `resume` means, checks it against the repository, and returns one verdict
 * with what to ask. Writes the `resumed:` marker only when the verdict is `continue`.
 */
export function resumeCheckpoint(options: ResumeOptions): ResumeResult {
	const list = listCheckpoints(options)
	let target = options.target
	if (target === undefined) {
		const picked = pickUnfinished(list)
		if (typeof picked !== 'string') return picked
		target = picked
	}
	const slug = isPath(target) ? target.replace(/^.*[\\/]/, '').replace(/(\.plan)?\.md$/, '') : target
	const byName = (rows: CheckpointRow[]) => rows.filter((r) => r.slug === slug)
	let rows = byName(list.checkpoints)
	// A name this folder lacks may be another repository's, which the developer may mean.
	// A file outside the store folders counts when it records a repository; `otherRepo` then matches it by host.
	if (!isPath(target) && rows.length === 0) {
		rows = byName(listCheckpoints({ ...options, all: true }).checkpoints).filter(
			(r) => r.key !== undefined || r.repo !== undefined,
		)
	}
	const several = rows.length > 1 && rows.every((r) => r.kind === undefined && r.namesThisRepo === false)
	const named = isPath(target) ? { row: rowAt(list, target, options) } : namedRow(rows)
	const findings: Finding[] = []
	const unchecked: string[] = []
	const notes: string[] = []

	if (named.shared) {
		const { plan, checkpoint } = named.shared
		return stopped(
			{
				kind: 'shared-name',
				message: [`A plan file and a checkpoint are both named ${slug}:`, summary(plan), summary(checkpoint)].join(
					'\n',
				),
				paths: [plan.path, checkpoint.path],
			},
			{
				slug,
				ask: 'Open the plan, the checkpoint, or consolidate the two into the plan?',
				otherwise: 'open neither, consolidate nothing, and name both.',
				steps: ['to open one: checkpoint resume <its path>', `to consolidate: checkpoint consolidate ${slug}`],
			},
		)
	}
	if (!isPath(target) && several) {
		return stopped(
			{
				kind: 'pick',
				message: [`Several repositories have a checkpoint ${slug}:`, ...rows.map(summary)].join('\n'),
				slugs: [slug],
			},
			{ slug, ask: 'Which one?', otherwise: 'open none, and list them.', steps: ['checkpoint resume <its path>'] },
		)
	}

	const row = named.row
	if (!row) {
		const nearby = (list.nearby?.repos ?? []).flatMap((r) =>
			r.checkpoints.filter((c) => c.slug === slug).map((c) => ({ root: r.root, path: c.path })),
		)
		const where = list.repo ? `this repo (${list.repo.root})` : 'the home folder'
		const message =
			nearby.length > 0
				? `No checkpoint ${slug} in ${where}; it is in the repo at ${nearby.map((n) => n.root).join(', ')}.`
				: `No checkpoint ${slug} in ${where}.${list.repo ? '' : ' Checkpoints live per repo, so a session outside one does not see them.'}`
		const steps = nearby.flatMap((n) => handoffLines(options.harness, n.root, slug))
		return stopped({ kind: 'not-found', message, nearby }, { slug, steps })
	}

	const repo = list.repo
	const elsewhere =
		row.namesThisRepo === false || (!repo && row.kind === undefined && (row.key ?? row.repo) !== undefined)
	// A repository that is not on this machine has no branch or commit here to check against.
	let here = true
	if (elsewhere) {
		const answer = otherRepo(row, list, options)
		if (typeof answer !== 'string') return answer
		notes.push(answer)
		here = false
	}

	const steps: string[] = []
	let ask: string | undefined
	let otherwise: string | undefined
	if (here && row.branch && row.checkedOut !== undefined && row.checkedOut !== 'here') {
		if (row.checkedOut === null) {
			findings.push({
				kind: 'not-checked-out',
				message: `Branch ${row.branch} is not checked out in any worktree of this repo.`,
				branch: row.branch,
			})
			steps.push('the branch must be checked out first; how is up to the developer')
		} else {
			findings.push({
				kind: 'checked-out-elsewhere',
				message: `Branch ${row.branch} is checked out at ${row.checkedOut}.`,
				branch: row.branch,
				checkout: row.checkedOut,
			})
			const mainRoot = dirname((repo as RepoInfo).commonDir)
			const move = worktreeMove(options.harness, row.checkedOut, mainRoot, row.slug)
			ask = move.ask
			if (ask) otherwise = 'do not move: hand back the line that starts a session there.'
			steps.push(...move.lines, ...elsewhereOffers([(repo as RepoInfo).root, options.home ?? homedir()]))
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
		const root = repo && here ? git(options.cwd ?? process.cwd(), ['rev-parse', '--show-toplevel']) : null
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
	if (!stop && verdict !== 'continue') {
		const asked = findings.map((f) => question(f, (row as CheckpointRow).slug))
		ask = asked.map((q) => q.ask).join(' ')
		otherwise = 'open nothing, and report what is above.'
		steps.push(...asked.flatMap((q) => q.steps ?? []))
	}
	const result: ResumeResult = {
		verdict,
		stop,
		slug: row.slug,
		path: row.path,
		title: row.title,
		branch: row.branch,
		findings,
		notes,
		steps,
		ask,
		otherwise,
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

/**
 * Said before a branch stop. Printed bare, the line reads as a status: agents fold its branch and path into their
 * own reason for stopping, and then leave the line itself out.
 */
const COPY_NEXT_LINE =
	'report this stop with the next line first, copied exactly and on a line of its own, since a tool reads it:'

/** The verdict as text: the verdict line, each finding's message (a stop line word for word), then the rest. */
export function formatResume(result: ResumeResult): string {
	const out = [`verdict: ${result.verdict}`]
	for (const f of result.findings) {
		if (f.kind === 'checked-out-elsewhere' || f.kind === 'not-checked-out') out.push(COPY_NEXT_LINE)
		out.push(f.message)
	}
	out.push(...result.notes, ...result.steps)
	if (result.ask) out.push(`ask: ${result.ask}`)
	if (result.otherwise) out.push(`no one to ask: ${result.otherwise}`)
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
