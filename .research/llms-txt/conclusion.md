# llms-txt: conclusion

## Last updated

December 2026

## Question

How do the popular llms.txt generators compare with repobuddy's `llms-txt` skill
(`packages/buddy/skills/llms-txt/`), and what should the skill change, add, or recommend as a result?

## Verdict

**Keep the skill's core and widen it.** No surveyed tool replaces it. Two parts are now behind the field.
Proposed changes are C1-C9 in `changes.md`.

1. **Its core rules are unique, so keep them.** These are: generate from a surface the project maintains,
   hard-error on unmapped surface, and run a `--check` drift mode in the CI command. Every framework plugin
   generates at build time, which keeps the shipped file in step with the built site. But none compares a
   committed file with its source. Most of them log and skip a page they cannot map, so a page can go
   missing without anyone noticing (E20). The agent skills with the most installs have the agent write the
   file by hand and run no drift check (E16). Only `typedoc-plugin-llms-txt` reads a library's API, and it
   has neither guard (E09). For a package's `node_modules/llms.txt`, the skill's approach has no peer.
2. **Its format rules are out of date.** llmstxt.org v2 (August 2026) and v2.1 (November 2026) took the
   mechanical meaning away from `## Optional` and then dropped it from the spec. They also allowed relative
   links with a `Base URL:` line, and added discovery through `rel="alternate" type="text/markdown"` and
   `rel="describedby"` (E02). The skill still says `## Optional` "has defined meaning" and that the gap
   report belongs there (E19).
3. **It covers only the index, but the field ships three layers.** The spec proposes a markdown copy of
   each page and says index links should point to LLM-friendly content (E02). Most framework plugins and
   every hosted platform checked write per-page `.md` copies (E04-E10, E12). On docs sites, the skill
   never mentions these copies, discovery links, or the existing plugins.
4. **Do not make llms-full.txt a default.** The spec does not define it (E01). It is a convention that
   started with Mintlify (E11), and Fern dropped it as too big and little used (E12). Mintlify reports
   agents fetching it (E14). So mention it as an option a framework plugin can add, not something the
   skill requires.
5. **For docs sites, recommend a plugin where one meets the bar, and keep the guards on top of it.** The
   bar is one index line per page, per-page `.md`, and failing the build on a page it cannot map. The
   Docusaurus, VitePress, Rspress, and Astro plugins meet most of it. `starlight-llms-txt`, the
   most-downloaded plugin, does not: its llms.txt lists no pages and it writes no per-page `.md` (E03).
   [cyber-agentkit#610](https://github.com/cyber-uni/cyber-agentkit/pull/610) hit this limit and built
   its own generator (E18).

## Reference material

### Generators compared (downloads per week on npm or PyPI, 2026-12-03 to 2026-12-09)

| Generator | Downloads | Index lists each page | llms-full / small | Per-page `.md` | Discovery links | Unmapped page | Drift check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| repobuddy `llms-txt` skill | n/a | yes, derived | no | not covered | not covered | hard error | `--check` in CI |
| `starlight-llms-txt` 0.12.0 | 384,240 | **no**, fixed summary | both, plus custom sets | no | none | n/a | no |
| `vitepress-plugin-llms` 1.15.0 | 121,395 | yes, links to `.md` | full | yes | none | not documented | no; separate live link check |
| `nuxt-llms` | 77,396 | not read | not read | not read | not read | not read | not read |
| `mkdocs-llmstxt` 0.5.1 (PyPI) | 71,041 | only files listed in config | full, optional | yes | none | n/a | no |
| `docusaurus-plugin-llms` 0.7.0 | 59,521 | yes | full | optional | none | not documented | no |
| `@signalwire/docusaurus-plugin-llms-txt` 1.2.2 | 41,589 | yes, by section | full, optional | yes | none | warn, or `'throw'` | no |
| `@docmd/plugin-llms` 0.10.3 | 20,775 | yes | full, plus `llms.json` | no | none | log and skip | no |
| `sphinx-llms-txt` 0.8.0 (PyPI, deprecated) | 17,038 | summary | full | not read | not read | not read | no |
| `astro-llms-md` 3.0.3 | 13,017 | yes | full | yes | none | log and skip | no |
| `@rspress/plugin-llms` 2.2.0 | 12,345 | yes | full | yes | none | not documented | no |
| `next-with-text` 0.4.4 | 307 | yes | full | yes, plus `Accept` negotiation | none | fails build | no |
| `typedoc-plugin-llms-txt` 0.1.2 | about 17k per month | from TypeDoc entry points | no | no | none | not documented | no |

### Hosted platforms (vendor docs, read 2026-12-11)

| Platform | llms.txt | llms-full.txt | Per-page `.md` | `Accept: text/markdown` | `Link` header |
| --- | --- | --- | --- | --- | --- |
| Mintlify | auto | auto | yes | yes | yes, `rel="llms-txt"` (own relation) |
| GitBook | auto | auto | yes | not documented | not documented |
| ReadMe | auto | not found | yes | yes | optional |
| Fern | auto, per navigation node | **refused** | yes | yes | not found |
| Scalar | auto | auto | yes | not documented | not documented |
| Read the Docs | user-supplied only | user-supplied | not found | yes, via Cloudflare | not found |

### Agent skills (skills.sh installs, read 2026-12-11)

| Skill | Installs | How it gets content | Drift check |
| --- | --- | --- | --- |
| github/awesome-copilot `create-llms` | 9,230 | agent writes the file by hand | none |
| github/awesome-copilot `update-llms` | 8,863 | agent edits the file by hand | runs only when invoked |
| zubair-trabzada `geo-llmstxt` | 1,695 | crawls the sitemap, writes by hand | flags stale URLs when invoked |

### What the spec defines (v2.1)

| Item | Status |
| --- | --- |
| `llms.txt` at the root or any subpath; the most specific file applies | defined |
| H1 required; blockquote, `Base URL:` line, details with H3+, H2 sections with a summary paragraph and a file list | defined |
| Relative links, resolved against `Base URL:` or the file's own URL | allowed (v2.1) |
| Per-page markdown at `page.md` (appended or extension replaced) | proposed |
| `rel="alternate" type="text/markdown"` and `rel="describedby"`, as `<link>` or `Link:` | recommended (v2) |
| `## Optional` | no longer in the spec; allowed as a convention |
| `llms-full.txt`, `llms-small.txt`, `/.well-known/llms.txt` | not defined; `.well-known` rejected |

## Confidence

High on the spec (primary, read directly) and on repobuddy's skill (local source). Medium-high on what
the plugins output: their READMEs and source were read through subagents, and I checked
`starlight-llms-txt` myself. Medium on how plugins handle an unmapped page, because several READMEs do not
document it. Low on whether agents use any of these files, since the traffic data is vendor-run or
secondhand.

## Strongest supporting evidence

- The llmstxt.org Changes page states each 2026 change and why it was made (E02).
- The `starlight-llms-txt` source injects four routes and no per-page route (E03). This matches an
  independent builder's tarball read in [cyber-agentkit#610](https://github.com/cyber-uni/cyber-agentkit/pull/610),
  which then built the index, the per-page `.md`, and the drift check the skill describes (E18).
- Fern explains why it dropped llms-full.txt (E12), and the spec does not define the file (E01).
- The plugins and the skills with the most installs have no drift check against source, and none
  hard-errors by default (E16, E20).

## Strongest weakening or contradictory evidence

- For a site that builds on every deploy, a plugin cannot drift from the built site, so `--check` against a
  committed file adds little there (E18 says so itself). The skill's guard matters mainly for committed
  files and package copies.
- Mintlify's data shows agents fetching llms-full.txt more than llms.txt (E14). If that holds, leaving the
  file out costs something.
- Broad-web reports say almost no crawler fetches llms.txt (E15). That weakens the case for the whole
  practice, not for one generator over another.

## What is not supported

- That llms-full.txt is part of the llmstxt.org standard (Mintlify's claim, E11).
- That any plugin or skill has a drift check against a committed file.
- That `starlight-llms-txt` produces a per-page index.

## Where evidence is thin

- How plugins handle an unmapped page, where the README is silent (VitePress, Rspress, `docusaurus-plugin-llms`).
- `nuxt-llms`, `@forge-ts/gen`, Fumadocs, and the samber skill (13,467 installs) were not read.
- Install and download counts measure fetches, not use or quality.
- How agents find per-page `.md`: by the `Link` header, by `<link rel>`, or by guessing the URL.

## Check again later

- llmstxt.org Changes for v2.2 or later, especially on llms-full.txt and discovery relations.
- `starlight-llms-txt` releases after 0.12.0, for a per-page index or `.md` routes, since repobuddy's own
  site uses Starlight.
- Whether Mintlify's `rel="llms-txt"` or the spec's `rel="describedby"` becomes the common relation.
