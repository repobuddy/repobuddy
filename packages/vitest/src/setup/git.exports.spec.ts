// Imports the built entry by its package name, so run `pnpm build` first.
import '@repobuddy/vitest/setup/git'
import { expect, it } from 'vitest'

it('resolves through the package exports', () => {
	expect(import.meta.resolve('@repobuddy/vitest/setup/git')).toMatch(/\/esm\/setup\/git\.js$/)
	expect(process.env['GIT_CONFIG_GLOBAL']).toMatch(/repobuddy-vitest-git-/)
})
