import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from '@jest/globals'
import { formatStarted, startedBySession } from './started.js'

const session = 'aaaa-1111'

function call(name: string, input: Record<string, unknown>, id = `t${Math.random()}`) {
	return { type: 'assistant', message: { content: [{ type: 'tool_use', id, name, input }] } }
}

function result(id: string, content: unknown, isError = false) {
	return {
		type: 'user',
		message: { content: [{ type: 'tool_result', tool_use_id: id, content, is_error: isError }] },
	}
}

function transcript(rows: unknown[], { subagent }: { subagent?: unknown[] } = {}) {
	const config = mkdtempSync(join(tmpdir(), 'checkpoint-started-'))
	const project = join(config, 'projects', '-home-me-app')
	mkdirSync(project, { recursive: true })
	const lines = (all: unknown[]) => all.map((row) => (typeof row === 'string' ? row : JSON.stringify(row))).join('\n')
	writeFileSync(join(project, `${session}.jsonl`), lines(rows))
	if (subagent) {
		mkdirSync(join(project, session, 'subagents'), { recursive: true })
		writeFileSync(join(project, session, 'subagents', 'agent-1.jsonl'), lines(subagent))
	}
	return { CLAUDE_CONFIG_DIR: config, CLAUDE_CODE_SESSION_ID: session }
}

const items = (rows: unknown[]) => startedBySession({ env: transcript(rows) }).items

const bash = (command: string) => items([call('Bash', { command })]).map((item) => `${item.kind}: ${item.what}`)

describe('startedBySession()', () => {
	it.each([
		['gh pr create --title x', 'pr'],
		['gh pr merge 12 --squash', 'pr'],
		['gh issue create -t x', 'issue'],
		['gh release create v1', 'release'],
		['npm publish', 'release'],
		['pnpm -r publish', 'release'],
		['gh workflow run ci.yml', 'run'],
		['gh run rerun 5', 'run'],
		['git push -u origin feat', 'push'],
		['git worktree add ../x -b feat', 'worktree'],
		['git switch -c feat', 'branch'],
		['git switch -q -c feat --no-track origin/main', 'branch'],
		['git checkout -b feat', 'branch'],
		['git branch feat main', 'branch'],
		['git stash push -m x', 'stash'],
		['git tag v1', 'tag'],
		['nohup node server.js &', 'process'],
		['node server.js &', 'process'],
		['docker compose up -d', 'process'],
		['mktemp -d', 'file'],
	])('reports `%s` as %s', (command, kind) => {
		expect(bash(command)).toEqual([`${kind}: ${command}`])
	})

	it.each([
		'git status',
		'git branch --show-current',
		'git branch -d old',
		'gh pr view 1',
		'git stash list',
		'echo "gh pr create"',
		'ls 2>&1',
	])('ignores `%s`', (command) => {
		expect(bash(command)).toEqual([])
	})

	it('finds a command behind cd, git -C, env assignments, and a chain', () => {
		expect(bash('cd app && git -C ../lib push; GH_TOKEN=x timeout 60 gh pr create --fill | tail -1')).toEqual([
			'push: git -C ../lib push',
			'pr: GH_TOKEN=x timeout 60 gh pr create --fill',
		])
	})

	it('ignores jobs the command waits for', () => {
		expect(bash('for s in a b; do fetch $s & done; wait')).toEqual([])
	})

	it('ignores the body of a heredoc', () => {
		expect(bash("cat > notes.md <<'EOF'\ngit push\nEOF\ngit tag v2")).toEqual(['tag: git tag v2'])
	})

	it('adds the address a command printed, and says when it reported an error', () => {
		const found = items([
			call('Bash', { command: 'gh pr create --fill' }, 'a'),
			result('a', [{ type: 'text', text: 'https://github.com/acme/app/pull/7\n' }]),
			call('Bash', { command: 'git push' }, 'b'),
			result('b', 'rejected', true),
		])

		expect(found).toEqual([
			{ kind: 'pr', what: 'gh pr create --fill', url: 'https://github.com/acme/app/pull/7' },
			{ kind: 'push', what: 'git push', failed: true },
		])
	})

	it('reports background commands, schedules, monitors, subagents, and files written outside the project', () => {
		const found = items([
			call('Bash', { command: 'pnpm dev', run_in_background: true, description: 'Start the dev server' }),
			call('CronCreate', { cron: '* * * * *', prompt: 'check CI' }),
			call('ScheduleWakeup', { delaySeconds: 600, reason: 'watch the run' }),
			call('Monitor', { description: 'wait for deploy' }),
			call('Agent', { description: 'review the diff' }),
			call('Write', { file_path: '/tmp/notes/a.md' }),
			call('Write', { file_path: '/home/me/app/src/a.ts' }),
			call('Read', { file_path: '/tmp/notes/a.md' }),
		])

		expect(found.map((item) => `${item.kind}: ${item.what}`)).toEqual([
			'background: pnpm dev (Start the dev server)',
			'scheduled: check CI',
			'scheduled: watch the run',
			'background: wait for deploy',
			'subagent: review the diff',
			'file: /tmp/notes/a.md',
		])
	})

	it("includes subagents' work and lists a repeated item once", () => {
		const env = transcript([call('Bash', { command: 'git push' })], {
			subagent: [call('Bash', { command: 'git push' }), call('Bash', { command: 'git tag v1' })],
		})

		expect(startedBySession({ env }).items.map((item) => item.kind)).toEqual(['push', 'tag'])
	})

	it('lists the same command twice when it opened two pull requests', () => {
		const found = items([
			call('Bash', { command: 'gh pr create --fill' }, 'a'),
			result('a', 'https://github.com/acme/app/pull/7'),
			call('Bash', { command: 'gh pr create --fill' }, 'b'),
			result('b', 'https://github.com/acme/app/pull/8'),
		])

		expect(found.map((item) => item.url)).toEqual([
			'https://github.com/acme/app/pull/7',
			'https://github.com/acme/app/pull/8',
		])
	})

	it('shortens a long command', () => {
		const [item] = items([call('Bash', { command: `git push origin ${'x'.repeat(200)}` })])

		expect(item?.what).toHaveLength(160)
		expect(item?.what).toMatch(/\.\.\.$/)
	})

	it('reports a background command without a description, and not a loop that was stopped', () => {
		const found = items([
			call('Bash', { command: 'pnpm dev', run_in_background: true }),
			call('ScheduleWakeup', { stop: true }),
			call('Task', { description: 'look around' }),
		])

		expect(found.map((item) => `${item.kind}: ${item.what}`)).toEqual(['background: pnpm dev', 'subagent: look around'])
	})

	it('passes over rows that hold no tool call, and calls with nothing in them', () => {
		const rows = [
			'',
			{ type: 'system' },
			{ type: 'user', message: { content: 'git push' } },
			{ type: 'assistant', message: { content: [{ type: 'text', text: 'git push' }, { type: 'tool_use' }] } },
			{ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Bash', input: { command: 'git push' } }] } },
			result('z', null),
		]

		expect(items(rows)).toEqual([{ kind: 'push', what: 'git push' }])
	})

	it('is partial when Claude Code keeps no projects', () => {
		const config = mkdtempSync(join(tmpdir(), 'checkpoint-started-'))

		expect(startedBySession({ session, env: { CLAUDE_CONFIG_DIR: config } }).partial).toContain('no Claude Code')
	})

	it('reads the environment and home folder of the process by default', () => {
		expect(startedBySession({ session: 'no-such-session', env: {} }).partial).toContain('no-such-session')
		expect(startedBySession()).toHaveProperty('items')
	})

	it('is partial when a line cannot be read', () => {
		const env = transcript(['not json', call('Bash', { command: 'git push' })])
		const found = startedBySession({ env })

		expect(found.partial).toContain('1 line')
		expect(found.items).toHaveLength(1)
	})

	it('is partial without a session id', () => {
		expect(startedBySession({ env: {} })).toEqual({ items: [], partial: expect.stringContaining('session id') })
	})

	it('is partial when the session has no transcript', () => {
		const env = { ...transcript([]), CLAUDE_CODE_SESSION_ID: 'other' }

		expect(startedBySession({ env }).partial).toContain('no Claude Code transcript')
	})

	it('takes the session id it is given', () => {
		const env = transcript([call('Bash', { command: 'git push' })])

		expect(startedBySession({ session, env: { CLAUDE_CONFIG_DIR: env.CLAUDE_CONFIG_DIR } }).items).toHaveLength(1)
	})
})

describe('formatStarted()', () => {
	it('prints one line for each item, and says once for each kind when it is done', () => {
		const lines = formatStarted({
			items: [
				{ kind: 'pr', what: 'gh pr create', url: 'https://x/pull/1' },
				{ kind: 'pr', what: 'gh pr merge 1', failed: true },
				{ kind: 'issue', what: 'gh issue create' },
			],
		}).split('\n')

		expect(lines[0]).toMatch(/^this session started these; read the state of each one now/)
		expect(lines.slice(1, 4)).toEqual([
			'pr: gh pr create -> https://x/pull/1',
			'pr: gh pr merge 1 (reported an error)',
			'issue: gh issue create',
		])
		expect(lines.filter((line) => line.includes('is done when:'))).toEqual([
			expect.stringMatching(/^a pr is done when: merged, .* the registry has the version$/),
		])
	})

	it('says why the answer is partial, and what to do about it', () => {
		const text = formatStarted({ items: [], partial: 'no session id' })

		expect(text).toMatch(/^partial: no session id\nalso list what git and the git host show .*partial and why\n/)
		expect(text).toContain('nothing found in the transcript\n')
	})

	it('ends by asking for what only the conversation shows', () => {
		expect(formatStarted({ items: [] })).toMatch(/\nthen add what only the conversation shows: .*\n$/)
	})
})
