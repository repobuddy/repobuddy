import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import {
	collectPages,
	generate,
	readSkillDescription,
	SECTIONS,
	SITE,
	skillDescriptionErrors,
} from './generate-llms-txt.mjs'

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
	assert.ok(text.includes(`[Overview](${SITE}/${folder}.md): The overview.`))
	assert.ok(text.includes(`[Quoted](${SITE}/${folder}/a.md): About a.`))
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

/** @param {string} description */
const skill = (description) => `---\nname: x\ndescription: ${description}\n---\n`

/** A skills folder with one skill, `zz-new`, and a docs folder holding its page. */
function skillSetup(skillDescription, pageDescription) {
	const skills = docs({ 'zz-new/SKILL.md': skill(skillDescription) })
	const pagesDir = docs({ 'skills/zz-new.md': page('zz-new', pageDescription) })
	const pages = collectPages(pagesDir)
	return { skills, pages, text: generate(pagesDir) }
}

test('a docs page description that differs from SKILL.md is an error naming both', () => {
	const { skills, pages, text } = skillSetup('Does the thing.', 'Does a thing.')
	const errors = skillDescriptionErrors(pages, text, skills)
	assert.equal(errors.length, 1)
	assert.match(errors[0] ?? '', /skills\/zz-new: the docs page description differs/)
	assert.match(errors[0] ?? '', /Does the thing\./)
	assert.match(errors[0] ?? '', /Does a thing\./)
})

test('agreeing descriptions pass', () => {
	const { skills, pages, text } = skillSetup('Does the thing.', 'Does the thing.')
	assert.deepEqual(skillDescriptionErrors(pages, text, skills), [])
})

test('a skill with no docs page is an error', () => {
	const skills = docs({ 'zz-new/SKILL.md': skill('Does the thing.') })
	const errors = skillDescriptionErrors(collectPages(docs({ [`${folder}/a.md`]: page() })), '', skills)
	assert.match(errors[0] ?? '', /skills\/zz-new: the skill has no docs page/)
})

test('a quoted SKILL.md description is unquoted', () => {
	assert.equal(readSkillDescription(skill('"Say \\"hi\\" now."'), 'x'), 'Say "hi" now.')
})
