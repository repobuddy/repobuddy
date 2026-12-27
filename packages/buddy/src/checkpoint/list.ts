import { spawnSync } from 'node:child_process'
import { type Dirent, existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { checkoutFolder, commonFolder, remoteKey, repoKey, storeFolder, storeKeys, storeRoot } from './store.js'

/** Where a checkpoint copy was found. The order is the tie-break order for a slug in two folders.
 *  `store` is a repo's folder in the home store, `home` the store's root (no repo key), `common` the
 *  common git dir where checkpoints lived before the store.
 *  `plan` is a plan folder of the checkout, `.cursor/plans/` or `.agents/plans/`, whose rows are plan files. */
type CheckpointFolder = 'store' | 'common' | 'checkout' | 'home' | 'plan'
const FOLDER_RANK: Record<CheckpointFolder, number> = { store: 0, common: 1, checkout: 2, home: 3, plan: 4 }

export interface ResumedMarker {
	at?: string | undefined
	harness?: string | undefined
	session?: string | undefined
	pid?: string | undefined
	started?: string | undefined
	/** `<boot id>:<start time in ticks since boot>`, on Linux. */
	'start-id'?: string | undefined
}

/**
 * Whether the session a `resumed:` block names still has the checkpoint open. `alive`: its pid runs
 * that harness, is the process that was recorded, and the harness's lookup says it runs that session now.
 * `dead`: the pid is gone, or runs another program, process or session. `unknown`: anything that
 * cannot be checked, such as no pid, a harness with no lookup, or a marker in the committed file.
 */
export interface Liveness {
	state: 'alive' | 'dead' | 'unknown'
	/** Why the state is not `alive`, in a few words. */
	reason?: string | undefined
	session?: string | undefined
	/** `resumed.at`, as given. */
	at?: string | undefined
	/** How long ago `resumed.at` was, such as `3h` or `2d`; absent when `at` does not parse. */
	age?: string | undefined
}

export interface CheckpointRow {
	/** `plan` for an unfinished plan file (`<name>.plan.md` with a `todos` list), which `resume` opens as a checkpoint. Absent for a checkpoint `save` wrote. */
	kind?: 'plan' | undefined
	slug: string
	title: string
	path: string
	folder: CheckpointFolder
	/** The repository key of the store folder that holds the copy; absent for a copy elsewhere. */
	key?: string | undefined
	repo?: string | undefined
	/** Whether the checkpoint is the listed repo's: by its store folder, else by `repo` (its origin with or without the host, main checkout folder, or this checkout's folder). Absent when it has neither, or outside a repo. */
	namesThisRepo?: boolean | undefined
	branch?: string | undefined
	/** `here`, the path of the worktree that has `branch` checked out, or `null` when none does. Absent for branch `none` or outside a repo. */
	checkedOut?: string | null | undefined
	updated?: string | undefined
	/** When the checkpoint was marked completed (`status: completed`); `unknown time` when it has no `completed:`. */
	completed?: string | undefined
	next?: string | undefined
	dependsOn: string[]
	/** The `depends-on` slugs that still have an unfinished checkpoint. */
	waitsOn: string[]
	liveness?: Liveness | undefined
	/** A plan only: its `overview`. */
	overview?: string | undefined
	/** A plan only: the first todo that is not finished. */
	todo?: string | undefined
	/** A plan only: how many todos are finished, of how many. */
	todos?: { done: number; total: number } | undefined
	/** The other copies of this slug, which are older (or lost the tie). */
	olderCopies: Array<{ path: string; folder: CheckpointFolder; updated?: string | undefined }>
}

export interface RepoInfo {
	/** The checkout the listing is for: the given repo path's, or the current one. */
	root: string
	commonDir: string
	/** `owner/name` from the origin remote. */
	origin?: string | undefined
	/** `<host>/<path>` of an origin on a server: what `repo:` records. */
	remote?: string | undefined
	/** The folder name of the main checkout. */
	mainName: string
	/** The folder of the home store this repo's checkpoints are in, as `repoKey` works it out. */
	key: string
}

/** A repo under the current folder that has checkpoints. */
interface NearbyRepo {
	/** The checkout found under the current folder. */
	root: string
	commonDir: string
	checkpoints: Array<{
		slug: string
		title: string
		path: string
		branch?: string | undefined
		updated?: string | undefined
		next?: string | undefined
		completed?: string | undefined
	}>
}

export interface CheckpointList {
	repo: RepoInfo | null
	folders: Array<{ folder: CheckpointFolder; path: string }>
	checkpoints: CheckpointRow[]
	/** Outside a repo only: the repos under the current folder that have checkpoints, to resume from a
	 *  session started there. */
	nearby?: { under: string; repos: NearbyRepo[] } | undefined
}

export type ProcessProbe = (
	pid: number,
) => { comm: string; started: string; startId?: string | undefined } | 'gone' | 'error'

/** The harness's current-session lookup: the session a process of `harness` runs now. `undefined`
 *  when the harness has no lookup, or it cannot say (no file, unreadable, no session id). */
export type SessionLookup = (harness: string, pid: number) => string | undefined

export interface ListOptions {
	/** A path inside the repo to list. Without it, the repo `cwd` is in, or the home folder outside one. */
	repoPath?: string | undefined
	/** Add every other repository's checkpoints in the home store. */
	all?: boolean | undefined
	/** Only the checkpoints outside this repo: every other repo's, and those of none. Implies `all`. */
	others?: boolean | undefined
	/** Default `process.cwd()`. */
	cwd?: string | undefined
	/** Default `os.homedir()`. */
	home?: string | undefined
	/** Default `new Date()`. */
	now?: Date | undefined
	/** Default reads `ps`, and `/proc` for the start id. */
	probe?: ProcessProbe | undefined
	/** Default reads each harness's per-process state, such as Claude Code's `~/.claude/sessions/<pid>.json`. */
	sessionLookup?: SessionLookup | undefined
	/** Default `process.env`; read for `CLAUDE_CONFIG_DIR`. */
	env?: NodeJS.ProcessEnv | undefined
	/** How many folder levels below `cwd` to look for repos outside a repo. Default 3. */
	scanDepth?: number | undefined
}

export class NotARepoError extends Error {}

/** The process name each harness runs as, from the harness references of the checkpoint skill. */
const HARNESS_PROCESS: Record<string, string> = { 'claude-code': 'claude' }

/** The current-session lookup of each harness that has one, from the harness references of the
 *  checkpoint skill. Claude Code keeps `<config dir>/sessions/<pid>.json` for each running process,
 *  and its `sessionId` changes when `/clear` or `/resume` starts another session in that process. The
 *  file is undocumented, so anything unexpected reads as no answer. */
export function harnessSessionLookup(home: string, env: NodeJS.ProcessEnv = process.env): SessionLookup {
	return (harness, pid) => {
		if (harness !== 'claude-code') return undefined
		const dir = env['CLAUDE_CONFIG_DIR'] || join(home, '.claude')
		let state: unknown
		try {
			state = JSON.parse(readFileSync(join(dir, 'sessions', `${pid}.json`), 'utf8'))
		} catch {
			return undefined
		}
		if (!state || typeof state !== 'object') return undefined
		// `procStart` is not compared with `started`: Claude Code may write it in another time zone than `ps` prints.
		const { pid: filePid, sessionId } = state as Record<string, unknown>
		if (filePid !== undefined && filePid !== pid) return undefined
		return typeof sessionId === 'string' && sessionId ? sessionId : undefined
	}
}

function git(dir: string, args: string[]): string | null {
	const r = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8' })
	return r.status === 0 ? r.stdout.trim() : null
}

export function readRepo(dir: string): RepoInfo | null {
	const root = git(dir, ['rev-parse', '--show-toplevel'])
	const commonDir = git(dir, ['rev-parse', '--path-format=absolute', '--git-common-dir'])
	if (!root || !commonDir) return null
	const url = git(dir, ['remote', 'get-url', 'origin'])
	const origin = url ? originName(url) : undefined
	const main = worktrees(dir)[0]?.path ?? root
	return {
		root: resolve(root),
		commonDir: resolve(commonDir),
		origin,
		remote: url ? remoteKey(url) : undefined,
		mainName: basename(main),
		key: repoKey(url, main),
	}
}

/** `owner/name` from a remote URL: the last two path segments, without `.git`. */
export function originName(url: string): string | undefined {
	const path = url
		.trim()
		.replace(/\.git\/?$/, '')
		.replace(/^[a-z+]+:\/\/[^/]+\//i, '')
		.replace(/^[^@/]+@[^:]+:/, '')
	const parts = path.split('/').filter(Boolean)
	return parts.length >= 2 ? parts.slice(-2).join('/') : undefined
}

function worktrees(dir: string): Array<{ path: string; branch?: string }> {
	const out = git(dir, ['worktree', 'list', '--porcelain'])
	if (!out) return []
	const list: Array<{ path: string; branch?: string }> = []
	for (const line of out.split('\n')) {
		if (line.startsWith('worktree ')) list.push({ path: resolve(line.slice('worktree '.length)) })
		else if (line.startsWith('branch refs/heads/') && list.length > 0) {
			;(list[list.length - 1] as { branch?: string }).branch = line.slice('branch refs/heads/'.length)
		}
	}
	return list
}

export interface ParsedCheckpoint {
	fields: Record<string, string>
	dependsOn: string[]
	resumed?: ResumedMarker | undefined
	title?: string | undefined
	next?: string | undefined
}

function unquote(value: string): string {
	const v = value.replace(/\s+#.*$/, '').trim()
	return /^(['"]).*\1$/.test(v) ? v.slice(1, -1) : v
}

/** Reads the front matter fields, the title and the `## NEXT` line of a checkpoint file. */
export function parseCheckpoint(text: string): ParsedCheckpoint {
	const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/)
	const fields: Record<string, string> = {}
	const dependsOn: string[] = []
	let resumed: ResumedMarker | undefined
	let body = 0
	if (lines[0]?.trim() === '---') {
		const end = lines.findIndex((l, i) => i > 0 && l.trim() === '---')
		body = end === -1 ? lines.length : end + 1
		let block: string | undefined
		for (const line of lines.slice(1, end === -1 ? lines.length : end)) {
			if (!line.trim() || line.trim().startsWith('#')) continue
			const nested = /^(?:\s*-\s+(.*)|\s+([\w-]+):\s*(.*))$/.exec(line)
			if (nested && block) {
				if (block === 'depends-on' && nested[1] !== undefined) dependsOn.push(unquote(nested[1]))
				else if (block === 'resumed' && nested[2]) {
					resumed ??= {}
					;(resumed as Record<string, string>)[nested[2]] = unquote(nested[3] ?? '')
				}
				continue
			}
			const top = /^([\w-]+):\s*(.*)$/.exec(line)
			if (!top) continue
			const key = top[1] as string
			const value = unquote(top[2] ?? '')
			block = value === '' ? key : undefined
			if (key === 'resumed') {
				if (value === '') resumed = {}
			} else if (key === 'depends-on') {
				const list = /^\[(.*)\]$/.exec(value)
				const items = list ? (list[1] ?? '').split(',') : value ? [value] : []
				for (const item of items) if (unquote(item)) dependsOn.push(unquote(item))
			} else fields[key] = value
		}
	}
	let title: string | undefined
	let next: string | undefined
	for (let i = body; i < lines.length; i++) {
		const line = lines[i] as string
		if (title === undefined && /^#\s+/.test(line)) title = line.replace(/^#\s+/, '').trim()
		if (next === undefined && /^##\s+NEXT\b/.test(line)) {
			for (let j = i + 1; j < lines.length && !/^#{1,2}\s/.test(lines[j] as string); j++) {
				if ((lines[j] as string).trim()) {
					next = (lines[j] as string).trim()
					break
				}
			}
		}
	}
	return { fields, dependsOn, resumed, title, next }
}

interface PlanTodo {
	id?: string | undefined
	content: string
	status: string
}

export interface ParsedPlan extends ParsedCheckpoint {
	todos: PlanTodo[]
}

/** The todo states that leave nothing to do. Cursor marks a dropped todo `cancelled`. */
const FINISHED_TODO = new Set(['completed', 'cancelled', 'canceled'])
/** The plan `status` values that say the whole plan is over, whatever its todos say. */
const FINISHED_PLAN = new Set(['completed', 'done', 'landed', 'cancelled', 'canceled', 'abandoned'])

/** Reads a Cursor-style plan file: what `parseCheckpoint` reads, and the front matter's `todos` list
 *  of `{ id, content, status }` maps, in block form. */
export function parsePlan(text: string): ParsedPlan {
	const parsed = parseCheckpoint(text)
	const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/)
	const todos: PlanTodo[] = []
	if (lines[0]?.trim() === '---') {
		const end = lines.findIndex((l, i) => i > 0 && l.trim() === '---')
		let inTodos = false
		let item: Record<string, string> | undefined
		const flush = () => {
			if (item?.['content'] !== undefined) {
				todos.push({ id: item['id'], content: item['content'], status: item['status'] ?? 'pending' })
			}
			item = undefined
		}
		for (const line of lines.slice(1, end === -1 ? lines.length : end)) {
			if (!line.trim() || line.trim().startsWith('#')) continue
			if (/^[\w-]+:/.test(line)) {
				flush()
				inTodos = /^todos:\s*$/.test(line)
				continue
			}
			if (!inTodos) continue
			const entry = /^\s*(-\s+)?([\w-]+):\s*(.*)$/.exec(line)
			if (!entry) continue
			if (entry[1]) {
				flush()
				item = {}
			}
			if (item) item[entry[2] as string] = unquote(entry[3] as string)
		}
		flush()
	}
	return { ...parsed, todos }
}

/** Whether a plan still has work: a todo that is not finished, and no plan `status` that ends it. */
export function planUnfinished(plan: ParsedPlan): boolean {
	if (FINISHED_PLAN.has(plan.fields['status'] ?? '')) return false
	return plan.todos.some((t) => !FINISHED_TODO.has(t.status))
}

function readPlans(dir: string): string[] {
	if (!existsSync(dir)) return []
	return readdirSync(dir)
		.filter((f) => f.endsWith('.plan.md'))
		.sort()
}

function readFolder(dir: string): string[] {
	if (!existsSync(dir)) return []
	// Files only: a host folder of the store may end in `.md`.
	return readdirSync(dir, { withFileTypes: true })
		.filter((e) => !e.isDirectory() && e.name.endsWith('.md'))
		.map((e) => e.name)
		.sort()
}

function time(value: string | undefined): number {
	const t = value ? Date.parse(value) : Number.NaN
	return Number.isNaN(t) ? Number.NEGATIVE_INFINITY : t
}

export function formatAge(ms: number): string {
	const minutes = Math.max(0, Math.floor(ms / 60_000))
	if (minutes < 60) return `${minutes}m`
	const hours = Math.floor(minutes / 60)
	if (hours < 48) return `${hours}h`
	return `${Math.floor(hours / 24)}d`
}

const psProbe: ProcessProbe = (pid) => {
	const lstart = spawnSync('ps', ['-o', 'lstart=', '-p', String(pid)], { encoding: 'utf8' })
	if (lstart.error) return 'error'
	if (lstart.status !== 0 || !lstart.stdout.trim()) return lstart.status === 1 ? 'gone' : 'error'
	const comm = spawnSync('ps', ['-o', 'comm=', '-p', String(pid)], { encoding: 'utf8' })
	if (comm.error || comm.status !== 0) return 'error'
	return { comm: basename(comm.stdout.trim()), started: lstart.stdout.trim(), startId: procStartId(pid) }
}

/**
 * The start of a process as `<boot id>:<ticks since boot>`, which, unlike the time `ps` prints, does not
 * move with the system clock. Undefined without a Linux `/proc`, or when the process cannot be read.
 */
export function procStartId(pid: number, proc = '/proc'): string | undefined {
	try {
		const boot = readFileSync(join(proc, 'sys', 'kernel', 'random', 'boot_id'), 'utf8').trim()
		const stat = readFileSync(join(proc, String(pid), 'stat'), 'utf8')
		// Field 2, the name in parentheses, may hold spaces and `)`; the start time is field 22.
		const ticks = stat.slice(stat.lastIndexOf(')') + 2).split(' ')[19]
		return boot && ticks ? `${boot}:${ticks}` : undefined
	} catch {
		return undefined
	}
}

const squash = (s: string) => s.replace(/\s+/g, ' ').trim()

/** Works out the liveness of a `resumed:` block, as `Liveness` describes. */
export function liveness(
	marker: ResumedMarker,
	opts: { committed: boolean; now: Date; probe: ProcessProbe; sessionLookup?: SessionLookup | undefined },
): Liveness {
	const base: Liveness = { state: 'unknown', session: marker.session, at: marker.at }
	const at = time(marker.at)
	if (Number.isFinite(at)) base.age = formatAge(opts.now.getTime() - at)
	if (opts.committed) return { ...base, reason: 'the committed file carries the marker' }
	const pid = Number(marker.pid)
	if (!marker.pid || !Number.isInteger(pid) || pid <= 0 || !marker.started) {
		return { ...base, reason: 'no pid or start time' }
	}
	const name = marker.harness ? HARNESS_PROCESS[marker.harness] : undefined
	if (!name) return { ...base, reason: `unknown harness process for ${marker.harness ?? 'no harness'}` }
	const proc = opts.probe(pid)
	if (proc === 'error') return { ...base, reason: 'the process check failed' }
	if (proc === 'gone') return { ...base, state: 'dead', reason: 'the process is gone' }
	if (proc.comm !== name) return { ...base, state: 'dead', reason: `pid ${pid} is now ${proc.comm}` }
	// `name` was found, so the marker names a harness.
	const current = marker.session ? opts.sessionLookup?.(marker.harness as string, pid) : undefined
	const recorded = marker['start-id']
	// Without a start id on both sides, only the time text is left, which moves with the clock: the
	// harness's word that the pid runs the marker's session outweighs it.
	const restarted =
		recorded && proc.startId
			? recorded !== proc.startId
			: squash(proc.started) !== squash(marker.started) && (current === undefined || current !== marker.session)
	if (restarted) return { ...base, state: 'dead', reason: `pid ${pid} was restarted` }
	if (!marker.session) return { ...base, reason: 'no session id' }
	if (current === undefined) return { ...base, reason: `cannot tell which session pid ${pid} runs` }
	if (current !== marker.session) return { ...base, state: 'dead', reason: `pid ${pid} now runs session ${current}` }
	return { ...base, state: 'alive', reason: undefined }
}

function committedWithMarker(root: string, path: string): boolean {
	const rel = relative(root, path)
	const r = spawnSync('git', ['-C', root, 'show', `HEAD:${rel.split('\\').join('/')}`], { encoding: 'utf8' })
	return r.status === 0 && /^resumed:/m.test(r.stdout)
}

/**
 * Whether a `repo:` value names the repo. One with a host, `<host>/<path>`, matches only that host. A bare
 * `owner/name`, as earlier versions wrote, records none, so it matches that name on any host.
 */
export function namesRepo(value: string | undefined, repo: RepoInfo): boolean {
	if (!value) return false
	if (value.toLowerCase() === repo.remote) return true
	return value === repo.origin || value === repo.mainName || value === basename(repo.root)
}

/** One copy of a checkpoint file, in one of the folders a checkpoint can be in. */
interface CheckpointCopy {
	slug: string
	path: string
	folder: CheckpointFolder
	key?: string | undefined
	parsed: ParsedCheckpoint
}

/** Newest `updated` first; on a tie, the folder order. */
const byNewest = (a: CheckpointCopy, b: CheckpointCopy) =>
	time(b.parsed.fields['updated']) - time(a.parsed.fields['updated']) || FOLDER_RANK[a.folder] - FOLDER_RANK[b.folder]

/** The checkpoint files of one folder. */
function readCopies(folder: CheckpointFolder, dir: string, key?: string): CheckpointCopy[] {
	return readFolder(dir).map((file) => {
		const path = join(dir, file)
		return {
			slug: file.slice(0, -'.md'.length),
			path,
			folder,
			key,
			parsed: parseCheckpoint(readFileSync(path, 'utf8')),
		}
	})
}

/** The copies of a repo's checkpoints: the store's, the common git dir's, this checkout's, and those in
 *  the store's root whose `repo:` names the repo. */
function repoCopies(home: string, repo: RepoInfo): CheckpointCopy[] {
	return [
		...readCopies('store', storeFolder(home, repo.key), repo.key),
		...readCopies('common', commonFolder(repo.commonDir)),
		...readCopies('checkout', checkoutFolder(repo.root)),
		...readCopies('home', storeRoot(home)).filter((c) => namesRepo(c.parsed.fields['repo'], repo)),
	]
}

/** The copies `save` moves or `commit` copies from: the repo's, outside the checkout, newest first. */
export function savedCopies(home: string, repo: RepoInfo, slug: string): CheckpointCopy[] {
	return repoCopies(home, repo)
		.filter((c) => c.slug === slug && c.folder !== 'checkout')
		.sort(byNewest)
}

function bySlugMap(copies: CheckpointCopy[]): Map<string, CheckpointCopy[]> {
	const map = new Map<string, CheckpointCopy[]>()
	for (const copy of copies) map.set(copy.slug, [...(map.get(copy.slug) ?? []), copy])
	return map
}

/** What a row is worked out against: the repo listed, its worktrees, and the liveness probes. */
interface RowContext {
	repo: RepoInfo | null
	tree: Array<{ path: string; branch?: string }>
	/** The root of the checkout the command runs in. */
	hereRoot: string | undefined
	/** Whether a slug still has a checkpoint, for `waitsOn`. */
	hasCheckpoint: (slug: string) => boolean
	now: Date
	probe: ProcessProbe
	sessionLookup: SessionLookup
}

/** `completed:` of a checkpoint whose `status` is `completed`; undefined for one that is not. */
function completedAt(fields: Record<string, string>): string | undefined {
	return fields['status'] === 'completed' ? fields['completed'] || 'unknown time' : undefined
}

/** One row from the copies of one slug: the newest copy (on a tie, the first in folder order), the rest as older copies. */
function toRow(group: CheckpointCopy[], context: RowContext): CheckpointRow {
	const { repo } = context
	const sorted = [...group].sort(byNewest)
	const [pick, ...older] = sorted as [CheckpointCopy, ...CheckpointCopy[]]
	const { fields, dependsOn, resumed, title, next } = pick.parsed
	const branch = fields['branch']
	let checkedOut: string | null | undefined
	// A store folder says whose the checkpoint is; elsewhere only its `repo:` does.
	const otherKey = repo !== null && pick.key !== undefined && pick.key !== repo.key
	if (repo && !otherKey && branch && branch !== 'none') {
		const holder = context.tree.find((w) => w.branch === branch)
		checkedOut = holder ? (holder.path === context.hereRoot ? 'here' : holder.path) : null
	}
	return {
		slug: pick.slug,
		title: title ?? pick.slug,
		path: pick.path,
		folder: pick.folder,
		key: pick.key,
		repo: fields['repo'],
		namesThisRepo:
			repo && pick.key !== undefined ? !otherKey : repo && fields['repo'] ? namesRepo(fields['repo'], repo) : undefined,
		branch,
		checkedOut,
		updated: fields['updated'],
		completed: completedAt(fields),
		next,
		dependsOn,
		waitsOn: dependsOn.filter((d) => context.hasCheckpoint(d)),
		liveness: resumed
			? liveness(resumed, {
					committed: repo !== null && pick.folder === 'checkout' && committedWithMarker(repo.root, pick.path),
					now: context.now,
					probe: context.probe,
					sessionLookup: context.sessionLookup,
				})
			: undefined,
		olderCopies: older.map((o) => ({ path: o.path, folder: o.folder, updated: o.parsed.fields['updated'] })),
	}
}

/** The row of a plan file (`<slug>.plan.md`), or undefined when the plan is finished, unless `anyState`.
 *  It has no branch, commit or `depends-on`: it lives in the checkout that holds it. */
function planRow(path: string, context: RowContext, anyState = false): CheckpointRow | undefined {
	const plan = parsePlan(readFileSync(path, 'utf8'))
	if (!anyState && !planUnfinished(plan)) return undefined
	const slug = basename(path).slice(0, -'.plan.md'.length)
	const { repo } = context
	return {
		kind: 'plan',
		slug,
		title: plan.fields['name'] || plan.title || slug,
		path,
		folder: 'plan',
		updated: statSync(path)
			.mtime.toISOString()
			.replace(/\.\d{3}Z$/, 'Z'),
		next: plan.next,
		dependsOn: [],
		waitsOn: [],
		liveness: plan.resumed
			? liveness(plan.resumed, {
					committed: repo !== null && committedWithMarker(repo.root, path),
					now: context.now,
					probe: context.probe,
					sessionLookup: context.sessionLookup,
				})
			: undefined,
		overview: plan.fields['overview'] || undefined,
		todo: plan.todos.find((t) => !FINISHED_TODO.has(t.status))?.content,
		todos: { done: plan.todos.filter((t) => FINISHED_TODO.has(t.status)).length, total: plan.todos.length },
		olderCopies: [],
	}
}

/**
 * The row of one checkpoint file that the listing does not hold, such as a path the user gave into
 * another repo's common git dir, worked out against the repo `cwd` is in. `waitsOn` counts the
 * listing's checkpoints.
 */
export function rowForFile(path: string, list: CheckpointList, options: ListOptions = {}): CheckpointRow {
	const cwd = resolve(options.cwd ?? process.cwd())
	const home = options.home ?? homedir()
	const full = resolve(cwd, path)
	const here = git(cwd, ['rev-parse', '--show-toplevel'])
	const context: RowContext = {
		repo: list.repo,
		tree: list.repo ? worktrees(list.repo.root) : [],
		hereRoot: here ? resolve(here) : undefined,
		hasCheckpoint: (s) => list.checkpoints.some((r) => r.slug === s && r.completed === undefined),
		now: options.now ?? new Date(),
		probe: options.probe ?? psProbe,
		sessionLookup: options.sessionLookup ?? harnessSessionLookup(home, options.env),
	}
	// A plan given by its path opens even when its todos are all done: the user chose it.
	if (full.endsWith('.plan.md')) return planRow(full, context, true) as CheckpointRow
	const parent = dirname(full)
	const root = storeRoot(home)
	let folder: CheckpointFolder = 'common'
	let key: string | undefined
	if (parent === root) folder = 'home'
	else if (full.startsWith(join(root, '/'))) {
		folder = 'store'
		key = relative(root, parent).split('\\').join('/')
	} else if (list.repo && parent === checkoutFolder(list.repo.root)) folder = 'checkout'
	const slug = basename(full).replace(/\.md$/, '')
	return toRow([{ slug, path: full, folder, key, parsed: parseCheckpoint(readFileSync(full, 'utf8')) }], context)
}

/** Lists the checkpoints as the checkpoint skill's references/list.md describes. Writes nothing. */
export function listCheckpoints(options: ListOptions = {}): CheckpointList {
	const cwd = resolve(options.cwd ?? process.cwd())
	const home = options.home ?? homedir()
	const now = options.now ?? new Date()
	const probe = options.probe ?? psProbe
	const sessionLookup = options.sessionLookup ?? harnessSessionLookup(home, options.env)

	const target = options.repoPath ? resolve(cwd, options.repoPath) : cwd
	const repo = readRepo(target)
	if (!repo && options.repoPath) throw new NotARepoError(`${target} is not in a git repo`)

	const folders: CheckpointList['folders'] = repo
		? [
				{ folder: 'store', path: storeFolder(home, repo.key) },
				{ folder: 'common', path: commonFolder(repo.commonDir) },
				{ folder: 'checkout', path: checkoutFolder(repo.root) },
				{ folder: 'home', path: storeRoot(home) },
				{ folder: 'plan', path: join(repo.root, '.cursor', 'plans') },
				{ folder: 'plan', path: join(repo.root, '.agents', 'plans') },
			]
		: [{ folder: 'home', path: storeRoot(home) }]

	// One group of slugs per repo: a slug names one checkpoint only within its repo.
	const groups = [bySlugMap(repo ? repoCopies(home, repo) : readCopies('home', storeRoot(home)))]
	if (options.all || options.others) {
		const listed = new Set([...(groups[0] as Map<string, CheckpointCopy[]>).values()].flat().map((c) => c.path))
		for (const key of storeKeys(home)) {
			if (key === repo?.key) continue
			groups.push(bySlugMap(readCopies('store', storeFolder(home, key), key)))
		}
		if (repo) {
			groups.push(bySlugMap(readCopies('home', storeRoot(home)).filter((c) => !listed.has(c.path))))
		}
	}

	const here = git(cwd, ['rev-parse', '--show-toplevel'])
	const context: Omit<RowContext, 'hasCheckpoint'> = {
		repo,
		tree: repo ? worktrees(repo.root) : [],
		hereRoot: here ? resolve(here) : undefined,
		now,
		probe,
		sessionLookup,
	}

	const rows: CheckpointRow[] = []
	for (const bySlug of groups) {
		const hasCheckpoint = (slug: string) => bySlug.has(slug)
		const group = [...bySlug.values()].map((copies) => toRow(copies, { ...context, hasCheckpoint }))
		// A completed checkpoint is nothing to wait for.
		const finished = new Set(group.filter((r) => r.completed !== undefined).map((r) => r.slug))
		for (const row of group) row.waitsOn = row.waitsOn.filter((slug) => !finished.has(slug))
		rows.push(...group)
	}
	for (const { folder, path } of folders) {
		if (folder !== 'plan') continue
		for (const file of readPlans(path)) {
			const row = planRow(join(path, file), { ...context, hasCheckpoint: () => false })
			if (row) rows.push(row)
		}
	}
	rows.sort((a, b) => time(b.updated) - time(a.updated) || a.slug.localeCompare(b.slug))
	if (options.others) {
		// Outside a repo every row is outside the folder; in one, leave out this repo's and its plan files.
		const outside = repo ? rows.filter((r) => r.kind === undefined && r.namesThisRepo !== true) : rows
		return { repo, folders, checkpoints: outside }
	}
	if (repo || options.all) return { repo, folders, checkpoints: rows }
	const nearby = { under: cwd, repos: nearbyRepos(cwd, home, options.scanDepth ?? 3) }
	return { repo, folders, checkpoints: rows, nearby }
}

/** The most folders `nearbyRepos` reads, so a listing from a large folder such as `~` stays quick. */
const SCAN_LIMIT = 5000

/** The repos below `dir`, at most `depth` levels down, that have checkpoints in the store or their
 *  common git dir, or with `withNone` every one of them. It skips hidden folders and `node_modules`, does not descend into a repo, and lists each common dir
 *  once, so the worktrees of one repo show as the first checkout found. */
export function nearbyRepos(dir: string, home: string, depth: number, withNone = false): NearbyRepo[] {
	const found: NearbyRepo[] = []
	const seen = new Set<string>()
	let budget = SCAN_LIMIT
	const visit = (folder: string, level: number) => {
		if (level > depth || budget-- <= 0) return
		let entries: Dirent[]
		try {
			entries = readdirSync(folder, { withFileTypes: true })
		} catch {
			return
		}
		if (level > 0 && entries.some((e) => e.name === '.git')) {
			const common = git(folder, ['rev-parse', '--path-format=absolute', '--git-common-dir'])
			if (!common) return
			const commonDir = resolve(common)
			if (seen.has(commonDir)) return
			seen.add(commonDir)
			const repo = readRepo(folder)
			if (!repo) return
			const copies = [
				...readCopies('store', storeFolder(home, repo.key), repo.key),
				...readCopies('common', commonFolder(commonDir)),
			]
			const checkpoints = [...bySlugMap(copies).values()].map((group) => {
				const [{ slug, path, parsed }] = group.sort(byNewest) as [CheckpointCopy]
				const { fields, title, next } = parsed
				const { branch, updated } = fields
				return { slug, title: title ?? slug, path, branch, updated, next, completed: completedAt(fields) }
			})
			checkpoints.sort((a, b) => time(b.updated) - time(a.updated) || a.slug.localeCompare(b.slug))
			if (withNone || checkpoints.length > 0) found.push({ root: folder, commonDir, checkpoints })
			return
		}
		for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
			if (e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules')
				visit(join(folder, e.name), level + 1)
		}
	}
	visit(dir, 0)
	return found
}

const FOLDER_LABEL: Record<CheckpointFolder, string> = {
	store: 'home store',
	common: 'common git dir',
	checkout: 'this checkout',
	home: 'home folder',
	plan: 'plan folder',
}

function livenessNote(l: Liveness): string {
	const ago = l.age ? `${l.age} ago` : l.at ? `at ${l.at}` : 'at an unknown time'
	if (l.state === 'alive') return `open in session \`${l.session ?? 'unknown'}\``
	if (l.state === 'dead') return `resumed ${ago}; that session has ended (${l.reason})`
	return `resumed ${ago}, not paused since: it may be open in another session, or that session ended (${l.reason})`
}

/** The listing as text, one block per checkpoint, newest first. */
export function formatList(list: CheckpointList): string {
	const out: string[] = []
	if (list.checkpoints.length === 0) out.push(`No checkpoints in ${list.folders.map((f) => f.path).join(', ')}.`)
	for (const row of list.checkpoints) {
		out.push(`${row.title} (${row.slug})${row.kind === 'plan' ? ', a plan' : ''}`)
		// Say whose it is when the listing mixes repos: outside a repo, or another repo's in an `--all` listing.
		const other = list.repo === null || (row.kind !== 'plan' && row.namesThisRepo === false)
		if (other) out.push(`  repo: ${row.key ?? row.repo ?? 'none'}`)
		if (row.branch !== undefined) {
			const where =
				row.checkedOut === undefined
					? ''
					: row.checkedOut === null
						? ', not checked out'
						: row.checkedOut === 'here'
							? ', here'
							: `, at ${row.checkedOut}`
			out.push(`  branch: ${row.branch}${where}`)
		}
		if (row.updated) out.push(`  updated: ${row.updated}`)
		if (row.completed) out.push(`  completed: ${row.completed}`)
		if (row.todos) out.push(`  todos: ${row.todos.done} of ${row.todos.total} done`)
		if (row.todo) out.push(`  next todo: ${row.todo}`)
		if (row.next) out.push(`  next: ${row.next}`)
		for (const slug of row.waitsOn) out.push(`  waits on ${slug}`)
		if (row.liveness) out.push(`  ${livenessNote(row.liveness)}`)
		if (row.folder === 'checkout') out.push('  in this checkout')
		if (row.folder === 'home' || row.folder === 'plan' || (row.folder === 'store' && other))
			out.push(`  in ${row.path}`)
		for (const o of row.olderCopies) out.push(`  older copy in the ${FOLDER_LABEL[o.folder]}: ${o.path}`)
	}
	if (list.nearby) out.push(...formatNearby(list.nearby))
	return `${out.join('\n')}\n`
}

/** Outside a repo: why the repos' checkpoints are not listed, and those found under the folder. */
function formatNearby(nearby: NonNullable<CheckpointList['nearby']>): string[] {
	const out = [
		'',
		'This folder is not in a git repo, so this lists only the checkpoints that belong to no repo.',
		"For a repo's, start the session in it or pass its path; `list --all` lists every repo's.",
	]
	if (nearby.repos.length === 0) {
		out.push(`No repo under ${nearby.under} has checkpoints.`)
		return out
	}
	out.push(`Repos under ${nearby.under} with checkpoints:`)
	for (const repo of nearby.repos) {
		out.push(repo.root)
		for (const c of repo.checkpoints) {
			out.push(`  ${c.title} (${c.slug})`)
			if (c.branch !== undefined) out.push(`    branch: ${c.branch}`)
			if (c.updated) out.push(`    updated: ${c.updated}`)
			if (c.completed) out.push(`    completed: ${c.completed}`)
			if (c.next) out.push(`    next: ${c.next}`)
		}
	}
	return out
}
