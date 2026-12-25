import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from '@jest/globals'
import { completeCheckpoint } from './complete.js'
import { formatList, listCheckpoints } from './list.js'
import { resumeCheckpoint } from './resume.js'
import { InvalidCheckpointError, ResumedElsewhereError, writeCheckpoint } from './write.js'

function sh(cwd: string, ...args: string[]) {
	return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}

function makeRepo() {
	const base = realpathSync(mkdtempSync(join(tmpdir(), 'checkpoint-complete-')))
	const root = join(base, 'app')
	const home = join(base, 'home')
	mkdirSync(root)
	mkdirSync(home)
	sh(root, 'init', '-q', '-b', 'main')
	sh(root, 'config', 'user.email', 'test@example.com')
	sh(root, 'config', 'user.name', 'test')
	sh(root, 'config', 'commit.gpgsign', 'false')
	writeFileSync(join(root, 'README.md'), 'x\n')
	sh(root, 'add', 'README.md')
	sh(root, 'commit', '-q', '-m', 'init')
	return { root, home, cwd: root }
}

const BODY = '# Topic\n\n## NEXT\n\nGo.\n\n## Not in git\n\nnothing\n'

function put(root: string, slug: string, front = '') {
	const dir = join(root, '.git', 'repobuddy', 'checkpoints')
	mkdirSync(dir, { recursive: true })
	const path = join(dir, `${slug}.md`)
	writeFileSync(path, `---\nrepo: app\n${front}---\n\n${BODY}`)
	return path
}

const now = new Date('2026-12-24T10:00:00.000Z')

describe('completeCheckpoint', () => {
	it('marks the checkpoint completed in its front matter and keeps the file', () => {
		const { root, home, cwd } = makeRepo()
		const path = put(root, 'topic')

		expect(completeCheckpoint({ slug: 'topic', cwd, home, now })).toEqual({ path, at: '2026-12-24T10:00:00Z' })

		const text = readFileSync(path, 'utf8')
		expect(text).toContain('status: completed\ncompleted: 2026-12-24T10:00:00Z\n---')
		expect(text).toContain(BODY)
		const list = listCheckpoints({ cwd, home })
		expect(list.checkpoints[0]?.completed).toBe('2026-12-24T10:00:00Z')
		expect(formatList(list)).toContain('completed: 2026-12-24T10:00:00Z')
	})

	it('refuses a checkpoint another session resumed, unless forced', () => {
		const { root, home, cwd } = makeRepo()
		const path = put(root, 'topic', 'resumed:\n  at: 2026-12-23T00:00:00Z\n')

		expect(() => completeCheckpoint({ slug: 'topic', cwd, home })).toThrow(ResumedElsewhereError)
		completeCheckpoint({ slug: 'topic', cwd, home, force: true })
		expect(readFileSync(path, 'utf8')).not.toContain('resumed:')
	})

	it('completes the checkpoint this session resumed, removing its marker', () => {
		const { root, home, cwd } = makeRepo()
		const path = put(root, 'topic', 'resumed:\n  at: 2026-12-23T00:00:00Z\n')

		completeCheckpoint({ slug: 'topic', cwd, home, resumedAt: '2026-12-23T00:00:00Z' })

		expect(readFileSync(path, 'utf8')).not.toContain('resumed:')
	})

	it('rejects a slug with no checkpoint', () => {
		const { home, cwd } = makeRepo()
		expect(() => completeCheckpoint({ slug: 'none', cwd, home })).toThrow(InvalidCheckpointError)
	})
})

describe('a completed checkpoint', () => {
	it('is nothing to wait for', () => {
		const { root, home, cwd } = makeRepo()
		put(root, 'first', 'status: completed\n')
		put(root, 'second', 'depends-on: [first]\n')

		const rows = listCheckpoints({ cwd, home }).checkpoints

		expect(rows.find((r) => r.slug === 'second')?.waitsOn).toEqual([])
		expect(rows.find((r) => r.slug === 'first')?.completed).toBe('unknown time')
	})

	it('resumes only on a yes, which reopens it', () => {
		const { root, home, cwd } = makeRepo()
		const path = put(root, 'topic', 'status: completed\ncompleted: 2026-12-20T00:00:00Z\n')
		const options = { target: 'topic', harness: 'codex', session: 's1', cwd, home }

		expect(resumeCheckpoint(options).verdict).toBe('completed')
		expect(readFileSync(path, 'utf8')).toContain('status: completed')

		expect(resumeCheckpoint({ ...options, confirmed: true }).verdict).toBe('continue')
		expect(readFileSync(path, 'utf8')).not.toMatch(/^(status|completed):/m)
	})

	it('is reopened by a rewrite', () => {
		const { home, cwd } = makeRepo()

		const path = writeCheckpoint({
			slug: 'topic',
			content: `---\nstatus: completed\ncompleted: 2026-12-20T00:00:00Z\n---\n\n${BODY}`,
			cwd,
			home,
		})

		expect(readFileSync(path, 'utf8')).not.toMatch(/^(status|completed):/m)
	})
})

describe('a checkpoint written before there was a status', () => {
	it('lists as unfinished and resumes', () => {
		const { root, home, cwd } = makeRepo()
		put(root, 'old', 'updated: 2026-11-01\n')

		expect(listCheckpoints({ cwd, home }).checkpoints[0]?.completed).toBeUndefined()
		expect(resumeCheckpoint({ target: 'old', harness: 'codex', session: 's1', cwd, home }).verdict).toBe('continue')
	})
})
