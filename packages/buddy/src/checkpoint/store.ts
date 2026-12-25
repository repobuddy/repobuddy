/*
 * Where checkpoints live. Every one is under `~/.agents/repobuddy/checkpoints/`: a repo's in the folder
 * its key names, and one written outside a repo (or with `--home`) directly in the root.
 */

import { createHash } from 'node:crypto'
import { type Dirent, readdirSync } from 'node:fs'
import { basename, join, relative } from 'node:path'

export const storeRoot = (home: string) => join(home, '.agents', 'repobuddy', 'checkpoints')

/** The folder of one repo's checkpoints. */
export const storeFolder = (home: string, key: string) => join(storeRoot(home), ...key.split('/'))

/** A repo's folder in the common git dir, where checkpoints lived before the home store. Read, never written. */
export const commonFolder = (commonDir: string) => join(commonDir, 'repobuddy', 'checkpoints')

/** The committed copies in a checkout. */
export const checkoutFolder = (root: string) => join(root, '.agents', 'repobuddy', 'checkpoints')

/** A name made safe to be one folder on every file system. */
function folderName(name: string): string {
	// biome-ignore lint/suspicious/noControlCharactersInRegex: control characters are not file names
	const safe = name.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '-')
	return safe === '' || safe === '.' || safe === '..' ? '-' : safe
}

/**
 * `<host>/<path>` of a remote URL on a server, lowercase, without the user, password, port or `.git`;
 * undefined for a local path or `file:` URL.
 */
export function remoteKey(url: string): string | undefined {
	const text = url.trim()
	let host: string
	let path: string
	const scheme = /^([a-z][a-z0-9+.-]*):\/\/([^/]*)(.*)$/i.exec(text)
	if (scheme) {
		if (scheme[1]?.toLowerCase() === 'file') return undefined
		host = (scheme[2] as string).replace(/^.*@/, '').replace(/:\d*$/, '')
		path = scheme[3] as string
	} else {
		// scp form, `[user@]host:path`. A host of one letter is a Windows drive.
		const scp = /^(?:[^/\\@]+@)?([^/\\:@]{2,}):(.*)$/.exec(text)
		if (!scp) return undefined
		host = scp[1] as string
		path = scp[2] as string
	}
	const parts = path
		.replace(/\/+$/, '')
		.replace(/\.git$/i, '')
		.split('/')
		.filter((p) => p !== '' && p !== '.' && p !== '..')
	if (!host || parts.length === 0) return undefined
	return [host, ...parts].map((p) => folderName(p.toLowerCase())).join('/')
}

/**
 * The key a repo's checkpoints are stored under. With an `origin` on a server: `<host>/<path>`, so every
 * clone and worktree of it shares one folder. Without one, or when `origin` is a local path:
 * `local/<main checkout folder>-<hash of its path>`.
 */
export function repoKey(originUrl: string | null, mainPath: string): string {
	const remote = originUrl ? remoteKey(originUrl) : undefined
	if (remote) return remote
	const hash = createHash('sha256').update(mainPath).digest('hex').slice(0, 8)
	return `local/${folderName(basename(mainPath))}-${hash}`
}

/** The keys that have checkpoints in the store, sorted. */
export function storeKeys(home: string): string[] {
	const root = storeRoot(home)
	const keys: string[] = []
	const visit = (dir: string) => {
		let entries: Dirent[]
		try {
			entries = readdirSync(dir, { withFileTypes: true })
		} catch {
			return
		}
		if (dir !== root && entries.some((e) => e.isFile() && e.name.endsWith('.md'))) {
			keys.push(relative(root, dir).split('\\').join('/'))
		}
		for (const e of entries) if (e.isDirectory()) visit(join(dir, e.name))
	}
	visit(root)
	return keys.sort()
}
