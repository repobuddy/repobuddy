# Documentation site

`website/` (Astro + Starlight), served at `https://repobuddy.github.io/repobuddy/`.

- The sidebar is declared explicitly in `website/astro.config.ts`; a new page needs an entry there or it ships
  unreachable. Sidebar entries take bare slugs; internal Markdown links carry the base path
  (`/repobuddy/jest/presets/ts-esm/`), as do hero links. Keep that production base: a PR preview is built with
  `SITE_BASE=/repobuddy/pr-preview/pr-<n>/`, and `scripts/rewrite-base.mjs` and `src/route-middleware.ts` map them
  to it.
- A moved page gets an entry in `PAGE_MAP` in `website/scripts/redirects.mjs`, as slugs; never in `redirects` in
  `astro.config.ts`, whose destinations would not follow the preview base.
- `deploy-pages.yml` publishes `main` to the `gh-pages` branch; `pr-preview.yml` publishes each same-repo PR to
  `pr-preview/pr-<n>/` and fails if a link still leads to the main site (`pnpm --filter website check:base`).
- Each package has a section under `website/src/content/docs/<section>/` (`jest`, `vitest`, `biome`, `typescript`,
  `test`, `cli`): an overview, task guides, and one reference page per preset, export, or command. Each public skill
  has a page under `skills/`.
- When a package's presets, exports, options, or commands change, update the matching reference page from the source,
  not from the readme, and the overview's Support section when a peer range or supported environment changes.
- `website/public/llms.txt` is generated from the pages by `website/scripts/generate-llms-txt.mjs` (`pnpm --filter
  website llms`); never edit it. The script's `SECTIONS` table maps each top-level docs folder to a heading, and a
  page in a folder not in the table fails `pnpm --filter website build`. `pnpm check-llms-txt`, part of
  `pnpm verify`, fails when the committed file is stale. `src/pages/[...slug].md.ts` serves each `.md` page's markdown
  copy at `<page>.md`, and `scripts/check-llms-output.mjs` (run by `build`) checks the built output. The `repobuddy`
  package does not ship a copy: no command reads the docs, and the site is the one source.
