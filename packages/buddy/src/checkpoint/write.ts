import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import {
	listCheckpoints,
	NotARepoError,
	parseCheckpoint,
	procStartId,
	type RepoInfo,
	readRepo,
	savedCopies,
} from './list.js'
import { storeFolder, storeRoot } from './store.js'

/** Raised for a slug or checkpoint text the skill's format does not allow. */
export class InvalidCheckpointError extends Error {}

/** Raised when another session resumed the checkpoint since this one did, so a write would overwrite its work. */
export class ResumedElsewhereError extends Error {}

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/

export interface WriteOptions {
	slug: string
	/** The whole checkpoint file: front matter, then the body. */
	content: string
	/** A path in the repo to write to. Without it, the repo `cwd` is in. */
	repoPath?: string | undefined
	/** Write to the store's root, `~/.agents/repobuddy/checkpoints/`, under no repo. */
	toHome?: boolean | undefined
	/** Default `process.cwd()`. */
	cwd?: string | undefined
	/** Default `os.homedir()`. */
	home?: string | undefined
	/** Default `new Date()`; stamps `updated`, and `created` on a new checkpoint. */
	now?: Date | undefined
	/** The `resumed.at` this session wrote when it resumed the checkpoint, if it did. */
	resumedAt?: string | undefined
	/** Overwrite even when another session resumed the checkpoint since. */
	force?: boolean | undefined
	/**
	 * Keep the earlier file's `resumed:` block, for a session that rewrites the checkpoint it resumed while it
	 * keeps working. Needs `resumedAt`, the `at` of that block.
	 */
	keepResumed?: boolean | undefined
	/** Keep the earlier file's `branch` and `commit`, for a session that did no work on that branch. */
	keepBranch?: boolean | undefined
	/** Slugs of the checkpoints this one continues: their settled decisions and dead ends are merged into it. */
	continues?: string[] | undefined
}

/** Where `writeCheckpoint` puts a checkpoint: the repo's folder in the home store, or the store's root
 *  outside a repo. */
export function checkpointFolder(options: Omit<WriteOptions, 'slug' | 'content'> = {}): string {
	const home = options.home ?? homedir()
	const repo = homeRepo(options)
	if (repo) return storeFolder(home, repo.key)
	if (!options.toHome && options.repoPath !== undefined) {
		throw new NotARepoError(`${options.repoPath} is not in a git repository`)
	}
	return storeRoot(home)
}

/** The `resumed:` block of a checkpoint's front matter, its indented lines included; empty when it has none. */
function resumedBlock(text: string): string[] {
	const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/)
	const end = lines.findIndex((l, i) => i > 0 && l.trim() === '---')
	const start = lines.findIndex((l, i) => i > 0 && i < end && /^resumed:/.test(l))
	if (start < 0) return []
	let last = start
	while (last + 1 < end && /^\s+\S/.test(lines[last + 1] as string)) last++
	return lines.slice(start, last + 1)
}

/** Checks the text has the front matter and the `## NEXT` and `## Not in git` sections every checkpoint needs. */
function validateFrontMatter(content: string): string[] {
	const lines = content.replace(/^﻿/, '').split(/\r?\n/)
	if (lines[0]?.trim() !== '---' || !lines.some((l, i) => i > 0 && l.trim() === '---')) {
		throw new InvalidCheckpointError('the checkpoint does not start with a `---` front matter block')
	}
	return lines
}

export function validateCheckpoint(content: string): void {
	const lines = validateFrontMatter(content)
	for (const heading of ['NEXT', 'Not in git']) {
		if (!lines.some((l) => new RegExp(`^##\\s+${heading}\\b`).test(l))) {
			throw new InvalidCheckpointError(`the checkpoint has no \`## ${heading}\` section`)
		}
	}
}

/** The repo whose state a checkpoint records: the one the repo path is in, or `cwd`'s; null with `toHome`. */
function homeRepo(options: Omit<WriteOptions, 'slug' | 'content'>): RepoInfo | null {
	if (options.toHome) return null
	const cwd = resolve(options.cwd ?? process.cwd())
	return readRepo(options.repoPath === undefined ? cwd : resolve(cwd, options.repoPath))
}

function gitOut(root: string, args: string[]): string {
	const r = spawnSync('git', ['-C', root, ...args], { encoding: 'utf8' })
	return r.status === 0 ? r.stdout.trim() : ''
}

/**
 * Sets the front matter fields the CLI can derive, replacing what the text gives: from the home repo's
 * checkout, `repo` (`<host>/<path>` of an origin on a server, else its `owner/name`, else its main checkout's folder name), `branch` and `commit`;
 * `updated` now, and `created` from the earlier file, else the text, else now. It removes a `resumed:`
 * block, since a paused file is not resumed, `status` and `completed`, since a rewrite reopens it, and puts back `keep` instead: the earlier file's block. Without a repo, it keeps the text's `repo`, `branch` and
 * `commit`, and sets `branch` and `commit` to `none` when the text has none.
 */
function stampCheckpoint(
	content: string,
	repo: RepoInfo | null,
	now: Date,
	previous: string | undefined,
	keep: string[],
	keepBranch: boolean | undefined,
): string {
	const lines = content.replace(/^\uFEFF/, '').split(/\r?\n/)
	const end = lines.findIndex((l, i) => i > 0 && l.trim() === '---')
	const given = parseCheckpoint(content).fields
	const stamp = now.toISOString().replace(/\.\d{3}Z$/, 'Z')
	const derived: Record<string, string> = repo
		? {
				repo: repo.remote ?? repo.origin ?? repo.mainName,
				branch: gitOut(repo.root, ['branch', '--show-current']) || 'none',
				commit: gitOut(repo.root, ['rev-parse', '--short', 'HEAD']) || 'none',
			}
		: { branch: given['branch'] || 'none', commit: given['commit'] || 'none' }
	if (keepBranch && previous) {
		const { branch, commit } = parseCheckpoint(previous).fields
		if (branch) Object.assign(derived, { branch, commit: commit || 'none' })
	}
	derived['created'] = (previous && parseCheckpoint(previous).fields['created']) || given['created'] || stamp
	derived['updated'] = stamp
	const front: string[] = []
	for (let i = 1; i < end; i++) {
		const line = lines[i] as string
		const key = /^([\w-]+):/.exec(line)?.[1]
		// A rewritten checkpoint has live work again, so it loses `status` and `completed`.
		if (key === 'resumed' || key === 'status' || key === 'completed' || (key !== undefined && key in derived)) {
			while (i + 1 < end && /^\s+\S/.test(lines[i + 1] as string)) i++
			continue
		}
		front.push(line)
	}
	for (const key of ['repo', 'branch', 'commit', 'created', 'updated']) {
		if (derived[key] !== undefined) front.push(`${key}: ${derived[key]}`)
	}
	front.push(...keep)
	const text = ['---', ...front, ...lines.slice(end)].join('\n')
	return text.endsWith('\n') ? text : `${text}\n`
}

/**
 * Writes a checkpoint as the skill's references/save.md describes, with the fields `stampCheckpoint`
 * derives, and returns its path. When the file it replaces has a `resumed:` block whose `at` is not
 * `resumedAt`, another session resumed it since: it throws `ResumedElsewhereError` unless `force`.
 * The file it replaces is the newest copy of the slug: the store's, or one in an old place (the common
 * git dir, the store's root), which the write then removes, so the checkpoint moves to the repo's folder.
 * With `keepResumed`, the file keeps the `resumed:` block whose `at` is `resumedAt`. With `keepBranch`, it
 * keeps the `branch` and `commit` of the file it replaces.
 */
export function writeCheckpoint(options: WriteOptions): string {
	if (options.keepResumed && options.resumedAt === undefined) {
		throw new InvalidCheckpointError('keeping the `resumed:` block needs the `at` this session resumed it at')
	}
	if (!SLUG.test(options.slug)) {
		throw new InvalidCheckpointError(`"${options.slug}" is not a kebab-case slug such as flaky-login-test`)
	}
	validateCheckpoint(options.content)
	const folder = checkpointFolder(options)
	const path = join(folder, `${options.slug}.md`)
	const repo = homeRepo(options)
	const copies = repo ? savedCopies(options.home ?? homedir(), repo, options.slug).map((c) => c.path) : []
	const replaced = copies[0] ?? (existsSync(path) ? path : undefined)
	const previous = replaced === undefined ? undefined : readFileSync(replaced, 'utf8')
	const resumed = previous === undefined ? undefined : parseCheckpoint(previous).resumed
	if (resumed && resumed.at !== options.resumedAt && !options.force) {
		throw new ResumedElsewhereError(
			`another session resumed ${replaced} at ${resumed.at ?? 'an unknown time'}${options.resumedAt ? `, after this one (${options.resumedAt})` : ''}; ask before overwriting it, then run again with --force`,
		)
	}
	const keep =
		options.keepResumed && previous !== undefined && resumed?.at === options.resumedAt ? resumedBlock(previous) : []
	const content = (options.continues ?? []).reduce((text, slug) => {
		if (slug === options.slug) throw new InvalidCheckpointError(`${slug} cannot continue itself`)
		return carryOver(text, continued(slug, options))
	}, options.content)
	mkdirSync(folder, { recursive: true })
	writeFileSync(path, stampCheckpoint(content, repo, options.now ?? new Date(), previous, keep, options.keepBranch))
	for (const old of copies) if (old !== path) rmSync(old)
	return path
}

/** The text of the checkpoint `slug`, from the copy `resume` would open. */
function continued(slug: string, options: WriteOptions): string {
	const list = listCheckpoints({ repoPath: options.repoPath, cwd: options.cwd, home: options.home })
	const row = list.checkpoints.find((r) => r.slug === slug && r.kind === undefined)
	if (!row) throw new InvalidCheckpointError(`no checkpoint ${slug} to continue`)
	return readFileSync(row.path, 'utf8')
}

/** The sections a continuing checkpoint keeps, each with the sections of the format that come after it. */
const CARRIED = [
	{ heading: 'Settled decisions', before: ['Dead ends', 'Open questions', 'Working method'] },
	{ heading: 'Dead ends', before: ['Open questions', 'Working method'] },
]
const AFTER_CARRIED = ['Touched', 'Not in git', 'Suggested skills']

/** Where the `## <heading>` section's content is: from the line after the heading to the next `##` or the end. */
function section(lines: string[], heading: string): { start: number; end: number } | undefined {
	const at = lines.findIndex((l) => new RegExp(`^##\\s+${heading}\\b`).test(l))
	if (at === -1) return undefined
	let end = at + 1
	while (end < lines.length && !/^#{1,2}\s/.test(lines[end] as string)) end++
	return { start: at + 1, end }
}

/** The entries of a section: each list item or paragraph, with the lines that continue it. */
function entries(lines: string[]): string[] {
	const found: string[][] = []
	let open = false
	for (const line of lines) {
		if (!line.trim()) {
			open = false
			continue
		}
		if (/^(?:[-*]|\d+\.)\s/.test(line) || (!open && !/^\s/.test(line)) || found.length === 0) found.push([line])
		else found[found.length - 1]?.push(line)
		open = true
	}
	return found.map((e) => e.join('\n'))
}

const sameEntry = (entry: string) =>
	entry
		.replace(/^(?:[-*]|\d+\.)\s+/, '')
		.replace(/\s+/g, ' ')
		.trim()

/** `text` with the settled decisions and dead ends of `from` that it does not have yet. */
export function carryOver(text: string, from: string): string {
	const lines = text.replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n')
	const source = from.replace(/\r\n/g, '\n').split('\n')
	for (const { heading, before } of CARRIED) {
		const given = section(source, heading)
		if (!given) continue
		const own = section(lines, heading)
		const known = new Set(own ? entries(lines.slice(own.start, own.end)).map(sameEntry) : [])
		const added = entries(source.slice(given.start, given.end)).filter((e) => !known.has(sameEntry(e)))
		if (added.length === 0) continue
		if (own) {
			let end = own.end
			while (end > own.start && !lines[end - 1]?.trim()) end--
			lines.splice(end, 0, ...(end === own.start ? [''] : []), ...added)
		} else {
			const next = [...before, ...AFTER_CARRIED].map((h) => section(lines, h)).find((s) => s !== undefined)
			const at = next ? next.start - 1 : lines.length
			lines.splice(at, 0, ...(next ? [] : ['']), `## ${heading}`, '', ...added, ...(next ? [''] : []))
		}
	}
	return `${lines.join('\n')}\n`
}

export interface MarkOptions {
	/** The checkpoint file to mark. */
	path: string
	harness: string
	session: string
	pid?: number | undefined
	/** Default `new Date()`. */
	now?: Date | undefined
	/** The start time of a process, as `ps -o lstart=` prints it; undefined when it cannot be read. */
	startOf?: ((pid: number) => string | undefined) | undefined
	/** Default `procStartId`, which answers on Linux only. */
	startIdOf?: ((pid: number) => string | undefined) | undefined
}

const psStart = (pid: number): string | undefined => {
	const r = spawnSync('ps', ['-o', 'lstart=', '-p', String(pid)], { encoding: 'utf8' })
	return r.status === 0 && r.stdout.trim() ? r.stdout.trim() : undefined
}

/** The text with the front matter fields in `drop` removed, their indented lines included, and `add` appended. */
export function replaceFrontMatter(text: string, drop: string[], add: string[]): string {
	const lines = text.replace(/^\uFEFF/, '').split('\n')
	const end = lines.findIndex((l, i) => i > 0 && l.trim() === '---')
	const front: string[] = []
	for (let i = 1; i < end; i++) {
		const line = lines[i] as string
		const key = /^([\w-]+):/.exec(line)?.[1]
		if (key !== undefined && drop.includes(key)) {
			while (i + 1 < end && /^\s+\S/.test(lines[i + 1] as string)) i++
			continue
		}
		front.push(line)
	}
	return ['---', ...front, ...add, ...lines.slice(end)].join('\n')
}

/**
 * Writes the `resumed:` block into a checkpoint's front matter, replacing an older one, as the skill's
 * references/resume.md describes. Returns the block's `at`, which `save` compares on the next pause.
 */
export function markResumed(options: MarkOptions): { path: string; at: string } {
	const path = resolve(options.path)
	if (!existsSync(path)) throw new InvalidCheckpointError(`no checkpoint at ${path}`)
	const text = readFileSync(path, 'utf8')
	// A plan file (`<name>.plan.md`) resumes as a checkpoint but has its own sections: it needs only front matter.
	if (path.endsWith('.plan.md')) validateFrontMatter(text)
	else validateCheckpoint(text)
	const at = (options.now ?? new Date()).toISOString().replace(/\.\d{3}Z$/, 'Z')
	const block = ['resumed:', `  at: ${at}`, `  harness: ${options.harness}`, `  session: ${options.session}`]
	if (options.pid !== undefined) {
		block.push(`  pid: ${options.pid}`)
		const started = (options.startOf ?? psStart)(options.pid)
		if (started) block.push(`  started: ${started}`)
		const startId = (options.startIdOf ?? procStartId)(options.pid)
		if (startId) block.push(`  start-id: ${startId}`)
	}
	// A plan's `status` is its own; a checkpoint's says it is completed, which resuming it ends.
	const drop = path.endsWith('.plan.md') ? ['resumed'] : ['resumed', 'status', 'completed']
	writeFileSync(path, replaceFrontMatter(text, drop, block))
	return { path, at }
}
