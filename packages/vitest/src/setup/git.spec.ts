import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'

// A hostile developer machine, built before the setup file under test is imported.
const root = mkdtempSync(join(tmpdir(), 'git-setup-spec-'))
const marker = join(root, 'editor-called')
const home = join(root, 'home')
const realRepo = join(root, 'real')

const posix = (path: string) => path.replace(/\\/g, '/')
const recorder = join(root, 'editor.cjs')
writeFileSync(recorder, `require('node:fs').writeFileSync(${JSON.stringify(marker)}, '')`)
const editor = `"${posix(process.execPath)}" "${posix(recorder)}"`

const hostileConfig = join(home, '.gitconfig')
mkdirSync(join(home, '.config', 'git'), { recursive: true })
writeFileSync(join(home, '.config', 'git', 'ignore'), '*.txt\n')
writeFileSync(
	hostileConfig,
	`[user]
	name = Developer
	email = developer@example.com
[commit]
	gpgsign = true
[tag]
	gpgSign = true
	forceSignAnnotated = true
[gpg]
	program = git-setup-spec-no-such-gpg
[core]
	editor = ${JSON.stringify(editor)}
[sequence]
	editor = ${JSON.stringify(editor)}
[init]
	defaultBranch = trunk
`,
)

execFileSync('git', ['init', '-q', realRepo], { env: { PATH: process.env['PATH'], HOME: home } })

vi.stubEnv('HOME', home)
vi.stubEnv('XDG_CONFIG_HOME', join(home, '.config'))
const inherited = {
	GIT_DIR: join(realRepo, '.git'),
	GIT_WORK_TREE: realRepo,
	GIT_INDEX_FILE: join(realRepo, '.git', 'index'),
	GIT_CONFIG_COUNT: '1',
	GIT_CONFIG_KEY_0: 'commit.gpgsign',
	GIT_CONFIG_VALUE_0: 'true',
	GIT_CONFIG_PARAMETERS: "'tag.gpgsign'='true'",
	GIT_CONFIG_NOSYSTEM: '1',
	GIT_CONFIG_GLOBAL: hostileConfig,
	GIT_EDITOR: editor,
	GIT_SEQUENCE_EDITOR: editor,
	GIT_AUTHOR_NAME: 'Developer',
	GIT_COMMITTER_NAME: 'Developer',
}
Object.assign(process.env, inherited)

await import('./git.ts')

let cwd: string

const git = (...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: 'pipe' }).trim()

function commit(file = 'file.txt') {
	writeFileSync(join(cwd, file), file)
	git('add', file)
	git('commit', '-q', '-m', file)
}

beforeEach(() => {
	cwd = mkdtempSync(join(root, 'repo-'))
	git('init', '-q')
})

afterAll(() => {
	vi.unstubAllEnvs()
	rmSync(root, { recursive: true, force: true })
})

describe('developer config', () => {
	it('does not sign commits or tags', () => {
		commit()
		git('tag', 'light')
		git('tag', '-a', '-m', 'annotated', 'annotated')

		expect(git('cat-file', '-t', 'light')).toBe('commit')
		expect(git('cat-file', '-p', 'annotated')).not.toContain('SIGNATURE')
	})

	it('does not ignore files listed in the home directory', () => {
		commit('file.txt')

		expect(git('ls-files')).toBe('file.txt')
	})

	it('creates new repositories with main as the default branch', () => {
		expect(git('symbolic-ref', '--short', 'HEAD')).toBe('main')
	})

	it('applies to the processes a test starts', () => {
		const script = `process.stdout.write(require('node:child_process').execFileSync('git', ['config', '--list']))`
		const config = execFileSync(process.execPath, ['-e', script], { cwd, encoding: 'utf8' })

		expect(config).toContain('user.name=Test User')
		expect(config).not.toContain('gpgsign')
	})
})

describe('editor', () => {
	it('is never opened by a commit, tag, or rebase', () => {
		commit('one.txt')
		commit('two.txt')

		expect(() => git('commit', '--allow-empty')).toThrow(/empty commit message/)
		expect(() => git('tag', '-a', 'annotated')).toThrow(/no tag message/)
		git('rebase', '-i', 'HEAD~1')

		expect(existsSync(marker)).toBe(false)
	})
})

describe('inherited git variables', () => {
	it('are removed', () => {
		for (const name of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_CONFIG_COUNT', 'GIT_CONFIG_PARAMETERS']) {
			expect(process.env[name]).toBeUndefined()
		}
		expect(process.env['GIT_CONFIG_NOSYSTEM']).toBeUndefined()
		expect(process.env['GIT_AUTHOR_NAME']).toBeUndefined()
	})

	it('do not point git at the repository they name', () => {
		commit()

		expect(() => git('-C', realRepo, 'rev-parse', '--verify', 'HEAD')).toThrow()
		expect(git('rev-parse', '--verify', 'HEAD')).toMatch(/^[0-9a-f]+$/)
	})
})

describe('identity', () => {
	it('lets a commit succeed with no user config', () => {
		commit()

		expect(git('log', '-1', '--format=%an <%ae> %cn <%ce>')).toBe(
			'Test User <test@example.com> Test User <test@example.com>',
		)
	})

	it(`gives way to the repository's own config`, () => {
		git('config', 'user.name', 'Fixture')
		commit()

		expect(git('log', '-1', '--format=%an %cn')).toBe('Fixture Fixture')
	})

	it('can be removed for one test by replacing the global config', () => {
		const provided = process.env['GIT_CONFIG_GLOBAL']
		onTestFinished(() => void vi.stubEnv('GIT_CONFIG_GLOBAL', provided))
		vi.stubEnv('GIT_CONFIG_GLOBAL', join(root, 'no-such-config'))
		vi.stubEnv('EMAIL', 'developer@example.com')

		expect(() => commit()).toThrow(/auto-detection is disabled/)
	})

	it('can be unset with git config', () => {
		git('config', '--global', '--unset', 'user.name')

		expect(() => commit()).toThrow(/auto-detection is disabled/)
	})
})
