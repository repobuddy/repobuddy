# Evidence

Date for all entries: 2026-12-11 (date read). npm weekly downloads cover 2026-12-03 to 2026-12-09,
from `https://api.npmjs.org/downloads/point/last-week/<pkg>`; versions from
`https://registry.npmjs.org/<pkg>/latest`. "Absent" means not found in the README or source read, not
proven absent.

## Claim E01: The spec defines only `llms.txt`; llms-full.txt is not in it
Status: supports | Confidence: high
Source: llmstxt.org, "The /llms.txt file, v2.1". URL: https://llmstxt.org/. Type: specification.
Notes: "The llms.txt file spec is for files named `llms.txt`, at the root path ... or at any subpath."
No text defines `llms-full.txt`, `llms-small.txt`, or `llms-ctx*.txt`. A file covers the URLs under its
path; the most specific applies. `/.well-known/` is rejected because it exists only at the origin root.

## Claim E02: Spec v2 and v2.1 (2026) changed what the skill teaches
Status: supports | Confidence: high
Source: llmstxt.org Changes. URL: https://llmstxt.org/changes.html. Type: specification change log with rationale.
Notes: v2 (August 2026): discovery through `rel="alternate" type="text/markdown"` (page to its markdown)
and `rel="describedby"` (page to its llms.txt), as `<link>` or HTTP `Link:` header; per-page markdown at
`page.md` (appended) or with the extension replaced; dropped `llms_txt2ctx` and "the special meaning of
the `Optional` section ... Optional sections are still allowed ... but no longer carry mechanical
semantics." v2.1 (November 2026): relative URLs allowed with an optional `Base URL:` line, because
relative links "break when the same file is read from disk ... or fetched from a mirror"; H3+ in the
top section; an optional summary paragraph per H2; "The `Optional` section convention has been dropped
from the specification and examples." The spec says per-page markdown is a proposal ("We furthermore
propose"), and links "should therefore point to LLM-friendly content, such as the markdown versions".

## Claim E03: starlight-llms-txt writes a fixed summary llms.txt, no per-page index, no per-page `.md`
Status: supports | Confidence: high
Source: starlight-llms-txt source. URLs: https://raw.githubusercontent.com/delucis/starlight-llms-txt/main/packages/starlight-llms-txt/index.ts ,
https://raw.githubusercontent.com/delucis/starlight-llms-txt/main/packages/starlight-llms-txt/llms.txt.ts ,
https://delucis.github.io/starlight-llms-txt/configuration/ . Type: source code.
Notes: 0.12.0, 384,240 weekly downloads (read by me from the npm API). `index.ts` injects four routes
only: `/llms.txt`, `/llms-full.txt`, `/llms-small.txt`, `/_llms-txt/[slug].txt` (read by me). The
llms.txt route lists the small and full sets, custom sets, and `optionalLinks`; no page lines (subagent
read). No check or drift option. Throws only when Astro `site` is unset. Peers: Astro ^7, Starlight >=0.41.
Matches the evaluation in [cyber-agentkit#610](https://github.com/cyber-uni/cyber-agentkit/pull/610) (E18).

## Claim E04: vitepress-plugin-llms writes a per-page index, llms-full.txt, and per-page `.md`
Status: supports | Confidence: medium-high
Source: README. URL: https://raw.githubusercontent.com/okineadev/vitepress-plugin-llms/main/README.md . Type: project docs.
Notes: 1.15.0, 121,395 weekly. Index lines are `[title](/page.md): description`. `<llm-only>` and
`<llm-exclude>` tags. Build-time Vite plugin. For deployed breakage it points to a separate
`llms-txt-check` tool that fetches the live file and fails on dead links; that is a link check, not a
check against source. No `Link` header found. Listed on llmstxt.org's integrations (E01).

## Claim E05: @docmd/plugin-llms writes a per-page index, llms-full.txt, llms.json; skips unreadable pages
Status: supports | Confidence: medium
Source: source. URL: https://raw.githubusercontent.com/docmd-io/docmd/main/packages/plugins/llms/src/index.ts . Type: source code.
Notes: 0.10.3, 20,775 weekly. Post-build hook. No per-page `.md`. A page whose markdown cannot be read is
logged "SKIP" and the build continues.

## Claim E06: @rspress/plugin-llms writes a per-page index, llms-full.txt, per-route `.md`; Rspress steers to built-in SSG-MD
Status: supports | Confidence: medium-high
Source: Rspress docs. URL: https://rspress.rs/plugin/official-plugins/llms . Type: official docs.
Notes: 2.2.0, 12,345 weekly. Grouped by navbar and sidebar; i18n sets; `include`/`exclude`. Docs say it
handles MDX through remark only, without React components, and recommend the built-in SSG-MD feature.

## Claim E07: astro-llms-md writes a per-page index, llms-full.txt, per-page `.md`; swallows errors
Status: supports | Confidence: medium
Source: source. URL: https://raw.githubusercontent.com/tfmurad/astro-llms-md/main/src/index.ts . Type: source code.
Notes: 3.0.3, 13,017 weekly. Runs on `astro:build:done` over built HTML. Pages without a title are
skipped with a log line; thrown errors are caught and logged, not rethrown (subagent inference from code).
Astro ^4 to ^7.

## Claim E08: Docusaurus plugins write a per-page index, llms-full.txt, optional per-page `.md`; default is warn-and-skip
Status: supports | Confidence: medium
Source: READMEs. URLs: https://raw.githubusercontent.com/rachfop/docusaurus-plugin-llms/main/README.md ,
https://raw.githubusercontent.com/signalwire/docusaurus-plugins/main/packages/docusaurus-plugin-llms-txt/README.md . Type: project docs.
Notes: `docusaurus-plugin-llms` 0.7.0, 59,521 weekly; per-page `.md` via `generateMarkdownFiles`.
`@signalwire/docusaurus-plugin-llms-txt` npm latest 1.2.2, 41,589 weekly (README on main says 2.0);
per-page `.md`, optional llms-full.txt, attachments such as OpenAPI files; `onRouteError` defaults to
`'warn'` (skip) and accepts `'throw'`, the only plugin found with a fail-on-unmapped option.

## Claim E09: Other framework generators
Status: supports | Confidence: medium
Source: READMEs and registries. URLs: https://raw.githubusercontent.com/CyrusNuevoDia/next-with-text/main/README.md ,
https://raw.githubusercontent.com/pawamoy/mkdocs-llmstxt/main/README.md , https://pypistats.org/api/packages/mkdocs-llmstxt/recent ,
https://pypi.org/pypi/sphinx-llms-txt/json , https://api.npmjs.org/downloads/point/last-week/nuxt-llms ,
https://raw.githubusercontent.com/boneskull/typedoc-plugin-llms-txt/main/README.md . Type: project docs, registries.
Notes: `next-with-text` 0.4.4, 307 weekly: per-page index, llms-full.txt, `.md` twins, `Accept:
text/markdown` negotiation; generation failure fails the build. `mkdocs-llmstxt` 0.5.1, 71,041 weekly
(PyPI): sections listed by hand in `mkdocs.yml`, per-page `.md`, optional llms-full.txt; maintenance
mode. `sphinx-llms-txt` 0.8.0, 17,038 weekly: deprecated for NVIDIA `sphinx-llm`. `nuxt-llms` 77,396
weekly, outputs not read. `typedoc-plugin-llms-txt` 0.1.2, 16,973 downloads per month (2026-11-10 to
2026-12-09): build-time from TypeDoc entry points, llms.txt only; the closest tool to generating from a
library's API. No drift check against a committed file in any of these.

## Claim E10: Mintlify generates llms.txt, llms-full.txt, per-page `.md`, and advertises them in `Link` headers
Status: supports | Confidence: high (behavior), vendor claim (value)
Source: Mintlify docs. URLs: https://www.mintlify.com/docs/ai/llmstxt , https://www.mintlify.com/docs/ai/markdown-export . Type: vendor docs.
Notes: automatic, overridable by a custom file; splits indexes over 100,000 characters. `.md` suffix and
`Accept: text/markdown`; serves markdown at the plain URL to listed agent user agents. Every response
carries `Link: </llms.txt>; rel="llms-txt", </llms-full.txt>; rel="llms-full-txt"` and `X-Llms-Txt`;
HTML pages also carry `rel="alternate"; type="text/markdown"`. `rel="llms-txt"` is Mintlify's own, not
the spec's `describedby` (E02). Also serves `/.well-known/llms.txt`, which the spec rejects (E01).

## Claim E11: llms-full.txt originated with Mintlify and Anthropic
Status: supports (origin), contradicted (adoption) | Confidence: medium
Source: Mintlify blog. URL: https://www.mintlify.com/blog/the-value-of-llms-txt-hype-or-real (2025-05-09). Type: vendor blog.
Notes: "originally developed llms-full.txt in a collaboration with Anthropic" and says it "was officially
adopted into the llmstxt.org standard". The current spec does not define it (E01). Treat llms-full.txt as
a tooling convention.

## Claim E12: Other hosted platforms generate llms.txt and per-page markdown; Fern refuses llms-full.txt
Status: supports | Confidence: medium-high
Source: vendor docs. URLs: https://gitbook.com/docs/getting-started/llm-ready-docs ,
https://docs.readme.com/main/docs/llmstxt.md , https://docs.readme.com/main/docs/ai-discoverability.md ,
https://buildwithfern.com/learn/docs/ai-features/llms-txt , https://scalar.com/products/docs/configuration/llms-txt ,
https://docs.readthedocs.com/platform/stable/reference/llms-txt.html ,
https://docs.readthedocs.com/platform/stable/reference/markdown-for-agents.html ,
https://vercel.com/docs/agent-resources/markdown-access . Type: vendor docs.
Notes: GitBook: llms.txt, llms-full.txt, `.md`. ReadMe: llms.txt on by default, `.md`, `Accept:
text/markdown`, optional `Link` headers. Fern: llms.txt at the root and per navigation node, `.md`, no
llms-full.txt because it "exceeded most model context windows, added heavy serving overhead, and saw
little use". Scalar: llms.txt, llms-full.txt, `.md`. Read the Docs: serves a user-supplied file only;
markdown through `Accept: text/markdown` via Cloudflare. Vercel docs: `.md` and `Accept: text/markdown`
with `Vary: Accept`. Redocly and Document360 only through secondary search results (unverified).

## Claim E13: No IETF draft or registered link relation for llms.txt
Status: supports | Confidence: medium
Source: IETF datatracker search for "llms" and "llmstxt". URL: https://datatracker.ietf.org/ . Type: standards registry.
Notes: no match. The IANA link-relation registry was not checked. `describedby` and `alternate` are
existing registered relations, which is presumably why the spec uses them (inferred).

## Claim E14: On Mintlify sites, agents fetched llms-full.txt more than llms.txt
Status: supports (weak) | Confidence: low
Source: Mintlify with Profound. URL: https://www.mintlify.com/blog/how-often-do-llms-visit-llms-txt (2025-06-27). Type: vendor study.
Notes: 25 sites, 7 days of CDN logs: median 14 visits to llms.txt, 79 to llms-full.txt. Small sample, vendor-run.

## Claim E15: Across the broad web, almost no one fetches llms.txt
Status: weakens the case for the file in general | Confidence: low
Source: secondary reports of an Ahrefs study. URL: https://geoparrot.com/is-llms-txt-worth-it-2026-data/ . Type: secondary summary.
Notes: reported 137,210 domains, 28% publishing a valid file, 97% of those with zero requests. Original
not read. John Mueller's remarks against llms.txt appear only secondhand
(https://medium.com/@kaispriestersbach/the-llms-txt-is-dead-more-precisely-a-dud-ab7bee4f469c).
Against this: Chrome Lighthouse audits llms.txt as "an emerging convention"
(https://developer.chrome.com/docs/lighthouse/agentic-browsing/llms-txt), and the spec says coding agents
"use them reliably" (E02). Reading: crawlers ignore it; coding agents are the consumers (inferred).

## Claim E16: The most-installed llms.txt agent skills hand-write the file and have no drift check
Status: supports | Confidence: medium-high
Source: skills.sh search and raw SKILL.md files. URLs: https://skills.sh/api/search?q=llms&limit=30 ,
https://raw.githubusercontent.com/github/awesome-copilot/main/skills/create-llms/SKILL.md ,
https://raw.githubusercontent.com/github/awesome-copilot/main/skills/update-llms/SKILL.md ,
https://raw.githubusercontent.com/zubair-trabzada/geo-seo-claude/main/skills/geo-llmstxt/SKILL.md . Type: skill sources.
Notes: `create-llms` 9,230 installs and `update-llms` 8,863: the agent reads the repo and writes a root
llms.txt with relative links by hand; validation is a one-time link check. `geo-llmstxt` 1,695: crawls a
site's sitemap, hand-writes descriptions, flags stale URLs only when invoked. `samber
coding-agent-docs-optimization` (13,467) not read. Install counts are anonymous CLI counters. None
found generates from a surface by script with a CI drift check; based on the top 30 fuzzy hits only.

## Claim E17: Standalone generators are crawl-based or small
Status: supports | Confidence: medium
Source: GitHub and npm APIs. URLs: https://api.github.com/repos/firecrawl/llmstxt-generator ,
https://api.github.com/repos/AnswerDotAI/llms-txt , https://pypistats.org/api/packages/llms-txt/recent ,
https://registry.npmjs.org/-/v1/search?text=llms.txt%20generator&size=30 . Type: registries.
Notes: firecrawl `llmstxt-generator`: 540 stars, archived, crawl-based. AnswerDotAI `llms-txt` (PyPI,
9,249 downloads last month) parses and expands files; it does not generate them, and v2 dropped its
context tooling (E02). Small npm generators: `llms-txt-generator` 1,486/month, `llmstxt` 636/month,
`@forge-ts/gen` 6,342/month (TypeScript source to llms.txt; not read). GitHub Actions such as
`demodrive-ai/llms-txt-action` exist; adoption not measured.

## Claim E18: A builder evaluated starlight-llms-txt and built its own generator for a per-page index and `.md`
Status: supports | Confidence: high
Source: [cyber-agentkit#610](https://github.com/cyber-uni/cyber-agentkit/pull/610). Type: builder write-up (open PR).
Notes: rejected `starlight-llms-txt` 0.12.0 because its llms.txt lists no page and it writes no per-page
`.md`: "Reading one rule would mean fetching the whole concatenated docs." Built a generator from the
content collection with a `SECTIONS` table (unmapped folder or missing title/description is a hard error),
`--check` wired into `pnpm verify`, and an Astro endpoint serving each page at `<page>.md` with absolute
links. Notes the drift check exists because the index is committed; for a file rebuilt on every build
it would be moot. Did not ship the file in the npm package.

## Claim E19: repobuddy's skill covers only the index, and its format rules predate spec v2
Status: supports | Confidence: high
Source: `packages/buddy/skills/llms-txt/SKILL.md` on `main` at 8c9f7c69. Type: local source.
Notes: requires generation from the surface, derived names and counts, hard error on unmapped surface,
`--check`, a reporting mode, and a shipping decision (package `files`, site, or both). Step 4 says
"Use absolute URLs" and "`## Optional` has defined meaning: an agent short on context may skip it. Put
the gap report and the source link there." Neither llms-full.txt, per-page `.md`, discovery links, nor
existing framework plugins are mentioned. Step 2's docs-site row is "the content collection's files and
frontmatter".

## Claim E20: No plugin offers a drift check; most silently skip pages they cannot map
Status: supports | Confidence: medium
Source: E03-E09 taken together. Type: synthesis of source and docs reads.
Notes: every plugin generates at build time into the output directory, so the shipped file cannot drift
from the built site; none compares a committed file with its source. On an unmappable page: docmd and
astro-llms-md log and continue (E05, E07); signalwire warns by default with a `'throw'` option (E08);
next-with-text fails the build (E09). Only repobuddy's skill and [cyber-agentkit#610](https://github.com/cyber-uni/cyber-agentkit/pull/610) require a hard error.
