// @ts-check
// Run after `astro build`: fails when the built site leaves a page out of its llms.txt outputs. Every source page
// needs a `.md` in the output, a line in the output's llms.txt, and the discovery links in its HTML.
// Usage: node scripts/check-llms-output.mjs [dist-dir]
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { collectPages } from './generate-llms-txt.mjs'

const dist = process.argv[2] ?? 'dist'
const pages = collectPages()
const errors = []

const llmsPath = join(dist, 'llms.txt')
const llms = existsSync(llmsPath) ? readFileSync(llmsPath, 'utf8') : ''
if (!llms) errors.push('llms.txt: not in the build output')

for (const page of pages) {
	const md = `${page.id}.md`
	if (!existsSync(join(dist, md))) errors.push(`${md}: no markdown copy in the build output`)
	const line = llms.split('\n').find((l) => l.includes(`/${md})`))
	if (!line) errors.push(`${md}: not linked from llms.txt`)
	else if (!/\): \S/.test(line)) errors.push(`${md}: its llms.txt line has no description`)
	const htmlPath = join(dist, page.id, 'index.html')
	if (!existsSync(htmlPath)) errors.push(`${page.id}/index.html: not in the build output`)
	else {
		const html = readFileSync(htmlPath, 'utf8')
		if (!/rel="alternate"[^>]*type="text\/markdown"/.test(html))
			errors.push(`${page.id}: no rel="alternate" markdown link`)
		if (!/rel="describedby"[^>]*llms\.txt/.test(html)) errors.push(`${page.id}: no rel="describedby" llms.txt link`)
	}
}

if (errors.length) {
	console.error(`The build output is missing llms.txt pieces:\n- ${errors.join('\n- ')}`)
	process.exit(1)
}
console.log(`llms.txt output: ${pages.length} pages, each with a .md, an index line, and discovery links`)
