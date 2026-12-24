# llms-txt

> Publishes an llms.txt — generated from a project's public surface, with a CI drift check.

`llms-txt` decides whether a project needs an [`llms.txt`](https://llmstxt.org), then writes a generator that derives
the file from the project's public surface and wires a `--check` drift check into CI. The file is never hand-written.

## When to use

- "add an llms.txt" or "generate llms.txt"
- "our llms.txt is out of date"
- "make this package readable by agents"
- A public API changed and the file must follow.

`llms.txt` is for someone using the package or site, in practice a coding agent that follows links. `AGENTS.md` is for someone changing the repo. A private repo or an
application with no public surface gets no file, and the skill says so.

## Invoke

Run `/llms-txt`, or ask in plain words. It takes no arguments.

## What it produces or changes

- A generator script in the package's existing scripts directory, with a write mode, a `--check` mode, and a gaps report.
- The `llms.txt` file, following llmstxt.org v2.1 (no special `## Optional` section; a package copy that bundles pages links relative to them without `Base URL:`, one that bundles none links the site with absolute URLs, and a site copy may use either form), shipped in the package `files`, on the docs site at `/llms.txt`, as version-matched docs bundled in the package, or a combination (it says why). Bundling happens only when a command reads the docs or offline use is wanted, with a `prepack` sync and a `--check` against the source.
- For a docs site: a markdown copy of each page, an index linked to those copies, and `<link>` discovery entries. It drives a framework plugin where one meets the bar (VitePress, Docusaurus, Rspress) and generates for Starlight, with a post-build guard that fails on an unmapped page either way. `llms-full.txt` only on request.
- The `--check` call added to the command CI already runs, not a new job. It applies to a committed or bundled copy, not to a file a site rebuilds on every deploy.
- For an agent plugin's docs site, a check that each skill's `SKILL.md` description, its docs page description, and its `llms.txt` line agree, run by the same generator.
- An issue listing the documentation gap the generator exposes. It does not write the missing docs.

An existing hand-written file is replaced by the generator, and its prose is carried over only after you see the before
and after.

## Asks before acting

It shows the before and after for a hand-written file. It reads the CI workflows first, including reusable ones.

## Hands off to

Nothing. [`agent-readiness`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1094/skills/agent-readiness/) sends its `llms.txt` fixes to this skill.

## Requirements

Node.js, plus the project's own formatter and verify command. The gap issue goes to the repo's issue tracker.

## Example

```
/llms-txt
```

More detail: [skill README](https://github.com/repobuddy/repobuddy/tree/main/packages/buddy/skills/llms-txt).
