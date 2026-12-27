# Your repository buddy

[![GitHub NodeJS][github-nodejs]][github-action-url]
[![Visual Studio Code][vscode-image]][vscode-url]

[`repobuddy`] helps you to manage your repository.

## Agent Skills

`repobuddy` provides [agent skills] for AI coding assistants (Claude Code, Cursor, etc.) to help manage your repository. Skills live in [`packages/buddy/skills/`](./packages/buddy/skills/), ship inside the [`repobuddy`] npm package as a [universal plugin], and install from a plugin marketplace or with the [Skills CLI].

### Available Skills

| Skill | Description |
| --- | --- |
| [`agent-readiness`] | Score how ready a repo is for coding agents — a gated level, the three fixes worth the most, and the tokens every session loads — hold a level in CI, then fix the findings one area per commit, and benchmark what agents cost before and after; `--package` scores how easily consumers' agents can use a library |
| [`commit`] | Commit one unit of work at a time, safe to run unattended — checks the change is done, stages files or hunks by name with no interactive git, verifies the staged snapshot, follows the repo's commitlint rules, and recovers from a hook rejection without `--no-verify` |
| [`fix-security-pr`] | Fix a PR that fails a security check — reads the audit, CVE, Dependabot, or Snyk failure, bumps the dependency or adds an override, verifies the audit, and pushes |
| [`epic`] | From the [`project-tracker`] plugin, installed with repobuddy: plan an epic and its child issues — outcome first, unknowns as spikes — promote an issue to an epic, or demote an initiative, moving the work to the tracker that holds epics when the routing says so |
| [`decisions`] | Keep project decisions on living pages that hold only what is current: record one, change one in place, or migrate numbered ADRs |
| [`initiative`] | From the [`project-tracker`] plugin: set an initiative's goal and one metric — measure, baseline, target — and file its epics as shells for `epic` to break down, or promote an epic by creating the initiative above it |
| [`issue`] | From the [`project-tracker`] plugin: file a bug, feature, or task on GitHub, or on the tracker a routing names — searches for duplicates first |
| [`llms-txt`] | Publish an `llms.txt` generated from a project's real public surface, with a CI drift check |
| [`init-buddy`] | Set up the machine for the repo's git host — detects the OS and existing MCP servers, then installs and logs in `gh`, `glab`, `tea`, `fj`, or `az`, and proposes a starting harness allow list |
| [`merge-dep-prs`] | Merge pending dependency update PRs — gates each merge on whether CI reached what the change can break, diagnoses CI failures, never merges release PRs |
| [`min-release-age`] | Exempt one package version from the minimum-release-age gate, restore it when the version ages past the window, and schedule the cleanup in CI |
| [`pr`] | From the [`project-tracker`] plugin: push a finished branch, open its pull request or merge request, and report each check with the log of a failing one — never merges |
| [`project-tracker`] | From the `project-tracker` plugin: record which tracker holds each level and category of work — bugs on GitHub, epics elsewhere — and check the routing still resolves, so `issue` files where the team decided |
| [`review-api`] | Review a library's public API for consistency and completeness against its own conventions — drift, sibling-justified gaps, docs vs exports |
| [`scaffold`] | Create a new repository or package from a recipe a plugin ships — lists the installed recipes, asks the recipe's inputs, runs the host's setup skill, and writes nothing before you confirm the plan |
| [`review-permissions`] | Audit what your agents are allowed to do — risk-rank every grant, then tighten and consolidate it |
| [`checkpoint`] | `save` checkpoints from any agent session that a fresh session can continue from — next step first, settled decisions, open questions, in another repo when the work belongs there — `resume` one without reopening settled decisions, and `wrap-up` to learn whether a session can be closed |
| [`repo`] | Offer the vetted sections a repo's `AGENTS.md` is missing, one at a time — today Commit Discipline, which has agents commit each finished unit unasked — and write only what you approve |
| [`setup-github-repo`] | Set up a GitHub repo with branch protection, a merge backstop, Dependabot, and CI |
| [`website`] | Work on a repo's docs website — `init` adds an Astro/Starlight site to a monorepo; `deploy` publishes a static site to GitHub, GitLab, or Codeberg Pages, Bitbucket, or Azure Static Web Apps; `update` changes an existing site |
| [`to-question`] | Word a question for Slack, Jira, Linear, Asana, GitHub, GitLab, Bugzilla, Redmine, Trac, or email — checks the markup before you paste |

### Installing as a Plugin

Install the plugin from [`cyber-uni/marketplace`](https://github.com/cyber-uni/marketplace), which lists it
as `repobuddy`.

**Claude Code**

```
/plugin marketplace add cyber-uni/marketplace
/plugin install repobuddy@cyber-uni
```

**Codex**

```sh
codex plugin marketplace add cyber-uni/marketplace
codex plugin add repobuddy@cyber-uni
```

**GitHub Copilot CLI**

```sh
copilot plugin marketplace add cyber-uni/marketplace
copilot plugin install repobuddy@cyber-uni
```

Start a new session before using the plugin.

Cursor has no command-line install; a workspace admin imports `cyber-uni/marketplace` from
Dashboard → Plugins → Team Marketplaces → Add Marketplace → Import from Repo.

Several skills load their instructions with the `reference` skill of the
[`cyber-agentkit`](https://github.com/cyber-uni/cyber-agentkit) plugin, so a plugin, a repository, or a
user can customize them. `repobuddy` declares `cyber-agentkit` as a plugin dependency, and
`cyber-uni/marketplace` lists both. Claude Code installs it with `repobuddy`; it is the only harness that
installs plugin dependencies. On Cursor, Codex, and GitHub Copilot CLI, install `cyber-agentkit@cyber-uni`
by hand. Without it, a skill that ships a
default reads that default, and no customization applies.

Installed `repobuddy` from the `repobuddy/repobuddy` marketplace? It no longer updates: remove it and install
from `cyber-uni/marketplace` as
[Move from the repobuddy marketplace](https://repobuddy.github.io/repobuddy/skills/install/#move-from-the-repobuddy-marketplace)
shows. See [Install the skills](https://repobuddy.github.io/repobuddy/skills/install/) for the update and
uninstall commands of each route.

### Installing with the Skills CLI

For an agent without a plugin system:

**List available skills:**

```sh
npx skills add repobuddy/repobuddy --list
```

**Install all skills:**

```sh
npx skills add repobuddy/repobuddy
```

**Install specific skills:**

```sh
npx skills add repobuddy/repobuddy --skill issue --skill setup-github-repo
```

Some skills run a committed forwarding script, `scripts/repobuddy.mjs`. Installed from git as above, it runs
`npx -y repobuddy@<version>`, which needs network access; inside the npm package it runs the package's own CLI. See [Scripts and npx](https://repobuddy.github.io/repobuddy/skills/install/#scripts-and-npx).

Update with `npx skills update`; uninstall with `npx skills remove <skill>` or `npx skills remove --all`.

**Via Claude Code** — ask Claude to find and install a skill:

```
find a skill for creating issues
```

or install directly:

```
/find-skills repobuddy/repobuddy
```

### Related Skill Collections

These companion repositories provide additional skills often used alongside `repobuddy`:

| Repository | Skills |
| --- | --- |
| [`repobuddy/buddy-changesets`] | Changeset authoring and release setup |

Install from a related repo the same way:

```sh
npx skills add repobuddy/buddy-changesets
```

## [@repobuddy/biome]

[![NPM version][npm-biome-image]][npm-biome-url] [![NPM downloads][downloads-biome-image]][npm-biome-url] [![Codecov][codecov-biome-image]][codecov-biome-url]

> Contains predefined configs for [biome].

## [@repobuddy/jest]

[![NPM version][npm-jest-image]][npm-jest-url] [![NPM downloads][downloads-jest-image]][npm-jest-url] [![Codecov][codecov-jest-image]][codecov-jest-url]

> Contains various presets and config to customize [jest].

## [@repobuddy/test]

[![NPM version][npm-test-image]][npm-test-url] [![NPM downloads][downloads-test-image]][npm-test-url]

> Shared test utilities used across the `repobuddy` packages.

## [@repobuddy/typescript]

[![NPM version][npm-ts-image]][npm-ts-url] [![NPM downloads][downloads-ts-image]][npm-ts-url] [![Codecov][codecov-ts-image]][codecov-ts-url]

> Provides tools and utilities to take care of [TypeScript] stuffs, so you don't have to.

## [@repobuddy/vitest]

[![NPM version][npm-vitest-image]][npm-vitest-url] [![NPM downloads][downloads-vitest-image]][npm-vitest-url]

> Contains various presets and config to customize [vitest].

## [repobuddy]

[![NPM version][npm-cli-image]][npm-cli-url] [![NPM downloads][downloads-cli-image]][npm-cli-url]

> CLI for managing your repository.

[@repobuddy/biome]: ./packages/biome/readme.md
[@repobuddy/jest]: ./packages/jest/readme.md
[@repobuddy/test]: ./packages/test/readme.md
[@repobuddy/typescript]: ./packages/typescript/readme.md
[@repobuddy/vitest]: ./packages/vitest/readme.md
[repobuddy]: ./packages/buddy/readme.md
[agent skills]: https://github.com/vercel-labs/skills
[Skills CLI]: https://github.com/vercel-labs/skills
[universal plugin]: https://github.com/agentplugins/agent-plugins-spec
[`agent-readiness`]: ./packages/buddy/skills/agent-readiness/SKILL.md
[`fix-security-pr`]: ./packages/buddy/skills/fix-security-pr/SKILL.md
[`epic`]: https://cyber-uni.github.io/project-tracker/skills/epic/
[`initiative`]: https://cyber-uni.github.io/project-tracker/skills/initiative/
[`issue`]: https://cyber-uni.github.io/project-tracker/skills/issue/
[`pr`]: https://cyber-uni.github.io/project-tracker/skills/pr/
[`project-tracker`]: https://cyber-uni.github.io/project-tracker/skills/project-tracker/
[`llms-txt`]: ./packages/buddy/skills/llms-txt/SKILL.md
[`init-buddy`]: ./packages/buddy/skills/init-buddy/SKILL.md
[`merge-dep-prs`]: ./packages/buddy/skills/merge-dep-prs/SKILL.md
[`min-release-age`]: ./packages/buddy/skills/min-release-age/SKILL.md
[`review-api`]: ./packages/buddy/skills/review-api/SKILL.md
[`review-permissions`]: ./packages/buddy/skills/review-permissions/SKILL.md
[`scaffold`]: ./packages/buddy/skills/scaffold/SKILL.md
[`checkpoint`]: ./packages/buddy/skills/checkpoint/SKILL.md
[`commit`]: ./packages/buddy/skills/commit/SKILL.md
[`repo`]: ./packages/buddy/skills/repo/SKILL.md
[`setup-github-repo`]: ./packages/buddy/skills/setup-github-repo/SKILL.md
[`website`]: ./packages/buddy/skills/website/SKILL.md
[`decisions`]: ./packages/buddy/skills/decisions/SKILL.md
[`to-question`]: ./packages/buddy/skills/to-question/SKILL.md
[`repobuddy/buddy-changesets`]: https://github.com/repobuddy/buddy-changesets
[biome]: https://biomejs.dev/
[codecov-biome-image]: https://codecov.io/gh/repobuddy/repobuddy/badge.svg?flag=biome
[codecov-biome-url]: https://codecov.io/gh/repobuddy/repobuddy
[codecov-jest-image]: https://codecov.io/gh/repobuddy/repobuddy/badge.svg?flag=jest
[codecov-jest-url]: https://codecov.io/gh/repobuddy/repobuddy
[codecov-ts-image]: https://codecov.io/gh/repobuddy/repobuddy/badge.svg?flag=typescript
[codecov-ts-url]: https://codecov.io/gh/repobuddy/repobuddy
[downloads-biome-image]: https://img.shields.io/npm/dm/@repobuddy/biome.svg?style=flat
[downloads-cli-image]: https://img.shields.io/npm/dm/repobuddy.svg?style=flat
[downloads-jest-image]: https://img.shields.io/npm/dm/@repobuddy/jest.svg?style=flat
[downloads-test-image]: https://img.shields.io/npm/dm/@repobuddy/test.svg?style=flat
[downloads-ts-image]: https://img.shields.io/npm/dm/@repobuddy/typescript.svg?style=flat
[downloads-vitest-image]: https://img.shields.io/npm/dm/@repobuddy/vitest.svg?style=flat
[github-action-url]: https://github.com/repobuddy/repobuddy/actions/workflows/release.yml
[github-nodejs]: https://github.com/repobuddy/repobuddy/actions/workflows/release.yml/badge.svg
[jest]: https://jestjs.io/
[npm-biome-image]: https://img.shields.io/npm/v/@repobuddy/biome.svg?style=flat
[npm-biome-url]: https://npmjs.org/package/@repobuddy/biome
[npm-cli-image]: https://img.shields.io/npm/v/repobuddy.svg?style=flat
[npm-cli-url]: https://npmjs.org/package/repobuddy
[npm-jest-image]: https://img.shields.io/npm/v/@repobuddy/jest.svg?style=flat
[npm-jest-url]: https://npmjs.org/package/@repobuddy/jest
[npm-test-image]: https://img.shields.io/npm/v/@repobuddy/test.svg?style=flat
[npm-test-url]: https://npmjs.org/package/@repobuddy/test
[npm-ts-image]: https://img.shields.io/npm/v/@repobuddy/typescript.svg?style=flat
[npm-ts-url]: https://npmjs.org/package/@repobuddy/typescript
[npm-vitest-image]: https://img.shields.io/npm/v/@repobuddy/vitest.svg?style=flat
[npm-vitest-url]: https://npmjs.org/package/@repobuddy/vitest
[vitest]: https://vitest.dev/
[`repobuddy`]: https://www.npmjs.com/package/repobuddy
[typescript]: https://typescriptlang.org/
[vscode-image]: https://img.shields.io/badge/vscode-ready-green.svg
[vscode-url]: https://code.visualstudio.com/
