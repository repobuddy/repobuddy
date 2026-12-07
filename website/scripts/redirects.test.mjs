import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { buildRedirects } from './redirects.mjs'

const map = [
	{ from: 'reference/jest', to: 'jest' },
	{ from: 'packages', to: '' },
	{ from: 'reference/vitest', to: 'vitest/guides/browser-tests#setup' },
]

describe('buildRedirects', () => {
	it('prefixes the destination with the base', () => {
		assert.deepEqual(buildRedirects(map, '/repobuddy/pr-preview/pr-9/'), {
			'/reference/jest/': '/repobuddy/pr-preview/pr-9/jest/',
			'/packages/': '/repobuddy/pr-preview/pr-9/',
			'/reference/vitest/': '/repobuddy/pr-preview/pr-9/vitest/guides/browser-tests/#setup',
		})
	})
	it('rejects a chain, a duplicate, and a slash', () => {
		assert.throws(
			() =>
				buildRedirects([
					{ from: 'a', to: 'b' },
					{ from: 'b', to: 'c' },
				]),
			/itself redirected/,
		)
		assert.throws(
			() =>
				buildRedirects([
					{ from: 'a', to: 'b' },
					{ from: 'a', to: 'c' },
				]),
			/more than once/,
		)
		assert.throws(() => buildRedirects([{ from: '/a', to: 'b' }]), /leading or trailing slash/)
	})
	it('keeps the production destinations of the page map', () => {
		const redirects = buildRedirects(undefined, '/repobuddy/')
		assert.equal(redirects['/reference/packages/'], '/repobuddy/')
		assert.equal(redirects['/reference/repobuddy/'], '/repobuddy/repobuddy/')
	})
	it('writes an https destination as given, without the base', () => {
		assert.deepEqual(
			buildRedirects([{ from: 'skills/issue', to: 'https://example.com/skills/issue/' }], '/repobuddy/'),
			{
				'/skills/issue/': 'https://example.com/skills/issue/',
			},
		)
		assert.equal(
			buildRedirects(undefined, '/repobuddy/')['/skills/epic/'],
			'https://cyber-uni.github.io/project-tracker/skills/epic/',
		)
	})
	it('is empty for an empty map', () => {
		assert.deepEqual(buildRedirects([], '/repobuddy/'), {})
	})
})
