/*
 * The checkpoint skill's file work: list the checkpoints, resume one, write one, delete one, and
 * commit copies, and list what a session started.
 *
 *   node scripts/repobuddy.mjs checkpoint bare [--fresh] [--unsaved] [--mine <slug>]...
 *   node scripts/repobuddy.mjs checkpoint list [<repo path>] [--all] [--others] [--json]
 *   node scripts/repobuddy.mjs checkpoint resume [<slug|path>] --harness <name> --session <id> [--pid <pid>] [--repo-at <path>|none] [--confirmed] [--json]
 *   node scripts/repobuddy.mjs checkpoint consolidate <slug>
 *   node scripts/repobuddy.mjs checkpoint handoff <slug> <repo root> --harness <name>
 *   node scripts/repobuddy.mjs checkpoint write <slug> [<repo path>] [--home] [--resumed-at <at> [--keep-resumed]] [--keep-branch] [--continues <slug>]... [--force] < checkpoint.md
 *   node scripts/repobuddy.mjs checkpoint delete <slug> [<repo path>] [--unstaged]
 *   node scripts/repobuddy.mjs checkpoint show <slug|path> [<repo path>]
 *   node scripts/repobuddy.mjs checkpoint complete <slug> [<repo path>] [--resumed-at <at>] [--force] [--ask-delete]
 *   node scripts/repobuddy.mjs checkpoint prune [<repo path>] [--dry-run] [--yes] [--only <slug>]... [--json]
 *   node scripts/repobuddy.mjs checkpoint mark-resumed <path> --harness <name> --session <id> [--pid <pid>]
 *   node scripts/repobuddy.mjs checkpoint started [--session <id>]
 *   node scripts/repobuddy.mjs checkpoint commit [<slug>...] [--drop <slug>...] [--allow <word>...] [--message <msg>]
 *
 * Checkpoints live under `~/.agents/repobuddy/checkpoints/` (checkpoint/store.ts): a repo's in
 * `<host>/<path>/` of its `origin` remote, or `local/<folder>-<hash>/` without one; those of no repo in
 * the root.
 *
 * `bare` answers the skill named with nothing else asked. The flags are the agent's judgment of its session:
 * `--fresh` (no earlier request and no tool use), `--unsaved` (work to save), `--mine <slug>` for each
 * checkpoint it resumed or wrote. It prints `do:` (`resume`, `save`, `reply` with the lines to hand back, or
 * `wrap-up`) and writes nothing.
 *
 * `list --others` lists only the checkpoints outside the current repo: every other repo's, and those of none.
 *
 * `consolidate` adds an unfinished checkpoint's settled decisions and dead ends to the unfinished plan file of
 * the same name, gives the plan the checkpoint's `## NEXT` when that was saved later, and asks whether to
 * delete the checkpoint.
 *
 * `handoff` prints the lines that resume a checkpoint from another repository's root, for the harness.
 *
 * `list` writes nothing. Inside a git repo, or given a path in one, it reads the repo's store folder,
 * the common git dir's `repobuddy/checkpoints/` (where earlier versions wrote), the checkout's
 * `.agents/repobuddy/checkpoints/`, and the checkpoints in the store's root whose `repo:` names the repo
 * (its origin `owner/name`, its main checkout's folder name, or this checkout's folder name). Outside a
 * repo it reads only the store's root. `--all` adds every other repo's store folder and the rest of the
 * root. A slug in more than one folder of a repo is listed once, from the copy with the newest `updated`
 * (the store's on a tie); the others are named as older copies.
 * Each row has the title, slug, `branch` and where it is checked out (`here`, another worktree's path,
 * or not checked out), `updated`, the `## NEXT` line, `waits on <slug>` for each `depends-on` that
 * still has a checkpoint, and for a `resumed:` block its liveness: alive, dead, or unknown, worked out
 * from the recorded pid, start time and harness with `ps`, and from the harness's current-session
 * lookup (Claude Code's `~/.claude/sessions/<pid>.json`): alive only when that process runs the
 * recorded session now. A marker in the committed file reads as unknown. The marker only annotates a row; it never hides one.
 * In a repo it also lists the checkout's unfinished plan files, `.cursor/plans/<slug>.plan.md` and
 * `.agents/plans/<slug>.plan.md`: a plan with a front matter todo that is neither `completed` nor
 * `cancelled`, and no plan `status` that ends it. A plan row has `kind: plan`, the plan's `name` as its
 * title, its todo count, its first unfinished todo and its `## NEXT` line. `mark-resumed` also marks a plan file.
 *
 * `resume` picks the checkpoint the name means, or with none the only unfinished one, checks it, and prints one
 * verdict: `continue`; a stop (`not-found`, `pick`, `shared-name`, `only-completed`, `repo-unknown`,
 * `other-repo`, `checked-out-elsewhere` with the line
 * `Branch <branch> is checked out at <path>.`, `not-checked-out` with the line
 * `Branch <branch> is not checked out in any worktree of this repo.`); or a finding the user has to
 * agree to go past (`in-use`, `completed`, `depends-on`, `commits-since` with its `git log` range,
 * `missing-not-in-git`), which `--confirmed` accepts. The lines after the findings are what to carry out or
 * hand back, `ask:` is the question for the user, and `no one to ask:` what to do without an answer. It writes the `resumed:` marker, as
 * `mark-resumed` does, only on `continue`.
 *
 * `write` reads the whole checkpoint file from stdin and writes it to `<slug>.md` in the store folder of
 * the repo (the current one, or the one the path is in), or in the store's root with `--home` or outside a
 * repo. It removes the copies of the slug in the common git dir and the store's root that name the repo,
 * so a checkpoint from an earlier version moves. It sets `repo`, `branch`, `commit`, `created` and `updated` itself, removes a `resumed:` block, and
 * refuses (exit 1) when the file it replaces was resumed by another session than the one whose
 * `--resumed-at` is given, unless `--force`. `--keep-resumed`, with `--resumed-at`, keeps that
 * session's `resumed:` block instead, for a rewrite while the session keeps working. `--keep-branch` keeps
 * the `branch` and `commit` of the file it replaces, for a session that did not work on that branch. Each
 * `--continues <slug>` names a checkpoint this one carries on from: its `## Settled decisions` and
 * `## Dead ends` entries that the text lacks are merged in. It prints the path written.
 *
 * `delete` removes every copy of a checkpoint: the store folder's, the common git dir's, the checkout's
 * (`git rm` when it is committed, plain `rm` with `--unstaged`), and the store root's when its `repo:`
 * names the repo.
 * It prints each path removed.
 *
 * `show` prints `path: <path>`, a blank line, and the whole checkpoint, found by slug as `list` finds it,
 * or read from a path that holds a checkpoint or a plan file. It exits 2 when there is none. It writes
 * nothing.
 *
 * `complete` marks a checkpoint completed: it writes `status: completed` and `completed:` (now, UTC)
 * into the front matter, removes a `resumed:` block, and keeps the file. It refuses (exit 1) as `write`
 * does when another session resumed it. A later `write` or resume of that slug removes the two fields.
 *
 * `prune` lists the completed checkpoints, and those never marked whose branch is merged. It deletes
 * nothing without `--yes`, and nothing with `--dry-run`. With `--yes` it deletes every copy of each
 * completed one (of those named by `--only`, and exits 2 deleting nothing when one is not completed),
 * leaving a committed copy's deletion unstaged. A merged branch is found with git, and on a GitHub
 * remote with `gh` for a squash merge git cannot see; it never deletes on that alone.
 *
 * `mark-resumed` writes the `resumed:` block (`at` now in UTC, `harness`, `session`, and with `--pid`
 * the pid and its start time from `ps`) into a checkpoint's front matter, replacing an older one, and
 * prints the `at`.
 *
 * `commit` copies each named checkpoint from the home store to `.agents/repobuddy/checkpoints/`
 * in the checkout, checks the copies for absolute paths, the home folder, the user name and the host
 * name (`--allow` passes a word that is a hit by coincidence), force-adds them, `git rm`s each
 * `--drop` copy, and commits only those paths with the `--message` given, written in the repo's
 * commit convention, or by default as `docs: checkpoint <slugs>` (or `docs: drop checkpoint <slugs>`
 * with drops alone). It prints the commit and its message. On a hit it
 * prints each line to stderr, commits nothing, and exits 1.
 *
 * `started` lists what a session started, read from Claude Code's transcript on disk (`--session`, by
 * default `$CLAUDE_CODE_SESSION_ID`), one `<kind>: <command>` line each. A `partial:` line says why the list
 * may miss something, such as no transcript. It writes nothing and exits 0.
 *
 * stdout: the listing or the verdict (JSON with --json), the path written or removed, or the `at`. stderr: errors.
 * Exit 0 on success (also with no checkpoints, and for every `resume` verdict), 1 when the repo path
 * is not in a git repo, a commit would leak a path or name, or `write` would overwrite another
 * session's resume, 2 on bad usage, a checkpoint the format does not allow, or no copy to delete.
 */

import { bareAnswer, formatBare } from '../checkpoint/bare.js'
import { commitCheckpoints, RedactionError } from '../checkpoint/commit.js'
import { completeCheckpoint } from '../checkpoint/complete.js'
import { consolidateCheckpoint, formatConsolidated } from '../checkpoint/consolidate.js'
import { deleteCheckpoint } from '../checkpoint/delete.js'
import { handoffLines } from '../checkpoint/handoff.js'
import { formatList, listCheckpoints, NotARepoError } from '../checkpoint/list.js'
import { deleteQuestion } from '../checkpoint/pick.js'
import { formatPrune, pruneCheckpoints } from '../checkpoint/prune.js'
import { formatResume, resumeCheckpoint } from '../checkpoint/resume.js'
import { showCheckpoint } from '../checkpoint/show.js'
import { formatStarted, startedBySession } from '../checkpoint/started.js'
import { InvalidCheckpointError, markResumed, ResumedElsewhereError, writeCheckpoint } from '../checkpoint/write.js'
import { readStdin } from './read-stdin.js'

const USAGE = [
	'usage: repobuddy.mjs checkpoint list [<repo path>] [--all] [--others] [--json]',
	'       repobuddy.mjs checkpoint bare [--fresh] [--unsaved] [--mine <slug>]...',
	'       repobuddy.mjs checkpoint resume [<slug|path>] --harness <name> --session <id> [--pid <pid>] [--repo-at <path>|none] [--confirmed] [--json]',
	'       repobuddy.mjs checkpoint consolidate <slug>',
	'       repobuddy.mjs checkpoint handoff <slug> <repo root> --harness <name>',
	'       repobuddy.mjs checkpoint write <slug> [<repo path>] [--home] [--resumed-at <at> [--keep-resumed]] [--keep-branch] [--continues <slug>]... [--force] < checkpoint.md',
	'       repobuddy.mjs checkpoint delete <slug> [<repo path>] [--unstaged]',
	'       repobuddy.mjs checkpoint show <slug|path> [<repo path>]',
	'       repobuddy.mjs checkpoint complete <slug> [<repo path>] [--resumed-at <at>] [--force] [--ask-delete]',
	'       repobuddy.mjs checkpoint prune [<repo path>] [--dry-run] [--yes] [--only <slug>]... [--json]',
	'       repobuddy.mjs checkpoint mark-resumed <path> --harness <name> --session <id> [--pid <pid>]',
	'       repobuddy.mjs checkpoint started [--session <id>]',
	'       repobuddy.mjs checkpoint commit [<slug>...] [--drop <slug>...] [--allow <word>...] [--message <msg>]',
].join('\n')

function usage(message: string): never {
	process.stderr.write(`${message}\n${USAGE}\n`)
	process.exit(2)
}

function bare(rest: string[]): void {
	const flags = new Set<string>()
	const mine: string[] = []
	for (let i = 0; i < rest.length; i++) {
		const a = rest[i] as string
		if (a === '--fresh' || a === '--unsaved') flags.add(a)
		else if (a === '--mine') {
			const slug = rest[++i]
			if (slug === undefined) usage(`missing value for ${a}`)
			mine.push(slug)
		} else usage(`unknown argument "${a}"`)
	}
	const answer = bareAnswer({
		fresh: flags.has('--fresh'),
		unsaved: flags.has('--unsaved'),
		mine,
	})
	process.stdout.write(formatBare(answer))
}

function list(rest: string[]): void {
	let json = false
	let others = false
	let all = false
	let repoPath: string | undefined
	for (const a of rest) {
		if (a === '--json') json = true
		else if (a === '--all') all = true
		else if (a === '--others') others = true
		else if (a.startsWith('-')) usage(`unknown argument "${a}"`)
		else if (repoPath === undefined) repoPath = a
		else usage(`unexpected argument "${a}"`)
	}
	const result = listCheckpoints({
		...(repoPath === undefined ? {} : { repoPath }),
		...(all ? { all } : {}),
		...(others ? { others } : {}),
	})
	process.stdout.write(json ? `${JSON.stringify(result, null, 2)}\n` : formatList(result))
}

function write(rest: string[], readInput: () => string): void {
	let toHome = false
	let force = false
	let keepResumed = false
	let keepBranch = false
	let resumedAt: string | undefined
	const positional: string[] = []
	const continues: string[] = []
	for (let i = 0; i < rest.length; i++) {
		const a = rest[i] as string
		if (a === '--home') toHome = true
		else if (a === '--force') force = true
		else if (a === '--keep-resumed') keepResumed = true
		else if (a === '--keep-branch') keepBranch = true
		else if (a === '--resumed-at') {
			resumedAt = rest[++i]
			if (resumedAt === undefined) usage(`missing value for ${a}`)
		} else if (a === '--continues') {
			const old = rest[++i]
			if (old === undefined) usage(`missing value for ${a}`)
			continues.push(old)
		} else if (a.startsWith('-')) usage(`unknown argument "${a}"`)
		else positional.push(a)
	}
	const [slug, repoPath, extra] = positional
	if (slug === undefined) usage('missing slug')
	if (extra !== undefined) usage(`unexpected argument "${extra}"`)
	if (toHome && repoPath !== undefined) usage('give a repo path or --home, not both')
	if (keepResumed && resumedAt === undefined) usage('--keep-resumed needs --resumed-at')
	const path = writeCheckpoint({
		slug,
		content: readInput(),
		repoPath,
		toHome,
		resumedAt,
		force,
		...(keepResumed ? { keepResumed } : {}),
		...(keepBranch ? { keepBranch } : {}),
		...(continues.length > 0 ? { continues } : {}),
	})
	process.stdout.write(`${path}\n`)
}

/** The positional argument, the valued flags in `valued` and `--harness`, and the switches in `switches`. */
function sessionArgs(rest: string[], valued: string[], switches: string[] = []) {
	const flags: Record<string, string> = {}
	const on = new Set<string>()
	const positional: string[] = []
	for (let i = 0; i < rest.length; i++) {
		const a = rest[i] as string
		if (a === '--harness' || valued.includes(a)) {
			const value = rest[++i]
			if (value === undefined) usage(`missing value for ${a}`)
			flags[a.slice(2)] = value
		} else if (switches.includes(a)) on.add(a)
		else if (a.startsWith('-')) usage(`unknown argument "${a}"`)
		else positional.push(a)
	}
	const { harness, session } = flags
	if (!harness) usage('--harness is required')
	let pid: number | undefined
	if (flags['pid'] !== undefined) {
		pid = Number(flags['pid'])
		if (!Number.isInteger(pid) || pid <= 0) usage(`--pid must be a process id, not "${flags['pid']}"`)
	}
	return { positional, harness, session, pid, on, repoAt: flags['repo-at'] }
}

function mark(rest: string[]): void {
	const { positional, harness, session, pid } = sessionArgs(rest, ['--session', '--pid'])
	const [path, extra] = positional
	if (path === undefined) usage('missing checkpoint path')
	if (extra !== undefined) usage(`unexpected argument "${extra}"`)
	if (!session) usage('--session is required')
	const { at } = markResumed({ path, harness, session, pid })
	process.stdout.write(`${at}\n`)
}

function resume(rest: string[]): void {
	const { positional, harness, session, pid, on, repoAt } = sessionArgs(
		rest,
		['--session', '--pid', '--repo-at'],
		['--confirmed', '--json'],
	)
	const [target, extra] = positional
	if (extra !== undefined) usage(`unexpected argument "${extra}"`)
	if (!session) usage('--session is required')
	const result = resumeCheckpoint({ target, harness, session, pid, repoAt, confirmed: on.has('--confirmed') })
	if (on.has('--json')) {
		const { row: _row, ...rest } = result
		process.stdout.write(`${JSON.stringify(rest, null, 2)}\n`)
	} else process.stdout.write(formatResume(result))
}

function consolidate(rest: string[]): void {
	const [slug, extra] = rest
	if (slug === undefined || slug.startsWith('-')) usage('missing slug')
	if (extra !== undefined) usage(`unexpected argument "${extra}"`)
	process.stdout.write(formatConsolidated(slug, consolidateCheckpoint({ slug })))
}

function handoff(rest: string[]): void {
	const { positional, harness } = sessionArgs(rest, [])
	const [slug, root, extra] = positional
	if (slug === undefined || root === undefined) usage('missing checkpoint slug or repo root')
	if (extra !== undefined) usage(`unexpected argument "${extra}"`)
	process.stdout.write(`${handoffLines(harness, root, slug).join('\n')}\n`)
}

function remove(rest: string[]): void {
	let unstaged = false
	const positional: string[] = []
	for (const a of rest) {
		if (a === '--unstaged') unstaged = true
		else if (a.startsWith('-')) usage(`unknown argument "${a}"`)
		else positional.push(a)
	}
	const [slug, repoPath, extra] = positional
	if (slug === undefined) usage('missing slug')
	if (extra !== undefined) usage(`unexpected argument "${extra}"`)
	for (const copy of deleteCheckpoint({ slug, repoPath, unstaged })) {
		process.stdout.write(`${copy.how === 'git rm' ? 'git rm' : 'removed'} ${copy.path}\n`)
	}
}

function show(rest: string[]): void {
	const [target, repoPath, extra] = rest
	const flag = rest.find((a) => a.startsWith('-'))
	if (flag !== undefined) usage(`unknown argument "${flag}"`)
	if (target === undefined) usage('missing checkpoint slug or path')
	if (extra !== undefined) usage(`unexpected argument "${extra}"`)
	const { path, content, also = [] } = showCheckpoint({ target, repoPath })
	const shown = [{ path, content }, ...also].map((c) => `path: ${c.path}\n\n${c.content}`)
	process.stdout.write(shown.join('\n'))
}

function complete(rest: string[]): void {
	let force = false
	let askDelete = false
	let resumedAt: string | undefined
	const positional: string[] = []
	for (let i = 0; i < rest.length; i++) {
		const a = rest[i] as string
		if (a === '--force') force = true
		else if (a === '--ask-delete') askDelete = true
		else if (a === '--resumed-at') {
			resumedAt = rest[++i]
			if (resumedAt === undefined) usage(`missing value for ${a}`)
		} else if (a.startsWith('-')) usage(`unknown argument "${a}"`)
		else positional.push(a)
	}
	const [slug, repoPath, extra] = positional
	if (slug === undefined) usage('missing slug')
	if (extra !== undefined) usage(`unexpected argument "${extra}"`)
	const done = completeCheckpoint({ slug, repoPath, resumedAt, force })
	process.stdout.write(`completed ${done.path}\n`)
	if (askDelete) {
		const { ask, otherwise, steps } = deleteQuestion([slug])
		process.stdout.write(`ask: ${ask}\nno one to ask: ${otherwise}\n${steps.join('\n')}\n`)
	}
}

function prune(rest: string[]): void {
	let yes = false
	let dryRun = false
	let json = false
	let repoPath: string | undefined
	const only: string[] = []
	for (let i = 0; i < rest.length; i++) {
		const a = rest[i] as string
		if (a === '--yes') yes = true
		else if (a === '--dry-run') dryRun = true
		else if (a === '--json') json = true
		else if (a === '--only') {
			const slug = rest[++i]
			if (slug === undefined) usage(`missing value for ${a}`)
			only.push(slug)
		} else if (a.startsWith('-')) usage(`unknown argument "${a}"`)
		else if (repoPath === undefined) repoPath = a
		else usage(`unexpected argument "${a}"`)
	}
	const result = pruneCheckpoints({ repoPath, yes, dryRun, ...(only.length > 0 ? { only } : {}) })
	process.stdout.write(json ? `${JSON.stringify(result, null, 2)}\n` : formatPrune(result))
}

function started(rest: string[]): void {
	const [flag, session, extra] = rest
	if (flag !== undefined && flag !== '--session') usage(`unknown argument "${flag}"`)
	if (flag !== undefined && session === undefined) usage('missing value for --session')
	if (extra !== undefined) usage(`unexpected argument "${extra}"`)
	process.stdout.write(formatStarted(startedBySession(session === undefined ? {} : { session })))
}

function commit(rest: string[]): void {
	const slugs: string[] = []
	const drops: string[] = []
	const allow: string[] = []
	let message: string | undefined
	for (let i = 0; i < rest.length; i++) {
		const a = rest[i] as string
		if (a === '--message' || a === '-m') {
			message = rest[++i]
			if (message === undefined) usage(`missing value for ${a}`)
		} else if (a === '--drop' || a === '--allow') {
			const value = rest[++i]
			if (value === undefined) usage(`missing value for ${a}`)
			;(a === '--drop' ? drops : allow).push(value)
		} else if (a.startsWith('-')) usage(`unknown argument "${a}"`)
		else slugs.push(a)
	}
	if (slugs.length === 0 && drops.length === 0) usage('name a checkpoint to commit or drop')
	const result = commitCheckpoints({
		slugs,
		drops,
		allow,
		cwd: process.cwd(),
		...(message === undefined ? {} : { message }),
	})
	process.stdout.write(`${result.commit} ${result.message}\n`)
}

export async function main(
	argv: string[] = process.argv.slice(2),
	/* istanbul ignore next -- reads the real stdin; tests inject the checkpoint text instead */
	readInput: () => string = readStdin,
): Promise<void> {
	const [command, ...rest] = argv
	try {
		if (command === 'bare') bare(rest)
		else if (command === 'list') list(rest)
		else if (command === 'consolidate') consolidate(rest)
		else if (command === 'handoff') handoff(rest)
		else if (command === 'resume') resume(rest)
		else if (command === 'write') write(rest, readInput)
		else if (command === 'delete') remove(rest)
		else if (command === 'complete') complete(rest)
		else if (command === 'show') show(rest)
		else if (command === 'prune') prune(rest)
		else if (command === 'mark-resumed') mark(rest)
		else if (command === 'commit') commit(rest)
		else if (command === 'started') started(rest)
		else usage(command === undefined ? 'missing command' : `unknown command "${command}"`)
	} catch (error) {
		if (error instanceof NotARepoError) {
			process.stderr.write(`repobuddy.mjs checkpoint ${command}: ${error.message}\n`)
			process.exit(1)
		}
		if (error instanceof RedactionError || error instanceof ResumedElsewhereError) {
			process.stderr.write(`repobuddy.mjs checkpoint ${command}: ${error.message}\n`)
			process.exit(1)
		}
		if (error instanceof InvalidCheckpointError) {
			process.stderr.write(`repobuddy.mjs checkpoint ${command}: ${error.message}\n`)
			process.exit(2)
		}
		throw error
	}
}
