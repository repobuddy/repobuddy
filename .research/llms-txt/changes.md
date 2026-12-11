# llms-txt Changes

## Proposed changes to the skill

Proposals only; none is applied to `packages/buddy/skills/llms-txt/`. Each cites the evidence behind it.

- **C1. Bring Step 4 up to llmstxt.org v2.1.** Drop the claim that `## Optional` "has defined meaning", and
  move the gap report and the source link to an ordinary descriptive H2. Allow the optional summary
  paragraph per H2 and H3+ subheadings in the top section (E02, E19).
- **C2. Replace "use absolute URLs" with a rule by destination.** A copy read from `node_modules` or a
  mirror either keeps absolute URLs or emits a `Base URL:` line. A file served only from the site may use
  relative links. Keep one generator for both (E02).
- **C3. Add per-page markdown as a docs-site output.** When the surface is a docs site, the skill should
  serve a markdown copy of each page at `page.md` and point index links at those copies, because the spec
  proposes them and asks for LLM-friendly link targets. Say what to do with pages that have no markdown
  form, such as interactive MDX: describe them in the body or link a machine-readable alternative, as
  [cyber-agentkit#610](https://github.com/cyber-uni/cyber-agentkit/pull/610) did (E02, E04-E08, E18).
- **C4. Add discovery links.** Emit `rel="alternate" type="text/markdown"` and `rel="describedby"` as
  `<link>` elements in the page head, or as `Link:` headers where the host allows them. Static hosts such
  as GitHub Pages cannot set headers. Mention Mintlify's `rel="llms-txt"` as a vendor variant, not the
  standard (E02, E10).
- **C5. Add a "use an existing plugin?" decision before Step 3 for docs sites.** Add a short table of
  plugins by framework, judged on three points: does the index list each page, does it write per-page
  `.md`, and does it fail on a page it cannot map. Use the plugin when it meets the bar, and keep the
  skill's hard error as a check on top of it (for example, compare the page count in the built output with
  the content collection). Name the known gap: `starlight-llms-txt` 0.12.0 lists no pages and writes no
  `.md` (E03-E09, E20).
- **C6. Scope the drift check to committed files.** `--check` is required when the generated file is
  committed or copied into a package. A file built fresh into the site output on every deploy needs the
  unmapped-surface error, not `--check`. Say this so a docs-site run does not add a check with nothing to
  compare (E18, E20).
- **C7. State a position on llms-full.txt and llms-small.txt.** Treat them as conventions outside the spec,
  not defaults. Offer them only when a plugin already produces them, or when the user asks. Note Fern's
  reason for dropping llms-full.txt and Mintlify's usage claim against it. Never ship one in a package
  (E01, E11, E12, E14).
- **C8. Name `typedoc-plugin-llms-txt` in Step 2's TypeScript row** as an option when the project already
  runs TypeDoc. Also name what it lacks (an unmapped-export error and a drift check), so that adopting it
  still means adding the skill's guards (E09).
- **C9. Add a line on who reads the file to Step 1.** The evidence points to coding agents following
  links, not crawlers (E02, E15). Keep it to one sentence. The data is weak, but it supports the skill's
  library-first ordering.

## 2026-12-11

- Changed: first version of the record.
- Why: compare llms.txt generators with repobuddy's `llms-txt` skill and propose changes to it.
- Material conclusion change: no (initial).
- Trigger: llmstxt.org v2.1; the `starlight-llms-txt` evaluation in
  [cyber-agentkit#610](https://github.com/cyber-uni/cyber-agentkit/pull/610).
