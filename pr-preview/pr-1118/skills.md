# Agent skills

> The 19 repobuddy skills for coding agents, grouped by what you want done, with a page for each.

The [`repobuddy` package](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/repobuddy/) is an agent plugin as well as a CLI. The plugin ships agent skills:
instruction packs that a coding agent loads when a request matches. Each skill covers one repository chore, such as
merging dependency PRs, committing a unit of work, or setting up branch protection. Ask in plain words ("add badges to the
readme") or run the slash command (`/add-badges`).

Skills that need a deterministic step run a command through a forwarding script. See [Skill scripts](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/cli/skill-scripts/).
[Install the skills](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/skills/install/) first.

## Repo setup

| Skill | Use it to |
| --- | --- |
| [`setup-github-repo`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/skills/setup-github-repo/) | Apply merge settings, Dependabot, a branch ruleset, a merge backstop, and starter CI workflows with `gh` |
| [`scaffold`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/skills/scaffold/) | Create a new repository or package from a scaffold recipe a plugin ships |
| [`add-badges`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/skills/add-badges/) | Add or fix the status badge row in a readme |
| [`llms-txt`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/skills/llms-txt/) | Publish a generated `llms.txt` with a CI drift check |

## Dependencies and releases

| Skill | Use it to |
| --- | --- |
| [`merge-dep-prs`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/skills/merge-dep-prs/) | Merge dependency-update PRs, gated on whether CI covered what the change reaches |
| [`fix-security-pr`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/skills/fix-security-pr/) | Fix a PR that fails an audit, CVE, Dependabot, or Snyk check so CI passes |
| [`min-release-age`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/skills/min-release-age/) | Exempt one package version from the minimum-release-age gate, then restore it |
| [`setup-npm-trusted-publishing`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/skills/setup-npm-trusted-publishing/) | Register npm trusted publishers so releases need no `NPM_TOKEN` |

## Review

| Skill | Use it to |
| --- | --- |
| [`code-review`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/skills/code-review/) | Review a change through three engineering lenses and report where they disagree |
| [`review-api`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/skills/review-api/) | Review a library's public API against its own conventions |
| [`review-permissions`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/skills/review-permissions/) | Audit agent harness allowlists for risk and consolidate them |
| [`agent-readiness`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/skills/agent-readiness/) | Score how ready a repo or package is for coding agents, fix findings, benchmark cost |

## Docs

| Skill | Use it to |
| --- | --- |
| [`website`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/skills/website/) | Add an Astro docs site to a monorepo (`init`) or publish a static site from CI (`deploy`) |
| [`decisions`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/skills/decisions/) | Keep decisions on living pages that hold only what is current, and migrate numbered ADRs |

## Commits

| Skill | Use it to |
| --- | --- |
| [`commit`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/skills/commit/) | Commit one finished unit of work at a time, with no interactive git, by the repository's message rules |

## Issues and questions

The `epic`, `initiative`, `issue`, `pr`, and `project-tracker` skills come from the
[`project-tracker`](https://github.com/cyber-uni/project-tracker) plugin, which installs with repobuddy.

| Skill | Use it to |
| --- | --- |
| [`epic`](https://cyber-uni.github.io/project-tracker/skills/epic/) | Plan, revise, review, or hand off an epic and its child issues, or turn an issue or an initiative into an epic, on the tracker that holds epics |
| [`initiative`](https://cyber-uni.github.io/project-tracker/skills/initiative/) | Set a goal and its metric, and file the epics that move it as shells, or put an epic under a new initiative |
| [`issue`](https://cyber-uni.github.io/project-tracker/skills/issue/) | File a bug, feature, or task on the tracker for your repository, after a duplicate search |
| [`pr`](https://cyber-uni.github.io/project-tracker/skills/pr/) | Push a finished branch, open its pull request or merge request, and report each check, without merging |
| [`project-tracker`](https://cyber-uni.github.io/project-tracker/skills/project-tracker/) | Set up, show, change, and check which tracker holds each level and category of work |
| [`to-question`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/skills/to-question/) | Word a question or unblock request for Slack, Jira, GitHub, email, and others |

## Agent setup and sessions

| Skill | Use it to |
| --- | --- |
| [`init-buddy`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/skills/init-buddy/) | Install and log in the git host CLI, and seed a harness allow and deny list and Claude Code auto-mode rules |
| [`checkpoint`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/skills/checkpoint/) | Pause work into checkpoints, resume them in a fresh session, and check whether a session can be closed |
| [`repo`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/skills/repo/) | Offer the vetted sections a repository's `AGENTS.md` is missing, such as auto-commit, and write only what you approve |

## How a skill is described

A skill's `description` tells the agent when to load the skill, and its first sentence tells you what the skill does in
slash-command completion. cyber-agentkit explains both in
[What a description is for](https://cyber-uni.github.io/cyber-agentkit/agent-configuration/skills/overview/#what-a-description-is-for).
Each skill page here opens with that first sentence and may expand it, such as saying a review is read-only. The
`llms.txt` generator fails when a page does not start with its skill's first sentence.

## Which harnesses

The skills install into Claude Code, Cursor, Codex, and GitHub Copilot CLI. The `skills` CLI route also covers any
harness it supports. Individual skills read or write one harness's files: `review-permissions` reads six harnesses,
`init-buddy` writes allow lists for Claude Code, Cursor CLI, and Codex CLI. See
[Install the skills](https://repobuddy.github.io/repobuddy/pr-preview/pr-1118/skills/install/) for each route.
