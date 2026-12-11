import { defineRouteMiddleware, type StarlightRouteData } from '@astrojs/starlight/route-data'
import { normalizeBase, PRODUCTION_BASE, rewriteBase } from '../scripts/rewrite-base.mjs'

// Frontmatter never passes through the Markdown pipeline, so `rewriteBasePlugin` does not reach the hero
// action links of the home page, and Starlight uses them as written. Point them at this build's base too.
const base = normalizeBase(import.meta.env.BASE_URL)

// GitHub Pages cannot set `Link:` headers, so point agents at the page's markdown copy and at llms.txt with
// `<link>` elements. The home page is MDX and has no markdown copy.
function addDiscoveryLinks(route: StarlightRouteData) {
	const { id, entry } = route
	const head = route.head
	if (entry.filePath?.endsWith('.md')) {
		head.push({
			tag: 'link',
			attrs: { rel: 'alternate', type: 'text/markdown', href: `${base}${id.replace(/\/$/, '')}.md` },
		})
	}
	head.push({
		tag: 'link',
		attrs: { rel: 'describedby', type: 'text/plain', href: `${base}llms.txt`, title: 'llms.txt' },
	})
}

export const onRequest = defineRouteMiddleware((context) => {
	addDiscoveryLinks(context.locals.starlightRoute)
	const actions = context.locals.starlightRoute.entry.data.hero?.actions
	if (!actions || base === PRODUCTION_BASE) return
	for (const action of actions) {
		// The entry data is shared between renders; rewrite each link once.
		if (!action.link.startsWith(base)) action.link = rewriteBase(action.link, PRODUCTION_BASE, base)
	}
})
