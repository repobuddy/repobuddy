// @ts-check
// Ported from repobuddy/visual-testing (apps/website/src/plugins/rewrite-base.ts) by way of cyber-uni/cyber-agentkit (apps/web).
//
// Starlight does not rewrite links inside content, so Markdown, MDX and the generator scripts hard-code the
// production base (`/repobuddy/...`). When the site is built under another base, such as a PR preview at
// `/repobuddy/pr-preview/pr-12/`, `rewriteBasePlugin`, a Sätteri mdast plugin (Astro 7's default Markdown
// processor), rewrites link and image URLs, link and image definitions, and `href`/`src` attributes on MDX
// components that start with the production base. Frontmatter values, such as `hero.actions[].link`, never
// pass through the Markdown pipeline; `src/route-middleware.ts` rewrites those.

export const PRODUCTION_BASE = '/repobuddy/'

const URL_ATTRIBUTES = new Set(['href', 'src'])

/**
 * A base path with a leading and a trailing slash. Any of `/x`, `/x/`, `x`, `''` is accepted.
 * @param {string | undefined} base
 */
export function normalizeBase(base) {
	const trimmed = (base ?? '').replace(/^\/+|\/+$/g, '')
	return trimmed ? `/${trimmed}/` : '/'
}

/**
 * Rewrites `from` (a base starting and ending with `/`) at the start of `url` to `to`. Other URLs are returned
 * unchanged.
 * @param {string} url
 * @param {string} from
 * @param {string} to
 */
export function rewriteBase(url, from, to) {
	if (from === to) return url
	if (url === from.slice(0, -1)) return to.slice(0, -1) || '/'
	if (url.startsWith(from)) return to + url.slice(from.length)
	return url
}

/**
 * @param {{ from?: string, to: string }} options
 */
export function rewriteBasePlugin(options) {
	const from = options.from ?? PRODUCTION_BASE
	const to = options.to

	/** @param {any} node @param {any} ctx */
	const url = (node, ctx) => {
		if (typeof node.url !== 'string') return
		const next = rewriteBase(node.url, from, to)
		if (next !== node.url) ctx.setProperty(node, 'url', next)
	}
	/** @param {any} node @param {any} ctx */
	const jsx = (node, ctx) => {
		/** @type {any[]} */
		const attributes = node.attributes ?? []
		let changed = false
		const next = attributes.map((attr) => {
			if (
				attr.type !== 'mdxJsxAttribute' ||
				!attr.name ||
				!URL_ATTRIBUTES.has(attr.name) ||
				typeof attr.value !== 'string'
			)
				return attr
			const value = rewriteBase(attr.value, from, to)
			if (value === attr.value) return attr
			changed = true
			return { ...attr, value }
		})
		// MDX JSX attributes cannot be set in place; swap in a copy of the node.
		if (changed) ctx.replaceNode(node, { ...node, attributes: next })
	}

	return {
		name: 'rewrite-base',
		link: url,
		image: url,
		definition: url,
		mdxJsxFlowElement: jsx,
		mdxJsxTextElement: jsx,
	}
}
