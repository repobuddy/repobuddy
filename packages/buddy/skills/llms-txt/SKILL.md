---
name: llms-txt
description: Publishes an llms.txt — generated from a project's public surface, with a CI drift check.
---

# llms.txt

Publish a machine-readable orientation layer for a project, derived from its public surface.

Use when asked to "add an llms.txt", "generate llms.txt", "sync the llms file", "our llms.txt is out of date", or "make this package readable by agents" — and when a project gains or reshapes a public API and its orientation file has to follow.

An agent meeting a library cold has its type declarations, its source, and no map. `llms.txt` is the map: what the project is, the conventions that govern the whole surface, which areas exist, and where the per-item detail lives. It does not restate the detail — the agent already has that.

## Who this file is for

`llms.txt` addresses the **consumer** of the published thing. It is a different audience from the agent *developing* the project, and confusing the two produces a file that serves neither.

| | `llms.txt` | `AGENTS.md` |
| --- | --- | --- |
| Audience | someone consuming the package or site | someone changing this repo |
| Content | public surface, its conventions, where detail lives | build and test commands, invariants, house patterns, traps |
| Published | yes — package `files` and/or the docs site | no |
| Source | derived from the surface | judgement, hand-written |

Its readers are coding agents that follow links while working against the project, not crawlers, so write for an agent that has a task in hand.

Both can exist; they should not overlap. If a fact is only useful to someone editing the repo, it belongs in `AGENTS.md` — see `buddy-agent-harness:init-buddy-agent-harness`. If `AGENTS.md` starts restating the public API, cut it and point at `llms.txt`.

## Step 1 — Decide whether the project needs one

Not every project does. Skip this skill and say so when the answer is no.

| Project | Verdict |
| --- | --- |
| Published library or package | yes — the consumer is an agent writing code against it |
| Documentation or content site | yes — this is llmstxt.org's original case |
| Service with a public API | yes — scope it to the API surface |
| Application with no public surface | **no** — there is no consumer. `AGENTS.md` is the whole answer |
| Private/internal repo nobody installs | **no** |

## Step 2 — Find the surface source of truth

The generator must read something the project already maintains, so the file cannot describe an API that no longer exists. Identify what that is before writing any code.

| Project type | Surface source |
| --- | --- |
| TypeScript library | the package entry (`src/index.ts`) read through the compiler API — enumerate module exports, their declaration file, and whether each carries a doc comment. When the project already runs TypeDoc, `typedoc-plugin-llms-txt` may write the file from its entry points, but it has no unmapped-export error and no drift check, so add both guards from Step 3 on top of it |
| JavaScript package | the entry's exports, plus `exports` in `package.json` for subpath entries |
| Agent plugin | the skills (each `SKILL.md`'s frontmatter `name` and `description`), the references under `references/` (`<name>.md`, `<id>.interface.md`), and any registry the plugin ships. Key each index line by the skill or reference name |
| CLI | the command/subcommand table the parser is built from, not the README |
| HTTP service | the route table or OpenAPI document |
| Docs site | the content collection's files and frontmatter |

Two traps worth checking before you commit to an approach:

- **The compiler API may not be where you expect.** TypeScript 7's npm package exposes only `version` to JS consumers. If the project builds on 7, take the compiler API from a pinned older alias the repo already depends on for type tests (`ts-6.0`, or similar) rather than adding a dependency.
- **A generator is a dev tool, not a shipped one.** Put it in the package's existing scripts directory and match the style of what is already there.

**Docs site.** A site gets an index, a markdown copy of each page, and discovery links. Before Step 3, read [docs-site.md](references/docs-site.md): it says per framework whether to drive a plugin or generate, and which guards go on top of a plugin. Steps 3 and 6 to 8 apply to a plugin's output as they do to a generator's: the build must fail on a page the output leaves out.

## Step 3 — Generate, never hand-write

This is the whole point. A hand-written `llms.txt` rots into describing an API that was removed two releases ago, exactly as hand-maintained per-directory readmes do.

Rules for the generator:

1. **Every name, count and grouping is derived.** If the file says "24 exports", the generator counted them.
2. **Unmapped surface is a hard error, not a silent omission.** Keep the surface-area → documentation-page mapping as an explicit table in the generator, and throw when the surface grows a member the table does not cover. `null` is a valid entry meaning "exists, documented nowhere" — that is a reported gap, not a hidden one. Without this, a new module silently never appears and nobody finds out.
3. **Never claim what you have not checked.** If the file wants to say "these examples are verified by tests", emit that sentence only for the areas that actually have such a test on disk, read at generation time.
4. **Do not bake in a value a release bumps.** Putting the package version in the file makes the drift check fail on every release PR. Same for anything derived from build output that is not committed.
5. **Prose is allowed, but it is the part that rots.** The conventions section is judgement, not data. Either keep it to claims that cannot go stale, or pin each claim with a test in the project's own suite — a compile-time assertion for a type library, a unit test otherwise. Prefer pinning.
6. **Say in the file that it is generated**, and name the generator, so the next person edits the right thing.
7. **One summary, one source.** Where a skill's description is written in its `SKILL.md` and a docs page also describes the skill, and the page feeds the index line, the generator fails when the page description does not start with the first sentence of the `SKILL.md` description, or when a skill has no page. That first sentence is the terse summary a user sees in slash-command completion, and the page may go on to expand it for readers. The rest of the description is trigger text for the agent, such as "Say ...", and never has to appear on the page. Fix a mismatch on the page, never in `SKILL.md`, whose description is written for the agent's trigger.

Support at least these modes:

- default — write the file(s)
- `--check` — compare against what is on disk and exit non-zero with the paths that differ. Prefer this over "regenerate and see if git is dirty": it works with an otherwise-dirty tree and names the offending file.
- a reporting mode that prints the gaps the generation exposed (see Step 6)

## Step 4 — Follow the format

Per [llmstxt.org](https://llmstxt.org). Only the H1 is required; everything after it is optional but conventional.

```markdown
# Project Name

> One-sentence summary with the key facts.

Free-form body: what the project is, and the conventions that govern the whole surface.

### Subheading

Subheadings (H3 and deeper) are allowed here. Link lists belong under an H2.

## Section name

Optional one-paragraph summary of the section.

- [Link title](https://absolute-url): what is behind the link and why you would follow it.

## Gaps and source

- [Generator](https://absolute-url): the script that wrote this file.
```

This follows llmstxt.org spec v2.1. Only the H1 is required.

- Every list item needs a real markdown link. A bare bullet with no link is not a valid file-list entry — move that fact into the body prose instead.
- An H2 may open with a short summary paragraph before its list.
- `## Optional` carries no meaning. The spec dropped its "skippable" semantics. Do not put a section there to signal that agents may skip it. Name the section for what it holds, such as `## Gaps and source`, and let the link descriptions say what is worth following.
- Pick the URL form by where the copy is read. A copy that ships in the package and is read from `node_modules` has no site around it, and the site may describe a newer version than the one installed. When the package bundles the pages, the package copy omits `Base URL:` and links relative to the bundled files (`./docs/<page>.md`), which resolve against the file's own location to the version-matched pages. When the package bundles no pages, use absolute URLs to the site. A copy served only from the site may use absolute or relative links. Generate every copy from one function that takes the link form as a parameter.
- Add a `Base URL:` line only for a copy that may be read from a mirror or from disk with its relative links meant for a site root.
- On a docs site, index links point at each page's markdown copy (`<page>.md`), not its HTML.
- Do not produce `llms-full.txt` or `llms-small.txt` unless the user asks or a plugin already writes one, and never ship one in a package.
- The file may live at any path, not only the site root. Agents prefer the most specific one covering a URL.

## Step 5 — Decide where it ships

State the decision and the reason; do not ship to all three by reflex.

| Destination | Argues for it |
| --- | --- |
| Package `files` → `node_modules/<pkg>/llms.txt` | the agent that needs orientation is sitting on the installed package. It has `node_modules`; it may have no network |
| Docs site `public/llms.txt` | `llms.txt` is a web convention and anything fetching `/llms.txt` expects it served |
| Bundled docs → `node_modules/<pkg>/docs/` | the docs must match the installed version, which a site deployed from `main` may not, and either a command of the package reads them or the agent has to work offline |

Combine them when the project is a published package *and* has a site: generate every copy from one function, with the link form set per destination as Step 4 says, and cover all of them with the drift check so they cannot diverge.

Weigh the package cost honestly: a few KB against what the package already ships. For a library whose declarations dwarf its runtime code, this is noise. For a package measured in kilobytes total, it may not be.

### When to bundle docs

Bundle only when one of these is true; otherwise ship the index alone and link the site.

- A command of the package reads the pages at run time (for example a `docs <query>` command that prints matching sections). It must work offline.
- Offline use is wanted: the agent works against the installed package with no network.

Bundling pays the cost of every page in the tarball, so do not bundle for a package whose consumers only need the index.

### What to bundle

Bundle the hand-written pages only. Leave out pages another generator writes from the CLI's help, the registry, or the API surface, because the package already carries that source, and leave out interactive pages (`.mdx`) that are not plain Markdown. Keep the list of generated pages in one place, shared with the index generator, so the two cannot disagree. Report the page count and total bytes, and the packed tarball size.

### How to bundle

1. Write a sync script (`sync-docs.mjs`, in the package's scripts directory) that copies the selected pages from the docs source into the package's `docs/` folder, keeping their relative paths. The copy is never edited by hand.
2. Add `docs` to the package `files`, and run the sync in `prepack`, so a published tarball always carries a fresh copy.
3. Give the script a `--check` mode that writes nothing, exits non-zero naming the pages that differ (missing, extra, or changed), and prints the sync command to run. Wire it into the command CI already runs, as Step 7 says.
4. Generate the package `llms.txt` with relative links to the bundled pages (`./docs/<page>.md`) and no `Base URL:`, as Step 4 says.

## Step 6 — Report the gap, do not fill it

Generating from the real surface is what makes missing documentation visible for the first time. Expect the count to be large.

Do **not** write the missing documentation in this pass — it is a separate body of work and it will swamp the change. Instead:

1. Have the generator print the undocumented members, grouped, as markdown.
2. File an issue with that output, plus the areas that have no documentation page at all.
3. Propose a slicing, largest or highest-traffic area first, so the work has an obvious next step.
4. Link the issue from the change that adds the generator.

Regenerate the list rather than transcribing it — the issue body should say where the number came from and how to reproduce it.

## Step 7 — Wire the drift check into what CI already runs

A generated file nobody regenerates is a hand-written file with extra steps.

**Find the command CI actually runs.** Do not assume. Read the workflow; if it calls a reusable workflow, read that too — the script name is often not in the repo at all.

```bash
cat .github/workflows/*.yml
```

Then add the check to that command's chain, not to a new job:

```jsonc
{
  "scripts": {
    "docs:llms": "node <path>/generate-llms-txt.mjs",
    "docs:llms:check": "node <path>/generate-llms-txt.mjs --check",
    "verify": "run-p check docs:llms:check verify:pkg"
  }
}
```

`--check` needs a committed or bundled copy to compare against. A file a site build writes fresh on every deploy needs the unmapped-page error, and for a plugin the post-build guard in [docs-site.md](references/docs-site.md), not `--check`.

A new CI job is the wrong shape here: it is another thing to keep green, and it will not run in the same conditions as the check the repo already trusts.

## Step 8 — Verify

1. Run the generator; confirm the working tree changes only the intended files.
2. Run `--check` where a committed or bundled copy exists; it must pass.
3. Change one thing in the source surface, regenerate, confirm the file moved with it, and revert. A generator that produces a constant is worse than a hand-written file, because it looks maintained.
4. Run the repo's formatter and full verify.
5. If a skill's description appears in more than one place, reword the first sentence on one page, run the generator, and confirm it fails naming the skill and both texts; revert and confirm it passes. If the file ships to a site, confirm it appears in the built output. For a docs site, also confirm a page's `.md` and its `<link>` entries are in the output, then add a page the mapping does not cover and confirm the build fails; remove it.
6. If the package bundles docs, run `npm pack --dry-run` and confirm the output lists `llms.txt` and each bundled `docs/` page, lists no page the selection left out, and shows a size you can report. Then change one source page, run the `--check`, confirm it fails naming that page, resync, and confirm it passes. Confirm every relative link in the package `llms.txt` resolves to a file in the pack list.

## Updating an existing llms.txt

If the project already has one:

- **Generated already** — run the generator and commit the diff. If the diff is empty but the surface changed, the generator is not reading what it claims to; fix that first.
- **Hand-written** — do not patch it. Replace it with a generator, and use the existing file as the source for the prose sections only. Show the user the before/after of any prose you carry over.
- Never edit the output file directly. If the wording is wrong, the generator is wrong.

## Reporting

Say what the file covers, where it ships and why, what the drift check hangs off, and the size of the documentation gap the generation exposed.

## Done when

Before reporting done, check each against the result, and report any that fails.

- **C1.** The report names where the file ships, and why each destination was chosen or left out.
- **C2.** Every public item the surface source of truth lists has a line in the generated file, or the generator fails naming the unmapped one.
- **C3.** The file is written by a generator, and no hand edit of the output file remains.
- **C4.** A drift check runs inside the command CI already runs, and fails when a committed or bundled copy differs from the generator's output.
- **C5.** The report states the size of the documentation gap the generation exposed.
- **C6.** Where a docs page also describes a skill, the generator fails when the page description does not start with the first sentence of the `SKILL.md` description, accepts a page that expands that sentence, and excuses no skill.
