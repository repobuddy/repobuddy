import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll } from 'vitest'

// A git hook exports variables such as `GIT_DIR` that point git at the real repository.
// `GIT_EXEC_PATH` only says where git itself is installed, so it stays.
for (const name of Object.keys(process.env)) {
	if (/^GIT_/i.test(name) && name.toUpperCase() !== 'GIT_EXEC_PATH') delete process.env[name]
}

const dir = mkdtempSync(join(tmpdir(), 'repobuddy-vitest-git-'))
const emptyFile = join(dir, 'empty')
const systemConfig = join(dir, 'system.gitconfig')
const globalConfig = join(dir, 'global.gitconfig')
const emptyValue = JSON.stringify(emptyFile.replace(/\\/g, '/'))

writeFileSync(emptyFile, '')
// `excludesFile` and `attributesFile` default to files in the home directory,
// which git reads even when it reads none of the developer's config.
writeFileSync(
	systemConfig,
	`[core]
	excludesFile = ${emptyValue}
	attributesFile = ${emptyValue}
[init]
	defaultBranch = main
[user]
	useConfigOnly = true
`,
)
// The identity is in the global config, not in `GIT_AUTHOR_*` variables,
// so that a repository's own `user.name` still wins and a test can remove it.
writeFileSync(
	globalConfig,
	`[user]
	name = Test User
	email = test@example.com
`,
)

Object.assign(process.env, {
	GIT_CONFIG_SYSTEM: systemConfig,
	GIT_CONFIG_GLOBAL: globalConfig,
	GIT_ATTR_NOSYSTEM: '1',
	GIT_EDITOR: 'true',
	GIT_SEQUENCE_EDITOR: 'true',
	GIT_TERMINAL_PROMPT: '0',
})

afterAll(() => rmSync(dir, { recursive: true, force: true }))
