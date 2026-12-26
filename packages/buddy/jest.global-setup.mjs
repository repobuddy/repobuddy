import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

/**
 * Gives the run one temp folder of its own, so a test needs no cleanup of its own.
 *
 * `os.tmpdir()` reads TMPDIR (TEMP and TMP on Windows). Workers and child processes inherit
 * these, and jest.global-teardown.mjs removes the folder.
 */
export default function globalSetup() {
	const runDir = mkdtempSync(join(tmpdir(), 'buddy-jest-'))
	globalThis.__BUDDY_JEST_TMP__ = runDir
	process.env.TMPDIR = process.env.TEMP = process.env.TMP = runDir
}
