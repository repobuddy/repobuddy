import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { collectPages, generate, SECTIONS, SITE } from './generate-llms-txt.mjs'

/** @param {Record<string, string>} files */
function docs(files) {
	const dir = mkdtempSync(join(tmpdir(), 'llms-'))
	for (const [rel, text] of Object.entries(files)) {
		mkdirSync(join(dir, rel, '..'), { recursive: true })
		writeFileSync(join(dir, rel), text)
	}
	return dir
}
const page = (title = 'T', description = 'D') => `---\ntitle: ${title}\ndescription: ${description}\n---\nbody\n`
const folder = Object.keys(SECTIONS)[0] ?? ''

test('indexes each page with a link to its markdown copy', () => {
	const dir = docs({
		[`${folder}/index.md`]: page('Overview', 'The overview.'),
		[`${folder}/a.md`]: page("'Quoted'", 'About a.'),
	})
	const text = generate(dir)
	assert.match(text, new RegExp(`\\[Overview\\]\\(${SITE}/${folder}\\.md\\): The overview\\.`))
	assert.match(text, new RegExp(`\\[Quoted\\]\\(${SITE}/${folder}/a\\.md\\): About a\\.`))
})

test('a folder missing from the section table is an error', () => {
	const dir = docs({ 'unmapped/a.md': page() })
	assert.throws(() => collectPages(dir), /unmapped\/a\.md: folder "unmapped" is not in SECTIONS/)
})

test('a page with no description is an error', () => {
	const dir = docs({ [`${folder}/a.md`]: '---\ntitle: T\n---\n' })
	assert.throws(() => collectPages(dir), /no description/)
})

test('an MDX page other than the home page is an error', () => {
	const dir = docs({ [`${folder}/a.mdx`]: page(), 'index.mdx': page() })
	assert.throws(() => collectPages(dir), /a\.mdx: not a \.md page/)
})
