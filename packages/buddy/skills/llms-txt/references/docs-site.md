# Docs site

Read this when the project is a docs site, or a library whose docs live on one. A site gets three outputs, not one:

1. **A per-page index**: `llms.txt`, one line per page, each linking that page's markdown copy.
2. **A markdown copy of each page**, served at `<page>.md` beside its HTML. An agent reads the page that answers its question, not the HTML around it. A page with no markdown form (interactive MDX) is described in the body, or linked to the plain data behind it.
3. **Discovery links**: `<link>` elements in each page's `<head>`.

Without the index, an agent pays one fetch per page to find the right one. Without the `.md` copies, it pays the HTML.

## Drive a plugin, or generate

A framework plugin is worth driving when it meets this bar: one index line per page, a per-page `.md`, and a failure on a page it cannot map. No plugin surveyed has a drift check, so the guards below apply on top of every one.

| Framework | Verdict | The skill adds |
| --- | --- | --- |
| Starlight | **Generate.** `starlight-llms-txt` 0.12.0 lists no pages and writes no `.md`. Write a generator over the content collection with a section table, plus a `[...slug].md.ts` endpoint. Add `starlight-llms-txt` only when a full file is asked for. | unmapped-page error; `--check` if the index is committed; discovery links |
| VitePress | **Drive** `vitepress-plugin-llms`: its index and `.md` meet the bar, and it writes the discovery links itself. | post-build check: one `.md` per source page, each indexed with a description |
| Docusaurus | **Drive** `@signalwire/docusaurus-plugin-llms-txt` with `onRouteError: 'throw'`, the only plugin with a fail-on-unmapped option. | discovery links; the package bundle if it is a library |
| Rspress | **Drive** the built-in SSG-MD, or `@rspress/plugin-llms`. Rspress recommends SSG-MD. | post-build count check |
| docmd | **Drive for the index, generate the `.md`.** The plugin writes no per-page `.md` and skips unreadable pages. | count check; `.md` endpoint |
| Other Astro | **Drive** `astro-llms-md` only with a count check, since it swallows errors. Otherwise generate as for Starlight. | count check |
| Next.js | **Drive** `next-with-text`. It fails the build on a generation error, though few projects use it. | discovery links |
| MkDocs | **Drive** `mkdocs-llmstxt`. Its sections are listed by hand in `mkdocs.yml`, so check that every page is listed. | coverage check of the hand list |
| TypeDoc (library API) | **Optional drive** of `typedoc-plugin-llms-txt` when the project already runs TypeDoc. It has no unmapped error and no drift check. | both guards |
| Hosted (Mintlify, GitBook, ReadMe, Fern) | **Do not generate.** The platform serves the files. | for a library, the package copy or bundle |

Verify a plugin's current behavior against its README before relying on this table: versions move. Unmapped-page behavior of `vitepress-plugin-llms`, `@rspress/plugin-llms`, and `docusaurus-plugin-llms` is not documented, which is why they get a count check.

## Guards on top of a plugin

Whoever writes the files, the build must fail when a page is missing from them. Run the guard after the build, against the built output:

- one `.md` in the output for each source page (a page the plugin folds into the index header, such as the home page, is the one named exception);
- each page linked from `llms.txt`, on a line that has a description. A plugin may list a page with no description and say nothing.

Pass the guard the same ignore list the plugin uses, so an intentional exclusion is not an error. A page that fails is fixed by mapping it, or by excluding it in both places.

```js
// check-llms-count.mjs, run after the build (VitePress shape)
const line = llms.split('\n').find((l) => l.includes(`/${rel})`))
if (!existsSync(join(out, rel))) errors.push(`${rel}: no .md in the build output`)
else if (!line) errors.push(`${rel}: not linked from llms.txt`)
else if (!/\): \S/.test(line)) errors.push(`${rel}: its llms.txt line has no description`)
```

Chain it in the site's `build` script (`vitepress build docs && node check-llms-count.mjs`), so every build runs it.

## Generate, for Starlight

Three files, after cyber-agentkit's [site build](https://github.com/cyber-uni/cyber-agentkit/pull/610):

- `generate-llms-txt.mjs`, in the site's scripts directory, walks `src/content/docs/`, reads each page's `title` and `description`, and writes `public/llms.txt`. A `SECTIONS` table maps each top-level folder to a heading. A folder missing from the table, or a page missing a title or description, exits non-zero. Run it first in the site's `build` script: `node generate-llms-txt.mjs && astro build`.
- `src/pages/[...slug].md.ts` is an Astro endpoint. `getStaticPaths` reads `getCollection('docs', (e) => e.filePath?.endsWith('.md'))` and `GET` returns `# title`, the description as a quote, then the page body, as `text/markdown`. Rewrite root-relative links in the body to absolute ones, since a bare file has no site around it.
- `src/route-middleware.ts` adds the discovery links (below), registered as `routeMiddleware` in the Starlight config.

Index links point at the `.md` copies, as `https://<site>/<base>/<id>.md`.

## Discovery links

GitHub Pages, which most sites in this ecosystem use, cannot set `Link:` headers, so use `<link>` elements in each page's head:

```html
<link rel="alternate" type="text/markdown" href="/base/guides/start.md" />
<link rel="describedby" type="text/plain" href="/base/llms.txt" title="llms.txt" />
```

Starlight: push both onto `head` in route middleware (`context.locals.starlightRoute.head`), with the page `id` and `import.meta.env.BASE_URL`. A global `head` entry in the config cannot carry a per-page `href`. VitePress: `vitepress-plugin-llms` already writes both; adding them in `transformHead` as well duplicates them. Mintlify's `rel="llms-txt"` is a vendor variant, not the standard.

## Drift check scope

`--check` compares a generated file with a committed copy, so it applies only when the file is committed or copied into a package. A file built fresh into the site output on every deploy has nothing to compare: it needs the unmapped-page error and the post-build guard, not `--check`. Do not add a check with nothing to compare.

## Full file

`llms-full.txt` and `llms-small.txt` are conventions outside the spec, not defaults. Produce one only when the user asks, or when a plugin already writes it, as `vitepress-plugin-llms` does. Never ship one in a package. A per-page `.md` for each page serves the same agent without loading every page for a one-page answer; cyber-agentkit and Fern both chose per-page files over a full file.
