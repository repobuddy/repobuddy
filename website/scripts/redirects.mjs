// @ts-check
// Ported from repobuddy/visual-testing (apps/website/scripts/redirects.mjs) by way of cyber-uni/cyber-agentkit (apps/web).
//
// Turns the page map into the Astro `redirects` option. Astro matches the keys relative to the site base but
// writes the destination as given, so the destination gets the base here; a preview's redirects then stay
// inside the preview.

/**
 * One entry per moved page. `from` and `to` are page slugs without the base and without slashes at either
 * end, such as `reference/jest`; `''` is the home page. `to` may end in a `#fragment`, or be an `https://` URL for a
 * page that moved to another site, written as given. Never remove an entry: other sites and readmes link the old URLs.
 * @type {ReadonlyArray<{ from: string, to: string }>}
 */
const PAGE_MAP = [
	// The per-package pages from #763 moved into one section per package.
	{ from: 'reference/packages', to: '' },
	{ from: 'reference/biome', to: 'biome' },
	{ from: 'reference/jest', to: 'jest' },
	{ from: 'reference/vitest', to: 'vitest' },
	{ from: 'reference/typescript', to: 'typescript' },
	{ from: 'reference/test', to: 'test' },
	{ from: 'reference/repobuddy', to: 'repobuddy' },
	// The Getting started section was removed; each package's overview carries its own install steps.
	{ from: 'guides/getting-started', to: '' },
	// The Packages and Compatibility pages were folded into the home page and each package's overview.
	{ from: 'packages', to: '' },
	{ from: 'compatibility', to: '' },
	// The tracker skills moved to the project-tracker plugin (#1016).
	{ from: 'skills/epic', to: 'https://cyber-uni.github.io/project-tracker/skills/epic/' },
	{ from: 'skills/initiative', to: 'https://cyber-uni.github.io/project-tracker/skills/initiative/' },
	{ from: 'skills/issue', to: 'https://cyber-uni.github.io/project-tracker/skills/issue/' },
	{ from: 'skills/project-tracker', to: 'https://cyber-uni.github.io/project-tracker/skills/project-tracker/' },
]

/** @param {string} to */
const isExternal = (to) => to.startsWith('https://')

/** @param {string} slug */
const toPath = (slug) => (slug === '' ? '/' : `/${slug}/`)

/**
 * Reject entries that would redirect more than the page they name: a slug is one literal page, `from` appears
 * once and differs from its `to`, and a `to` is not itself a `from`.
 * @param {ReadonlyArray<{ from: string, to: string }>} map
 */
function validatePageMap(map) {
	const problems = []
	const froms = new Set()
	for (const { from, to } of map) {
		const external = isExternal(to)
		const [page = '', fragment] = external ? [to] : to.split('#', 2)
		for (const [name, slug] of external
			? [['from', from]]
			: [
					['from', from],
					['to', page],
				]) {
			if (typeof slug !== 'string' || slug.startsWith('/') || slug.endsWith('/')) {
				problems.push(`${name} "${slug}": use a slug without a leading or trailing slash`)
			} else if (/[*?#[\]{}]|\.\./.test(slug)) {
				problems.push(`${name} "${slug}": a slug is one literal page, no wildcard, query, fragment or "..".`)
			}
		}
		if (fragment !== undefined && !/^[\w-]+$/.test(fragment)) problems.push(`to "${to}": invalid fragment`)
		if (from === page) problems.push(`"${from}" redirects to itself`)
		if (froms.has(from)) problems.push(`"${from}" appears more than once`)
		froms.add(from)
	}
	for (const { from, to } of map) {
		if (froms.has(to.split('#')[0])) problems.push(`"${from}" redirects to "${to}", which is itself redirected`)
	}
	if (problems.length) throw new Error(`Invalid page map:\n${problems.join('\n')}`)
}

/**
 * The value for Astro's `redirects` option. `base` starts and ends with a slash.
 * @param {ReadonlyArray<{ from: string, to: string }>} [map]
 * @param {string} [base]
 * @returns {Record<string, string>}
 */
export function buildRedirects(map = PAGE_MAP, base = '/') {
	validatePageMap(map)
	return Object.fromEntries(
		map.map(({ from, to }) => {
			if (isExternal(to)) return [toPath(from), to]
			const [page = '', fragment] = to.split('#', 2)
			return [toPath(from), `${base}${toPath(page).slice(1)}${fragment ? `#${fragment}` : ''}`]
		}),
	)
}
