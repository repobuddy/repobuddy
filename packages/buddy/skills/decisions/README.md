# decisions

Keeps a project's decisions on living pages: one page per area in `docs/decisions/`, one entry per decision that
still holds, each with the rule, why, and what was rejected. It records a new decision, edits a changed one in
place, and migrates a log of numbered ADRs, so that an agent searching the repository finds only what is current.
Git keeps the old words.

## Research

- Two experiments on [repobuddy#1090](https://github.com/repobuddy/repobuddy/issues/1090) compared where
  decisions can live. In the
  [second](https://github.com/repobuddy/repobuddy/issues/1090#issuecomment-8058338809), living pages answered
  84 of 84 tasks, against 82 for numbered ADRs, 75 for commit messages, and 74 for a decision store, and agents
  saw far less replaced text than with ADRs. It tested reading only.
- Prior art: the ADR skills found with `npx skills find`, such as
  [`documentation-and-adrs`](https://skills.sh/addyosmani/agent-skills/documentation-and-adrs) and
  [`architecture-decision-records`](https://skills.sh/wshobson/agents/architecture-decision-records), keep
  accepted records unchanged and supersede them with new ones, which is what leaves replaced text in search
  results. So this skill was built.
- Intent: unchanged by the research.

## Install

Install the `repobuddy` plugin (see the
[repository readme](https://github.com/repobuddy/repobuddy/blob/main/readme.md#installing-as-a-plugin)), or add the
skill alone:

```sh
npx skills add repobuddy/repobuddy --skill decisions
```

## How to invoke

Ask for it, or run `/decisions [record|change|migrate]` where slash commands are supported.
