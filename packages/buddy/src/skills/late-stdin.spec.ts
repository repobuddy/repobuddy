import { spawn, spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from '@jest/globals'

// These run the built scripts, so they need `pnpm build` first.
const ROOT = join(import.meta.dirname, '..', '..')
const CHECKPOINT = join(ROOT, 'skills', 'checkpoint', 'scripts', 'repobuddy.mjs')
const GH_API_GUARD = join(ROOT, 'skills', 'init-buddy', 'scripts', 'gh-api-guard.mjs')
const CHECK_FORMAT = join(ROOT, 'skills', 'to-question', 'scripts', 'check-format.mjs')

// Loading `node:process` as a module reads `process.stdin`, which leaves a piped stdin non-blocking,
// as a caller's own pipe can also be.
const NON_BLOCKING = ['--import', "data:text/javascript,import 'node:process'"]

/** Run a script and write its input only after it has had time to try reading it. */
function runLate(args: string[], input: string, options: { cwd?: string; env?: NodeJS.ProcessEnv } = {}) {
	return new Promise<{ status: number | null; stdout: string; stderr: string }>((resolve, reject) => {
		const child = spawn(process.execPath, args, options)
		let stdout = ''
		let stderr = ''
		child.stdout.on('data', (d) => (stdout += d))
		child.stderr.on('data', (d) => (stderr += d))
		child.stdin.on('error', () => {}) // the script may have exited already; its status says so
		child.on('error', reject)
		child.on('close', (status) => resolve({ status, stdout, stderr }))
		setTimeout(() => child.stdin.end(input), 2000)
	})
}

describe('input that arrives after the script starts', () => {
	it('checkpoint write saves it', async () => {
		const repo = mkdtempSync(join(tmpdir(), 'late-stdin-repo-'))
		spawnSync('git', ['init', '-q'], { cwd: repo })
		const home = mkdtempSync(join(tmpdir(), 'late-stdin-home-'))
		const env = { ...process.env, HOME: home, USERPROFILE: home }

		const r = await runLate(
			[CHECKPOINT, 'checkpoint', 'write', 'late'],
			'---\ntopic: late\n---\n\nSaved late.\n\n## NEXT\n\nNothing.\n\n## Not in git\n\nNothing.\n',
			{
				cwd: repo,
				env,
			},
		)

		expect(r.stderr).not.toMatch(/EAGAIN/)
		expect(r.status).toBe(0)
		expect(readFileSync(r.stdout.trim(), 'utf8')).toContain('Saved late.')
	}, 30_000)

	it('gh-api-guard.mjs answers it on a non-blocking pipe', async () => {
		const input = JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'gh api user' } })

		const r = await runLate([...NON_BLOCKING, GH_API_GUARD], input)

		expect(r.status).toBe(0)
		expect(JSON.parse(r.stdout).hookSpecificOutput.permissionDecision).toBe('allow')
	}, 30_000)

	it('check-format.mjs checks it on a non-blocking pipe', async () => {
		const r = await runLate([...NON_BLOCKING, CHECK_FORMAT, 'github'], 'Can we ship this?\n')

		expect(r.stderr).toBe('')
		expect(r.stdout).toBe('check-format: github — clean\n')
		expect(r.status).toBe(0)
	}, 30_000)
})
