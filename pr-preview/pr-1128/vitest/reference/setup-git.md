# @repobuddy/vitest/setup/git

> A Vitest setup file that isolates the git calls in your tests from the developer's git config and environment.

`@repobuddy/vitest/setup/git` is a setup file that makes the git calls in your tests behave the same on every
machine. No preset adds it.

## Usage

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config'
import { nodeTestPreset } from '@repobuddy/vitest/config/node'

export default defineConfig({
	plugins: [nodeTestPreset()],
	test: { setupFiles: ['@repobuddy/vitest/setup/git'] },
})
```

The file exports nothing. It changes `process.env`, so it applies to the git calls your tests make and to the
processes they start with that environment.

## Options

None.

## What it does

| Behavior | How |
| --- | --- |
| Ignores the developer's global and system git config, ignore file, and attributes file | Points `GIT_CONFIG_GLOBAL` and `GIT_CONFIG_SYSTEM` at files it writes, and sets `GIT_ATTR_NOSYSTEM` |
| Ignores inherited git variables, such as `GIT_DIR` in a git hook | Removes every `GIT_*` variable except `GIT_EXEC_PATH` |
| Never opens an editor or asks for a password on the terminal | Sets `GIT_EDITOR` and `GIT_SEQUENCE_EDITOR` to `true`, and `GIT_TERMINAL_PROMPT` to `0` |
| Commits as `Test User <test@example.com>` | Sets `user.name` and `user.email` in the global config |
| Fails a commit that has no identity, instead of guessing one | Sets `user.useConfigOnly` in the system config |
| Creates repositories on `main` | Sets `init.defaultBranch` in the system config |

## Behavior

- A repository's own config still applies, so a fixture can set its own `user.name` or turn a setting on.
- Each test file gets new config files in the operating system's temporary folder, and they are removed after the
  file runs. `git config --global` in a test writes to that copy.
- Because it removes `GIT_*` variables, a `GIT_*` value you set in `test.env` or on the command line is removed too.
  Set it in the test or in a later setup file.
- A process you start with your own `env` option gets only what you pass. Spread `process.env` into it.
- It needs git 2.32 or later, which added `GIT_CONFIG_GLOBAL`.
- It runs in Node.js projects only, not in browser mode.

## Examples

Commit in a new repository:

```ts
import { execFileSync } from 'node:child_process'

it('commits with no user config', () => {
	const git = (...args: string[]) => execFileSync('git', args, { cwd })
	git('init')
	git('commit', '--allow-empty', '-m', 'first')
})
```

Check what happens without an identity. `git config --global --unset` changes the config for the rest of the test
file:

```ts
it('fails without a user name', () => {
	git('config', '--global', '--unset', 'user.name')

	expect(() => git('commit', '--allow-empty', '-m', 'first')).toThrow()
})
```

## Related

- [Reference](https://repobuddy.github.io/repobuddy/pr-preview/pr-1128/vitest/reference/)
- [Entry points](https://repobuddy.github.io/repobuddy/pr-preview/pr-1128/vitest/reference/entry-points/)
