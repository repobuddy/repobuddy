import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from '@jest/globals'
import { showCheckpoint } from './show.js'
import { InvalidCheckpointError, writeCheckpoint } from './write.js'

function sh(cwd: string, ...args: string[]) {
	return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}

function makeRepo() {
	const base = realpathSync(mkdtempSync(join(tmpdir(), 'checkpoint-show-')))
	const root = join(base, 'app')
	const home = join(base, 'home')
	mkdirSync(root)
	mkdirSync(home)
	sh(root, 'init', '-q', '-b', 'main')
	return { base, root, home, cwd: root }
}

const text = (title: string) => `---\nrepo: app\n---\n\n# ${title}\n\n## NEXT\n\nGo.\n\n## Not in git\n\nnothing\n`

function put(dir: string, name: string, content: string) {
	mkdirSync(dir, { recursive: true })
	const path = join(dir, name)
	writeFileSync(path, content)
	return path
}

describe('showCheckpoint', () => {
	it('prints a checkpoint in the home store by slug', () => {
		const { home, cwd } = makeRepo()
		const path = writeCheckpoint({ slug: 'topic', content: text('Stored'), cwd, home })

		const shown = showCheckpoint({ target: 'topic', cwd, home })

		expect(shown.path).toBe(path)
		expect(shown.content).toContain('# Stored')
	})

	it.each([
		['common git dir', ['.git', 'repobuddy', 'checkpoints']],
		['checkout', ['.agents', 'repobuddy', 'checkpoints']],
	])('reads one an earlier version left in the %s', (_, dir) => {
		const { root, home, cwd } = makeRepo()
		const path = put(join(root, ...dir), 'old.md', text('Old'))

		expect(showCheckpoint({ target: 'old', cwd, home })).toEqual({ path, content: text('Old') })
	})

	it('reads one in the root of the home store that names the repo', () => {
		const { home, cwd } = makeRepo()
		const path = put(join(home, '.agents', 'repobuddy', 'checkpoints'), 'rooted.md', text('Rooted'))

		expect(showCheckpoint({ target: 'rooted', cwd, home }).path).toBe(path)
	})

	it("finds another repo's by its path", () => {
		const { base, home, cwd } = makeRepo()
		const other = join(base, 'lib')
		mkdirSync(other)
		sh(other, 'init', '-q')
		const path = writeCheckpoint({ slug: 'theirs', content: text('Theirs'), repoPath: other, cwd, home })

		expect(showCheckpoint({ target: 'theirs', repoPath: other, cwd, home }).path).toBe(path)
		expect(showCheckpoint({ target: path, cwd, home }).path).toBe(path)
	})

	it('prints a plan by slug or path', () => {
		const { root, home, cwd } = makeRepo()
		const plan = '---\nname: P\ntodos:\n  - id: a\n    content: A\n    status: pending\n---\n'
		const path = put(join(root, '.agents', 'plans'), 'p.plan.md', plan)

		expect(showCheckpoint({ target: 'p', cwd, home }).content).toBe(plan)
		expect(showCheckpoint({ target: path, cwd, home }).content).toBe(plan)
	})

	it('rejects an unknown slug, a missing path, and a file that is no checkpoint', () => {
		const { root, home, cwd } = makeRepo()
		put(root, 'README.md', '# not a checkpoint\n')

		for (const target of ['none', './none.md', 'README.md']) {
			expect(() => showCheckpoint({ target, cwd, home })).toThrow(InvalidCheckpointError)
		}
	})
})
