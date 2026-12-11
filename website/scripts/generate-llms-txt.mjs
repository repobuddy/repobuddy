// @ts-check
// Writes public/llms.txt, the index of the documentation site, from the pages in src/content/docs/.
// Shape after cyber-uni/cyber-agentkit#610. The index links each page's markdown copy, which
// src/pages/[...slug].md.ts serves beside the HTML page.
//
//   node scripts/generate-llms-txt.mjs          write public/llms.txt
//   node scripts/generate-llms-txt.mjs --check  fail, naming the file, when it differs from what this would write
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
export const DOCS_DIR = join(root, 'src/content/docs')
export const OUTPUT = join(root, 'public/llms.txt')
export const SKILLS_DIR = join(root, '../packages/buddy/skills')

export const SITE = 'https://repobuddy.github.io/repobuddy'

/**
 * Maps each top-level folder of the docs to its section of the index, in index order. A folder that is not
 * here fails the build.
 * @type {Record<string, { heading: string, summary: string }>}
 */
export const SECTIONS = {
	repobuddy: {
		heading: 'repobuddy',
		summary: 'The `repobuddy` package: the `buddy` CLI and the agent plugin that ships with it.',
	},
	cli: { heading: 'buddy CLI', summary: 'The `buddy` commands, their options, and guides for using them.' },
	skills: {
		heading: 'Agent plugin skills',
		summary: 'One page per public skill of the repobuddy agent plugin, and how to install it.',
	},
	jest: { heading: '@repobuddy/jest', summary: 'Jest presets, config pieces, and API.' },
	vitest: { heading: '@repobuddy/vitest', summary: 'Vitest presets, config pieces, and API.' },
	biome: { heading: '@repobuddy/biome', summary: 'Biome configs and guides.' },
	typescript: { heading: '@repobuddy/typescript', summary: 'tsconfig presets and the CLI plugin.' },
	test: { heading: '@repobuddy/test', summary: 'Shared test helpers.' },
}

/**
 * Pages with no markdown form: interactive MDX that cannot be served as `.md`. The home page is described in the
 * file's body instead of listed.
 */
export const NO_MARKDOWN_FORM = new Set(['index.mdx'])

/** @param {string} dir @returns {string[]} */
function walk(dir) {
	return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name)
		return entry.isDirectory() ? walk(path) : [path]
	})
}

/**
 * Reads `title` and `description` from simple one-line frontmatter.
 * @param {string} source @param {string} file
 */
export function readFrontmatter(source, file) {
	const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source)
	if (!match) throw new Error(`${file}: no frontmatter`)
	/** @type {Record<string, string>} */
	const data = {}
	for (const line of (match[1] ?? '').split(/\r?\n/)) {
		const pair = /^(title|description):\s*(.*)$/.exec(line)
		if (!pair?.[1]) continue
		let value = (pair[2] ?? '').trim()
		if (/^(['"]).*\1$/.test(value)) value = value.slice(1, -1)
		data[pair[1]] = value
	}
	for (const key of ['title', 'description']) {
		if (!data[key]) throw new Error(`${file}: frontmatter has no ${key}; the index line needs one`)
	}
	return { title: /** @type {string} */ (data['title']), description: /** @type {string} */ (data['description']) }
}

/**
 * Every page under `docsDir`, as `{ id, title, description, section }`, in path order. Throws on a page the
 * section table does not cover, and on a page with no title or description.
 * @param {string} [docsDir]
 */
export function collectPages(docsDir = DOCS_DIR) {
	const pages = []
	const errors = []
	for (const path of walk(docsDir).sort()) {
		const rel = relative(docsDir, path).split('\\').join('/')
		if (NO_MARKDOWN_FORM.has(rel)) continue
		if (!rel.endsWith('.md')) {
			errors.push(`${rel}: not a .md page and not in NO_MARKDOWN_FORM`)
			continue
		}
		// Starlight serves `jest/index.md` at `jest`; the markdown copy follows.
		const id = rel.slice(0, -'.md'.length).replace(/\/index$/, '')
		const folder = rel.split('/')[0] ?? rel
		if (!rel.includes('/')) {
			errors.push(`${rel}: a top-level page has no section; add it to the section table or move it into a folder`)
			continue
		}
		if (!(folder in SECTIONS)) {
			errors.push(`${rel}: folder "${folder}" is not in SECTIONS (website/scripts/generate-llms-txt.mjs)`)
			continue
		}
		try {
			pages.push({ id, section: folder, ...readFrontmatter(readFileSync(path, 'utf8'), rel) })
		} catch (error) {
			errors.push(error instanceof Error ? error.message : String(error))
		}
	}
	if (errors.length) throw new Error(`llms.txt cannot be generated:\n- ${errors.join('\n- ')}`)
	// A section's overview page (`<folder>/index.md`) comes first; the rest keep path order.
	const first = (/** @type {{ id: string, section: string }} */ page) => (page.id === page.section ? 0 : 1)
	return pages.sort((a, b) => first(a) - first(b))
}

/**
 * Reads the `description` of a `SKILL.md`, plain or quoted.
 * @param {string} source @param {string} file
 */
export function readSkillDescription(source, file) {
	const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source)
	const line = /^description:\s*(.*)$/m.exec(match?.[1] ?? '')
	if (!line) throw new Error(`${file}: no description in the frontmatter`)
	let value = (line[1] ?? '').trim()
	if (/^(['"]).*\1$/.test(value)) value = value.slice(1, -1).replace(/\\(["\\])/g, '$1')
	return value
}

/**
 * The first sentence of a `SKILL.md` description: the terse summary a user sees in slash-command completion. The rest
 * is trigger text for the agent, such as "Say ..." or "Run it ...", and never has to appear on the docs page.
 * @param {string} description
 */
export function firstSentence(description) {
	return description.split(/(?<=[.!?])\s+/, 1)[0] ?? description
}

/**
 * Checks that each skill's docs page description starts with the first sentence of its `SKILL.md` description, and
 * that its line in the index does too, and returns one message per disagreement. The page may continue past that
 * sentence to expand it for readers. A skill with no page is an error too. The index line is rendered from the page,
 * so the three agree when the page starts with the sentence.
 * @param {ReturnType<typeof collectPages>} pages
 * @param {string} indexText
 * @param {string} [skillsDir]
 * @returns {string[]}
 */
export function skillDescriptionErrors(pages, indexText, skillsDir = SKILLS_DIR) {
	const errors = []
	const lines = indexText.split('\n')
	for (const entry of readdirSync(skillsDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
		const file = join(skillsDir, entry.name, 'SKILL.md')
		if (!entry.isDirectory() || !existsSync(file)) continue
		const name = entry.name
		const summary = firstSentence(readSkillDescription(readFileSync(file, 'utf8'), `${name}/SKILL.md`))
		const page = pages.find((p) => p.id === `skills/${name}`)
		if (!page) {
			errors.push(`skills/${name}: the skill has no docs page at skills/${name}.md`)
			continue
		}
		if (!page.description.startsWith(summary)) {
			errors.push(
				`skills/${name}: the docs page description does not start with the SKILL.md first sentence\n    SKILL.md: ${summary}\n    page:     ${page.description}`,
			)
		} else if (!lines.some((line) => line.includes(`/${page.id}.md): ${summary}`))) {
			errors.push(`skills/${name}: its llms.txt line does not start with the SKILL.md first sentence`)
		}
	}
	return errors
}

const url = (/** @type {string} */ id) => `${SITE}/${id}.md`

/** @param {ReturnType<typeof collectPages>} pages */
export function render(pages) {
	const lines = [
		'# repobuddy',
		'',
		'> Repository tooling for TypeScript projects: Jest, Vitest, Biome, and TypeScript presets, the `buddy` CLI, and an agent plugin of repository skills.',
		'',
		'repobuddy is a set of packages a repository installs on its own: `@repobuddy/jest`, `@repobuddy/vitest`, `@repobuddy/biome`, `@repobuddy/typescript`, and `@repobuddy/test`, plus the `repobuddy` package with the `buddy` CLI and the agent plugin. The home page, [repobuddy.github.io/repobuddy](https://repobuddy.github.io/repobuddy/), is interactive and has no markdown copy; every page below does.',
		'',
		'Each link goes to the markdown copy of a page. This file is generated by `website/scripts/generate-llms-txt.mjs` from the pages in `website/src/content/docs/`: edit the pages or that script, not this file.',
		'',
	]
	for (const [folder, section] of Object.entries(SECTIONS)) {
		const inSection = pages.filter((page) => page.section === folder)
		if (!inSection.length) continue
		lines.push(`## ${section.heading}`, '', section.summary, '')
		for (const page of inSection) lines.push(`- [${page.title}](${url(page.id)}): ${page.description}`)
		lines.push('')
	}
	return `${lines.join('\n').trimEnd()}\n`
}

export function generate(docsDir = DOCS_DIR) {
	return render(collectPages(docsDir))
}

/** Generates the index and fails when a skill's descriptions disagree. */
function generateChecked() {
	const pages = collectPages()
	const text = render(pages)
	const errors = skillDescriptionErrors(pages, text)
	if (errors.length) throw new Error(`skill descriptions disagree:\n- ${errors.join('\n- ')}`)
	return text
}

function main() {
	const mode = process.argv[2]
	try {
		const next = generateChecked()
		if (mode === '--check') {
			const current = existsSync(OUTPUT) ? readFileSync(OUTPUT, 'utf8') : undefined
			if (current !== next) {
				console.error(`${relative(process.cwd(), OUTPUT)} is out of date. Run: pnpm --filter website llms`)
				process.exit(1)
			}
			console.log(`${relative(process.cwd(), OUTPUT)} is up to date`)
		} else {
			writeFileSync(OUTPUT, next)
			console.log(`wrote ${relative(process.cwd(), OUTPUT)}`)
		}
	} catch (error) {
		console.error(error instanceof Error ? error.message : error)
		process.exit(1)
	}
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main()
