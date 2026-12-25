# agent-skills

Ship installable agent skills to consumers. A consumer runs `npx skills add repobuddy/repobuddy` and
gets the skills under `skills/` — each one a `SKILL.md` plus whatever material it loads at runtime.

One unit per shipped skill.

| Unit | Subject |
|---|---|
| [merge-dep-prs](./merge-dep-prs/README.md) | Merge dependency-update PRs — **the merge gate only** |
| [to-question](./to-question/README.md) | Format a question or discussion for a target platform |
| [scaffold](./scaffold/README.md) | List the installed scaffold recipes and apply one after a single confirmation |

The tracker suite's units (`issue`, `epic`, `initiative`, `project-tracker`, and `work-references`) moved to [cyber-uni/project-tracker](https://github.com/cyber-uni/project-tracker/blob/main/.agents/spec/agent-skills/README.md).

Skills present in `skills/` with no unit here are **not yet backfilled** — `agent-readiness`,
`init-buddy`, `min-release-age`, `checkpoint`, `repo`, `setup-github-repo`, `setup-npm-trusted-publishing`, `website`. They are a
standing worklist, not a claim that they are unspecified by design.

`commit` has no unit here: its spec is its own skill folder, written through cyber-agentkit's `/skill`
aspects (the README's Intent and Research, `SKILL.md`'s `## Done when`, and `evals/`). `decisions` is specified the
same way.

`merge-dep-prs` is **partially** backfilled: its unit specifies the merge gate and nothing else. The
rest of that skill — PR classification, CI triage, the fix recipes, changesets, closing obsolete PRs
— stays on the same worklist. When that rest lands in the same unit, its H1 (`merge-dep-prs — the
merge gate`) and the scoping paragraph in its `## What` both have to go; note it here so the rename
is not discovered late.
