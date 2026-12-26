import { rmSync } from 'node:fs'

/** Removes the run's temp folder, made by jest.global-setup.mjs. */
export default function globalTeardown() {
	rmSync(globalThis.__BUDDY_JEST_TMP__, { recursive: true, force: true, maxRetries: 3 })
}
