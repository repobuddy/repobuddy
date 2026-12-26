import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { expect, it } from '@jest/globals'

// No cleanup here on purpose: the run's global teardown removes the folder.
it('creates temp folders inside the folder of this run', () => {
	const dir = mkdtempSync(join(tmpdir(), 'temp-dir-'))

	expect(basename(dirname(dir))).toMatch(/^buddy-jest-/)
})
