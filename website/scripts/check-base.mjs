// Ported from repobuddy/visual-testing (apps/website/scripts/check-base.mjs) by way of cyber-uni/cyber-agentkit (apps/web).
// Fails if any href/src in the built HTML, or any redirect page's target, starts with the production base
// without the expected prefix. Usage: node scripts/check-base.mjs [expected-base] [dist-dir]; the expected
// base defaults to SITE_BASE.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { PRODUCTION_BASE as production } from './rewrite-base.mjs'

const expected = process.argv[2] ?? process.env.SITE_BASE
const dist = process.argv[3] ?? 'dist'
if (!expected?.startsWith(production) || !expected.endsWith('/')) {
	throw new Error(`Pass the expected base, e.g. ${production}pr-preview/pr-1/, or set SITE_BASE`)
}

const files = []
const walk = (dir) => {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const path = join(dir, entry.name)
		if (entry.isDirectory()) walk(path)
		else if (path.endsWith('.html')) files.push(path)
	}
}
walk(dist)

const bad = []
let checked = 0
for (const file of files) {
	const html = readFileSync(file, 'utf8')
	// href and src attributes, and the target of a redirect page's `<meta http-equiv="refresh">`.
	const urls = [
		...[...html.matchAll(/\b(?:href|src)=(["'])(\/[^"']*)\1/g)].map((m) => m[2]),
		...[...html.matchAll(/content=(["'])\d+;\s*url=(\/[^"']*)\1/gi)].map((m) => m[2]),
	]
	for (const url of urls) {
		checked++
		if (url.startsWith(production) && !url.startsWith(expected)) bad.push(`${file}: ${url}`)
	}
}
if (bad.length) {
	process.stderr.write(`${bad.length} URL(s) missing the ${expected} prefix:\n${bad.join('\n')}\n`)
	process.exit(1)
}
process.stdout.write(`OK: ${checked} root-relative URLs in ${files.length} HTML files all use ${expected}\n`)
