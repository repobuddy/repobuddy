import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from '@jest/globals'
import { deleteCheckpoint } from './delete.js'
import { listCheckpoints } from './list.js'
import { pruneCheckpoints } from './prune.js'
import { formatResume, resumeCheckpoint } from './resume.js'
import { showCheckpoint } from './show.js'
import { writeCheckpoint } from './write.js'

const sh = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, stdio: 'pipe' })

/** Two repos named `acme/app` on two hosts, and the store's root of a temporary home. */
function twoHosts() {
	const base = realpathSync(mkdtempSync(join(tmpdir(), 'checkpoint-host-')))
	const home = join(base, 'home')
	const make = (host: string) => {
		const root = join(base, host, 'clone')
		mkdirSync(root, { recursive: true })
		sh(root, 'init', '-q', '-b', 'main')
		sh(root, 'remote', 'add', 'origin', `git@${host}:Acme/App.git`)
		const identity = ['-c', 'user.email=t@example.com', '-c', 'user.name=t', '-c', 'commit.gpgsign=false']
		sh(root, ...identity, 'commit', '-qm', 'init', '--allow-empty')
		return root
	}
	const store = join(home, '.agents', 'repobuddy', 'checkpoints')
	mkdirSync(store, { recursive: true })
	return { home, store, github: make('github.com'), gitlab: make('gitlab.com') }
}

const text = (repo: string, extra = '') =>
	`---\nrepo: ${repo}\nbranch: main\ncommit: none\n${extra}---\n\n# Task\n\n## NEXT\n\nGo.\n\n## Not in git\n\nnothing\n`

const slugs = (cwd: string, home: string) => listCheckpoints({ cwd, home }).checkpoints.map((r) => r.slug)
const session = { harness: 'claude-code', session: 's' }

describe('a checkpoint that records its host', () => {
	it('is not listed, shown, resumed, moved, pruned or deleted by the same name on another host', () => {
		const { home, store, gitlab } = twoHosts()
		const file = join(store, 'task.md')
		const saved = text('github.com/acme/app', 'status: completed\n')
		writeFileSync(file, saved)

		expect(slugs(gitlab, home)).toEqual([])
		expect(() => showCheckpoint({ cwd: gitlab, home, target: 'task' })).toThrow('no checkpoint task')
		const asked = resumeCheckpoint({ cwd: gitlab, home, target: 'task', ...session })
		expect(asked).toMatchObject({ verdict: 'repo-unknown', stop: true })
		expect(asked.resumedAt).toBeUndefined()
		// It names both hosts, so the clone is not taken for the checkpoint's repository.
		expect(asked.findings[0]?.message).toContain('github.com/acme/app')
		expect(asked.findings[0]?.message).toContain('gitlab.com/acme/app')
		expect(readFileSync(file, 'utf8')).toBe(saved)
		expect(resumeCheckpoint({ cwd: gitlab, home, target: file, ...session }).verdict).toBe('repo-unknown')
		writeCheckpoint({ cwd: gitlab, home, slug: 'task', content: text('x') })
		expect(readFileSync(file, 'utf8')).toBe(saved)
		deleteCheckpoint({ cwd: gitlab, home, slug: 'task' })
		expect(pruneCheckpoints({ cwd: gitlab, home, yes: true }).deleted).toEqual([])
		expect(readFileSync(file, 'utf8')).toBe(saved)
	})

	it('resumes where the session is, naming the other host, once told the repository is not here', () => {
		const { home, store, gitlab } = twoHosts()
		const file = join(store, 'task.md')
		writeFileSync(file, text('github.com/acme/app'))

		const result = resumeCheckpoint({ cwd: gitlab, home, target: 'task', repoAt: 'none', ...session })
		expect(result.verdict).toBe('continue')
		expect(formatResume(result)).toContain('is for repo github.com/acme/app, which is not on this machine.')
		expect(readFileSync(file, 'utf8')).toContain('repo: github.com/acme/app')
	})
	it('is listed, resumed and moved in its own repo', () => {
		const { home, store, github } = twoHosts()
		const file = join(store, 'task.md')
		writeFileSync(file, text('github.com/Acme/App'))

		expect(slugs(github, home)).toEqual(['task'])
		expect(resumeCheckpoint({ cwd: github, home, target: 'task', ...session }).verdict).toBe('continue')
		writeCheckpoint({ cwd: github, home, slug: 'task', content: text('x'), force: true })
		expect(existsSync(file)).toBe(false)
	})

	it('is added to an owner/name checkpoint when it is next written', () => {
		const { home, store, github } = twoHosts()
		writeFileSync(join(store, 'task.md'), text('Acme/App'))

		expect(resumeCheckpoint({ cwd: github, home, target: 'task', ...session }).verdict).toBe('continue')
		const path = writeCheckpoint({ cwd: github, home, slug: 'task', content: text('Acme/App'), force: true })
		expect(readFileSync(path, 'utf8')).toContain('\nrepo: github.com/acme/app\n')
		expect(existsSync(join(store, 'task.md'))).toBe(false)
	})
})
