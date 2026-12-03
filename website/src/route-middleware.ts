import { defineRouteMiddleware } from '@astrojs/starlight/route-data'
import { normalizeBase, PRODUCTION_BASE, rewriteBase } from '../scripts/rewrite-base.mjs'

// Frontmatter never passes through the Markdown pipeline, so `rewriteBasePlugin` does not reach the hero
// action links of the home page, and Starlight uses them as written. Point them at this build's base too.
const base = normalizeBase(import.meta.env.BASE_URL)

export const onRequest = defineRouteMiddleware((context) => {
	const actions = context.locals.starlightRoute.entry.data.hero?.actions
	if (!actions || base === PRODUCTION_BASE) return
	for (const action of actions) {
		// The entry data is shared between renders; rewrite each link once.
		if (!action.link.startsWith(base)) action.link = rewriteBase(action.link, PRODUCTION_BASE, base)
	}
})
