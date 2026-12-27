import { afterEach, beforeEach, expect, jest, test } from '@jest/globals'
import type { CheckpointList } from '../checkpoint/list.js'

const listMock = jest.fn<(options: unknown) => CheckpointList>()
const writeMock = jest.fn<(options: unknown) => string>()
const markMock = jest.fn<(options: unknown) => { path: string; at: string }>()
const commitMock = jest.fn<(options: unknown) => { commit: string; message: string; paths: string[] }>()
const resumeMock = jest.fn<(options: unknown) => Record<string, unknown>>()
const pruneMock = jest.fn<(options: unknown) => Record<string, unknown>>()
const showMock = jest.fn<(options: unknown) => { path: string; content: string }>()
const completeMock = jest.fn<(options: unknown) => { path: string; at: string }>()
const deleteMock = jest.fn<(options: unknown) => Array<{ path: string; how: string }>>()

const startedMock = jest.fn<(options: unknown) => { items: unknown[] }>()
const bareMock = jest.fn<(options: unknown) => { do: string }>()
const consolidateMock = jest.fn<(options: unknown) => Record<string, unknown>>()

class NotARepoError extends Error {}
class InvalidCheckpointError extends Error {}
class RedactionError extends Error {}
class ResumedElsewhereError extends Error {}
jest.unstable_mockModule('../checkpoint/resume.js', () => ({
	resumeCheckpoint: resumeMock,
	formatResume: (result: { verdict: string }) => `verdict: ${result.verdict}\n`,
}))
jest.unstable_mockModule('../checkpoint/bare.js', () => ({
	bareAnswer: bareMock,
	formatBare: (answer: { do: string }) => `do: ${answer.do}\n`,
}))
jest.unstable_mockModule('../checkpoint/consolidate.js', () => ({
	consolidateCheckpoint: consolidateMock,
	formatConsolidated: (slug: string) => `consolidated ${slug}\n`,
}))
jest.unstable_mockModule('../checkpoint/prune.js', () => ({
	pruneCheckpoints: pruneMock,
	formatPrune: () => 'pruned\n',
}))
jest.unstable_mockModule('../checkpoint/show.js', () => ({ showCheckpoint: showMock }))
jest.unstable_mockModule('../checkpoint/started.js', () => ({
	startedBySession: startedMock,
	formatStarted: () => 'started\n',
}))
jest.unstable_mockModule('../checkpoint/complete.js', () => ({ completeCheckpoint: completeMock }))
jest.unstable_mockModule('../checkpoint/delete.js', () => ({ deleteCheckpoint: deleteMock }))
jest.unstable_mockModule('../checkpoint/list.js', () => ({
	listCheckpoints: listMock,
	parseCheckpoint: jest.fn(),
	nearbyRepos: jest.fn(),
	formatList: (list: CheckpointList) => `rows:${list.checkpoints.length}\n`,
	NotARepoError,
}))
jest.unstable_mockModule('../checkpoint/commit.js', () => ({
	commitCheckpoints: commitMock,
	RedactionError,
}))
jest.unstable_mockModule('../checkpoint/write.js', () => ({
	writeCheckpoint: writeMock,
	markResumed: markMock,
	carryOver: jest.fn(),
	InvalidCheckpointError,
	ResumedElsewhereError,
}))

const { main } = await import('./checkpoint.js')

let stdout: string[]
let stderr: string[]

beforeEach(() => {
	listMock.mockReset()
	writeMock.mockReset()
	markMock.mockReset()
	commitMock.mockReset()
	resumeMock.mockReset()
	deleteMock.mockReset()
	completeMock.mockReset()
	showMock.mockReset()
	pruneMock.mockReset()
	stdout = []
	stderr = []
	jest.spyOn(process.stdout, 'write').mockImplementation((chunk: unknown) => {
		stdout.push(String(chunk))
		return true
	})
	jest.spyOn(process.stderr, 'write').mockImplementation((chunk: unknown) => {
		stderr.push(String(chunk))
		return true
	})
	jest.spyOn(process, 'exit').mockImplementation(((code?: number) => {
		throw new Error(`exit:${code}`)
	}) as never)
})

afterEach(() => {
	jest.restoreAllMocks()
})

const empty: CheckpointList = { repo: null, folders: [], checkpoints: [] }

test.each([
	[[]],
	[['open']],
	[['list', '--bogus']],
	[['list', 'a', 'b']],
	[['write']],
	[['write', 'a', 'b', 'c']],
	[['write', 'a', '--bogus']],
	[['write', 'a', 'repo', '--home']],
	[['mark-resumed']],
	[['mark-resumed', 'a.md', '--harness', 'h']],
	[['mark-resumed', 'a.md', '--harness', 'h', '--session']],
	[['mark-resumed', 'a.md', '--harness', 'h', '--session', 's', '--pid', 'x']],
	[['mark-resumed', 'a.md', 'b.md', '--harness', 'h', '--session', 's']],
	[['mark-resumed', 'a.md', '--bogus']],
	[['commit']],
	[['resume']],
	[['resume', 'a', '--harness', 'h']],
	[['resume', 'a', '--harness', 'h', '--session', 's', '--bogus']],
	[['write', 'a', '--resumed-at']],
	[['write', 'a', '--keep-resumed']],
	[['delete']],
	[['delete', 'a', 'b', 'c']],
	[['delete', 'a', '--bogus']],
	[['commit', '--drop']],
	[['commit', 'a', '--bogus']],
	[['commit', 'a', '--message']],
])('rejects %j with exit 2', async (argv) => {
	await expect(main(argv)).rejects.toThrow('exit:2')
	expect(stderr.join('')).toMatch(/usage: repobuddy\.mjs checkpoint list/)
})

test('passes the repo path and prints the listing', async () => {
	listMock.mockReturnValue(empty)
	await main(['list', '../other'])
	expect(listMock).toHaveBeenCalledWith({ repoPath: '../other' })
	await main(['list'])
	expect(listMock).toHaveBeenLastCalledWith({})
	expect(stdout.join('')).toBe('rows:0\nrows:0\n')
})

test('lists every repository with --all', async () => {
	listMock.mockReturnValue(empty)
	await main(['list', '--all'])
	expect(listMock).toHaveBeenLastCalledWith({ all: true })
})

test('prints JSON with --json', async () => {
	listMock.mockReturnValue(empty)
	await main(['list', '--json'])
	expect(JSON.parse(stdout.join(''))).toEqual(empty)
})

test('exits 1 when the repo path is not in a repo', async () => {
	listMock.mockImplementation(() => {
		throw new NotARepoError('/x is not in a git repo')
	})
	await expect(main(['list', '/x'])).rejects.toThrow('exit:1')
	expect(stderr.join('')).toBe('repobuddy.mjs checkpoint list: /x is not in a git repo\n')
})

test('rethrows any other error', async () => {
	listMock.mockImplementation(() => {
		throw new Error('boom')
	})
	await expect(main(['list'])).rejects.toThrow('boom')
})

test('write passes the slug, repo path and stdin, and prints the path', async () => {
	writeMock.mockReturnValue('/repo/.git/repobuddy/checkpoints/fix-it.md')
	await main(['write', 'fix-it', '../other'], () => 'TEXT')
	expect(writeMock).toHaveBeenCalledWith({
		slug: 'fix-it',
		content: 'TEXT',
		repoPath: '../other',
		toHome: false,
		resumedAt: undefined,
		force: false,
	})
	await main(['write', 'fix-it', '--home', '--resumed-at', '2026-11-22T10:15:00Z', '--force'], () => 'TEXT')
	expect(writeMock).toHaveBeenLastCalledWith({
		slug: 'fix-it',
		content: 'TEXT',
		repoPath: undefined,
		toHome: true,
		resumedAt: '2026-11-22T10:15:00Z',
		force: true,
	})
	expect(stdout.join('')).toBe('/repo/.git/repobuddy/checkpoints/fix-it.md\n'.repeat(2))
})

test('write passes --keep-resumed with --resumed-at', async () => {
	writeMock.mockReturnValue('/repo/.git/repobuddy/checkpoints/fix-it.md')
	await main(['write', 'fix-it', '--resumed-at', '2026-11-22T10:15:00Z', '--keep-resumed'], () => 'TEXT')
	expect(writeMock).toHaveBeenCalledWith({
		slug: 'fix-it',
		content: 'TEXT',
		repoPath: undefined,
		toHome: false,
		resumedAt: '2026-11-22T10:15:00Z',
		force: false,
		keepResumed: true,
	})
})

test('write exits 2 on a checkpoint the format does not allow', async () => {
	writeMock.mockImplementation(() => {
		throw new InvalidCheckpointError('the checkpoint has no `## NEXT` section')
	})
	await expect(main(['write', 'fix-it'], () => '')).rejects.toThrow('exit:2')
	expect(stderr.join('')).toBe('repobuddy.mjs checkpoint write: the checkpoint has no `## NEXT` section\n')
})

test('mark-resumed passes the flags and prints the at', async () => {
	markMock.mockReturnValue({ path: 'a.md', at: '2026-11-22T10:15:00Z' })
	await main(['mark-resumed', 'a.md', '--harness', 'claude-code', '--session', 's1', '--pid', '42'])
	expect(markMock).toHaveBeenCalledWith({ path: 'a.md', harness: 'claude-code', session: 's1', pid: 42 })
	await main(['mark-resumed', '--session', 's1', 'a.md', '--harness', 'claude-code'])
	expect(markMock).toHaveBeenLastCalledWith({ path: 'a.md', harness: 'claude-code', session: 's1', pid: undefined })
	expect(stdout.join('')).toBe('2026-11-22T10:15:00Z\n'.repeat(2))
})

test('reads process.argv by default', async () => {
	const argv = process.argv
	process.argv = ['node', 'repobuddy.mjs']
	try {
		await expect(main()).rejects.toThrow('exit:2')
		expect(stderr.join('')).toMatch(/^missing command\n/)
	} finally {
		process.argv = argv
	}
})

test('commit passes the slugs, drops and allowed words, and prints the commit', async () => {
	commitMock.mockReturnValue({ commit: 'abc1234', message: 'docs: checkpoint a, b', paths: [] })
	await main(['commit', 'a', '--drop', 'old', 'b', '--allow', 'sam'])
	expect(commitMock).toHaveBeenCalledWith({ slugs: ['a', 'b'], drops: ['old'], allow: ['sam'], cwd: process.cwd() })
	expect(stdout.join('')).toBe('abc1234 docs: checkpoint a, b\n')
})

test('commit passes the message given', async () => {
	commitMock.mockReturnValue({ commit: 'abc1234', message: 'chore: save a', paths: [] })
	await main(['commit', 'a', '-m', 'chore: save a'])
	expect(commitMock).toHaveBeenCalledWith({
		slugs: ['a'],
		drops: [],
		allow: [],
		message: 'chore: save a',
		cwd: process.cwd(),
	})
	expect(stdout.join('')).toBe('abc1234 chore: save a\n')
})

test('commit exits 1 when a copy would leak a path', async () => {
	commitMock.mockImplementation(() => {
		throw new RedactionError('the checkpoints hold what a commit would leak')
	})
	await expect(main(['commit', 'a'])).rejects.toThrow('exit:1')
	expect(stderr.join('')).toBe('repobuddy.mjs checkpoint commit: the checkpoints hold what a commit would leak\n')
})

test('write exits 1 when another session resumed the checkpoint since', async () => {
	writeMock.mockImplementation(() => {
		throw new ResumedElsewhereError('another session resumed it')
	})
	await expect(main(['write', 'fix-it'], () => '')).rejects.toThrow('exit:1')
	expect(stderr.join('')).toBe('repobuddy.mjs checkpoint write: another session resumed it\n')
})

test('resume passes the target and session, and prints the verdict', async () => {
	resumeMock.mockReturnValue({ verdict: 'continue', row: { slug: 'a' } })
	await main(['resume', 'a', '--harness', 'claude-code', '--session', 's1', '--pid', '42'])
	expect(resumeMock).toHaveBeenCalledWith({
		target: 'a',
		harness: 'claude-code',
		session: 's1',
		pid: 42,
		confirmed: false,
	})
	await main(['resume', 'a', '--harness', 'claude-code', '--session', 's1', '--confirmed', '--json'])
	expect(resumeMock).toHaveBeenLastCalledWith({
		target: 'a',
		harness: 'claude-code',
		session: 's1',
		pid: undefined,
		confirmed: true,
	})
	const [text, json] = [stdout[0], stdout.slice(1).join('')]
	expect(text).toBe('verdict: continue\n')
	expect(JSON.parse(json)).toEqual({ verdict: 'continue' })
})

test('delete passes the slug, repo path and --unstaged, and prints each copy removed', async () => {
	deleteMock.mockReturnValue([
		{ path: '/r/.git/repobuddy/checkpoints/a.md', how: 'rm' },
		{ path: '/r/.agents/repobuddy/checkpoints/a.md', how: 'git rm' },
	])
	await main(['delete', 'a', '../other', '--unstaged'])
	expect(deleteMock).toHaveBeenCalledWith({ slug: 'a', repoPath: '../other', unstaged: true })
	expect(stdout.join('')).toBe(
		'removed /r/.git/repobuddy/checkpoints/a.md\ngit rm /r/.agents/repobuddy/checkpoints/a.md\n',
	)
})

test('complete marks the checkpoint and prints its path', async () => {
	completeMock.mockReturnValue({ path: '/r/topic.md', at: '2026-12-24T10:00:00Z' })

	await main(['complete', 'topic', '/r', '--resumed-at', 't1', '--force'])

	expect(completeMock).toHaveBeenCalledWith({ slug: 'topic', repoPath: '/r', resumedAt: 't1', force: true })
	expect(stdout.join('')).toBe('completed /r/topic.md\n')
})

test.each([[['complete']], [['complete', 'a', 'b', 'c']], [['complete', 'a', '--resumed-at']], [['complete', '--x']]])(
	'%j is bad usage',
	async (argv) => {
		await expect(main(argv)).rejects.toThrow('exit:2')
		expect(completeMock).not.toHaveBeenCalled()
	},
)

test('write takes a --continues for each checkpoint carried on', async () => {
	writeMock.mockReturnValue('/r/new.md')

	await main(['write', 'new', '--continues', 'a', '--continues', 'b'], () => 'text')

	expect(writeMock).toHaveBeenCalledWith(expect.objectContaining({ continues: ['a', 'b'] }))
})

test('write --continues needs a slug', async () => {
	await expect(main(['write', 'new', '--continues'], () => 'text')).rejects.toThrow('exit:2')
})

test('prune passes its flags through and prints the result', async () => {
	pruneMock.mockReturnValue({ completed: [] })

	await main(['prune', '/r', '--dry-run', '--yes', '--only', 'a', '--only', 'b'])

	expect(pruneMock).toHaveBeenCalledWith({ repoPath: '/r', yes: true, dryRun: true, only: ['a', 'b'] })
	expect(stdout.join('')).toBe('pruned\n')
})

test('prune deletes nothing unless asked, and prints JSON with --json', async () => {
	pruneMock.mockReturnValue({ completed: [] })

	await main(['prune', '--json'])

	expect(pruneMock).toHaveBeenCalledWith({ repoPath: undefined, yes: false, dryRun: false })
	expect(JSON.parse(stdout.join(''))).toEqual({ completed: [] })
})

test.each([[['prune', 'a', 'b']], [['prune', '--only']], [['prune', '--force']]])('%j is bad usage', async (argv) => {
	await expect(main(argv)).rejects.toThrow('exit:2')
	expect(pruneMock).not.toHaveBeenCalled()
})

test('show prints the path and the whole checkpoint', async () => {
	showMock.mockReturnValue({ path: '/r/topic.md', content: '# Topic\n' })

	await main(['show', 'topic', '/r'])

	expect(showMock).toHaveBeenCalledWith({ target: 'topic', repoPath: '/r' })
	expect(stdout.join('')).toBe('path: /r/topic.md\n\n# Topic\n')
})

test('show of an unknown checkpoint exits non-zero with the reason', async () => {
	showMock.mockImplementation(() => {
		throw new InvalidCheckpointError('no checkpoint none')
	})

	await expect(main(['show', 'none'])).rejects.toThrow('exit:2')
	expect(stderr.join('')).toContain('no checkpoint none')
})

test.each([[['show']], [['show', 'a', 'b', 'c']], [['show', '--x']]])('%j is bad usage', async (argv) => {
	await expect(main(argv)).rejects.toThrow('exit:2')
	expect(showMock).not.toHaveBeenCalled()
})

test('bare passes the judgments of the session and prints the answer', async () => {
	bareMock.mockReturnValue({ do: 'save' })
	await main(['bare', '--fresh', '--unsaved', '--strayed', '--mine', 'a', '--mine', 'b'])
	expect(bareMock).toHaveBeenCalledWith({ fresh: true, unsaved: true, strayed: true, mine: ['a', 'b'] })
	expect(stdout.join('')).toBe('do: save\n')
})

test.each([
	[['started'], {}],
	[['started', '--session', 's1'], { session: 's1' }],
])('%j prints what the session started', async (argv, options) => {
	startedMock.mockReturnValue({ items: [] })
	await main(argv)
	expect(startedMock).toHaveBeenCalledWith(options)
	expect(stdout.join('')).toBe('started\n')
})

test.each([[['started', '--nope']], [['started', '--session']], [['started', '--session', 's', 'x']]])(
	'rejects %j with exit 2',
	async (argv) => {
		await expect(main(argv)).rejects.toThrow('exit:2')
	},
)

test('consolidate names the slug it consolidated', async () => {
	consolidateMock.mockReturnValue({})
	await main(['consolidate', 'a'])
	expect(consolidateMock).toHaveBeenCalledWith({ slug: 'a' })
	expect(stdout.join('')).toBe('consolidated a\n')
})

test('handoff prints the move lines of the harness', async () => {
	await main(['handoff', 'a', '/r', '--harness', 'grok'])
	expect(stdout.join('')).toBe("run: grok --cwd /r '<command> resume a'\n")
})

test('complete --ask-delete prints the question whether to delete', async () => {
	completeMock.mockReturnValue({ path: '/p', at: 't' })
	await main(['complete', 'a', '--ask-delete'])
	expect(stdout.join('')).toContain('ask: Delete the completed checkpoint a?')
})

test.each([
	[['bare', '--mine']],
	[['bare', '--nope']],
	[['consolidate']],
	[['consolidate', 'a', 'b']],
	[['handoff', 'a', '--harness', 'h']],
	[['handoff', 'a', '/r', 'x', '--harness', 'h']],
])('rejects %j with exit 2', async (argv) => {
	await expect(main(argv)).rejects.toThrow('exit:2')
})
