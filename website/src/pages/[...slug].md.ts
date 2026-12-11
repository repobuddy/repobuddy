import { getCollection } from 'astro:content'
import type { APIRoute, GetStaticPaths } from 'astro'
import { normalizeBase, PRODUCTION_BASE, rewriteBase } from '../../scripts/rewrite-base.mjs'

// The markdown copy of each docs page, served at `<page>.md` beside its HTML. `scripts/generate-llms-txt.mjs`
// links these from llms.txt. A page with no `.md` source (the home page is MDX) has no copy.
export const getStaticPaths: GetStaticPaths = async () => {
	const pages = await getCollection('docs', (entry) => entry.filePath?.endsWith('.md'))
	return pages.map((entry) => ({ params: { slug: entry.id }, props: { entry } }))
}

const base = normalizeBase(import.meta.env.BASE_URL)

// A bare file has no site around it: make root-relative links absolute. Content hard-codes the production base,
// so follow this build's base first, as `rewriteBasePlugin` does for the HTML.
const absolutize = (body: string, site: URL) =>
	body.replace(
		/(\]\()(\/[^)\s]*)/g,
		(_, open: string, path: string) => `${open}${new URL(rewriteBase(path, PRODUCTION_BASE, base), site).href}`,
	)

export const GET: APIRoute = ({ props, site }) => {
	const { entry } = props as { entry: Awaited<ReturnType<typeof getCollection<'docs'>>>[number] }
	const { title, description } = entry.data
	const body = absolutize(entry.body ?? '', site ?? new URL('https://repobuddy.github.io'))
	return new Response(`# ${title}\n\n> ${description}\n\n${body.trim()}\n`, {
		headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
	})
}
