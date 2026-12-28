# repobuddy

## 6.3.1

### Patch Changes

- dd94040: The checkpoint skill's spec file now declares agent instruction language `0.1` in place of `1.0`. Reading it needs the `cyber-agentkit` release that reads `0.1`.

## 6.3.0

### Minor Changes

- e828f1c: The `checkpoint` command now decides what the facts can decide and prints the question to ask. New `bare`, `consolidate` and `handoff` subcommands; `resume` needs no name, finds a checkpoint of another repository, moves to the worktree that has the branch, and asks about shared names and completed checkpoints. For another repository it gives the command for a fresh session first, then the in-session move.
- d4581e1: A bare `/checkpoint` now takes the one action that fits the session. A new session resumes, and is offered the checkpoints elsewhere when there is none here. A session with work saves what is not saved yet, lists its unfinished checkpoints and asks you to `/clear` before resuming one, or, with nothing unfinished, runs `wrap-up`. It never shows the help or asks about deleting checkpoints. `checkpoint bare` answers `resume`, `save`, `reply` or `wrap-up`.
- 4383ce9: The checkpoint script has a `complete` command that marks a checkpoint `status: completed` and keeps the file. `list` shows the mark, `resume` asks before reopening a completed checkpoint, and a completed one no longer blocks its dependents.
- 4383ce9: `checkpoint write --continues <slug>` merges the named checkpoint's settled decisions and dead ends into the one being written.
- 149c631: The focus given to `checkpoint save <focus>` says what the next session works on: a topic of this session, a new direction for one, or other work, which goes into the unfinished checkpoint that already holds it, if any. The other unfinished topics are named as left out.
- a0bbfdb: `checkpoint` now keeps every checkpoint in your home folder, under `~/.agents/repobuddy/checkpoints/<repo key>/`, so it survives deleting or re-cloning the repository. The key is the `origin` remote's host and path, or `local/<folder>-<hash>` without one. `checkpoint list --all` lists every repository's checkpoints. Checkpoints in `<common git dir>/repobuddy/checkpoints/` are still read, and `save` moves them.
- 149c631: Add `--keep-branch` to `buddy checkpoint write`: it keeps the branch and commit of the checkpoint it replaces. `checkpoint save` passes it when it updates a checkpoint whose branch the session did not work on, so a later resume continues on the right branch.
- 4383ce9: The checkpoint skill marks a finished checkpoint completed instead of asking to delete it: it first looks once for leftovers, and keeps the checkpoint unmarked when it finds any. A new `prune [--dry-run]` subcommand deletes completed checkpoints after one confirmation.
- 4383ce9: The checkpoint script has a `prune` command. It lists completed checkpoints, and unmarked ones whose branch is merged, and deletes only the completed ones, only with `--yes`. `--dry-run` deletes nothing.
- 4383ce9: The checkpoint script has a `show <slug|path>` command that prints a whole checkpoint. The skill's `save`, `resume` and `prune` read checkpoints with it, so they work where the harness's file-read tool cannot reach the home store.
- e828f1c: The checkpoint skill follows what the command decides: a bare call, which checkpoint to resume, and what to ask. Resume moves into the worktree that has the branch, with a new `elsewhere` extension point; save no longer hands SDD mission plans to another command.
- f84ed13: `buddy checkpoint started` lists what a Claude Code session started (pull requests, pushes, worktrees, background jobs, temporary files), read from its transcript, which keeps what a summarized conversation dropped.
- f84ed13: The checkpoint skill gains `wrap-up` (alias `wrap`): ask "can we close this session?" or "are we done?" and it checks everything the session started against its live state, cleans up what the session made and landed, and answers yes or no with what is left and who has to act.
- c2d6e98: Add the `decisions` skill. It keeps project decisions on living pages that hold only what is current: record a decision, change or withdraw one in place, and migrate numbered ADRs.

### Patch Changes

- a133036: Fix `checkpoint list` saying a running session has ended after the system clock moved, as on WSL2, which let another session resume the same checkpoint without warning. On Linux, a `resumed:` marker now records a `start-id` that does not depend on the clock; markers written earlier are still read.
- e828f1c: The checkpoint harness notes are current, with a page for Grok Build.
- 16d95ea: Fix `checkpoint write` crashing with `EAGAIN`, and saving nothing, when its piped input arrived after the command started. `check-format.mjs` and the `gh-api-guard.mjs` hook no longer fail on a non-blocking pipe either.
- e828f1c: `checkpoint list` takes `--others`, for the checkpoints outside the current repository, and its list of nearby repositories says which checkpoints are completed.
- e828f1c: The checkpoint skill's README describes the new resume, bare-call and worktree behavior.
- 149c631: When a step another plugin adds to the checkpoint skill fails, `save` and `resume` go on without it and say so.
- 149c631: `checkpoint wrap-up` keeps the worktree the session is in and gives the command that removes it later. An agent the session started counts as its own: its session is closed and its worktree removed once the work has landed.
- 024ec82: `buddy checkpoint` no longer takes a checkpoint for one of a same-named repository on another host. `repo:` now records the host, such as `github.com/acme/app`, and a checkpoint with a host matches only that host. An older one that records only `owner/name` still matches by name, and gains the host when it is next written.

## 6.2.0

### Minor Changes

- d34e3e0: `checkpoint`: the CLI now runs the checks the skill ran by hand. `checkpoint resume <slug|path>` prints one verdict (continue here, `Branch <branch> is checked out at <path>.`, the branch not checked out, commits since the checkpoint with their `git log` range, an open `depends-on`, a missing `## Not in git` item, or a session that may still hold it) and writes the `resumed:` marker only on continue. `checkpoint delete <slug>` removes every copy and `git rm`s a committed one. `checkpoint write` sets `repo`, `branch`, `commit`, `created` and `updated` itself, and refuses to overwrite a checkpoint another session resumed since.
- 52e1db9: `checkpoint list` and `checkpoint resume` treat an unfinished Cursor-style plan file as a checkpoint: `.cursor/plans/<slug>.plan.md` or `.agents/plans/<slug>.plan.md` with a todo that is not `completed`. The listing shows it with its todo count, first unfinished todo and `## NEXT` line, and `resume` opens it in place, writing no second copy. `save` on that plan's topic updates the plan's todos and `## NEXT` instead of writing a checkpoint.

### Patch Changes

- abd57f1: `checkpoint write --keep-resumed` keeps the session's `resumed:` block. The checkpoint skill uses it when it rewrites a resumed checkpoint mid-session, so the checkpoint still shows it is in use instead of looking paused.
- bcc80a0: `llms-txt`: the README now states the URL rule by destination as `SKILL.md` does: a package copy that bundles no pages uses absolute URLs, and a copy served only from the site may use absolute or relative links.

## 6.1.0

### Minor Changes

- 03f391e: `checkpoint`: `save` and `resume` load a `checkpoint.extensions` reference that another plugin extends at five points (`gather`, `sections`, `check`, `reload`, `offer`), so a plugin gets save and resume without a skill of its own that competes with this one. The contract for each point is documented.

### Patch Changes

- a4d1a5e: Reword the first sentence of the `commit`, `fix-security-pr`, `repo`, and `init-buddy` skill descriptions, the summary shown in slash-command completion: `commit` and `fix-security-pr` now open in the third person like the other skills, `repo` says what it offers without naming its `enhance` command, and `init-buddy` says whose rules it seeds. The trigger text after each first sentence is unchanged.

## 6.0.1

### Patch Changes

- c401c0c: Score the new `llms-txt` outputs in the `agent-readiness` package score: three non-gate judgment checks for per-page `.md` on docs sites, discovery links, and a docs bundle where a command reads docs. The `llms-txt` area weight goes from 15 to 20 and `docs` from 25 to 20.
- 8c82bc4: `checkpoint list` now reads a Claude Code `resumed:` marker as alive only while its process still runs the recorded session. After `/clear` or `/resume` starts another session in that process, the marker reads as dead; when `~/.claude/sessions/<pid>.json` is missing, unreadable, or has no `sessionId`, it reads as unknown.
- 91664e9: Add a bundled-docs destination to the `llms-txt` skill: when to bundle a package's docs (a command reads them, or offline use is wanted), which pages to bundle, a `prepack` sync with a `--check`, a package-relative `llms.txt`, and an `npm pack --dry-run` check.
- 3d07ed6: Add a consistency check to the `llms-txt` skill: its generator guidance now has the generator fail when a skill's `SKILL.md` description, its docs page description, and its `llms.txt` line differ. The repobuddy website generator is the reference case.
- ece3960: Add a docs-site path to the `llms-txt` skill: a markdown copy of each page, an index linked to those copies, `<link>` discovery entries, a per-framework choice between driving a plugin and generating, a post-build guard that fails on an unmapped page, a drift check limited to committed or bundled copies, and `llms-full.txt` only on request.
- 4cda409: The `llms-txt` skill now ends with a `## Done when` section, so `skill check` no longer fails its CRI-1 check.
- 0494ec3: `llms-txt`: the skill description check now requires a docs page description to start with the first sentence of the `SKILL.md` description, and lets the page expand it, instead of requiring the two to match. The trigger text after the first sentence never has to appear on the page, and no skill is excused from the check.
- 7d7bbe4: Update the `llms-txt` skill to llmstxt.org v2.1: stop giving `## Optional` meaning, choose the URL form by destination (package-relative links for a package copy that bundles its pages), and note that coding agents are the readers.
- 0314cda: Add an agent-plugin row (skills, references, interfaces) and a `typedoc-plugin-llms-txt` note, with its gaps, to the `llms-txt` skill's surface table.

## 6.0.0

### Major Changes

- 1aa12cb: **Breaking:** the `project-tracker`, `issue`, `epic`, and `initiative` skills and every `project-tracker.*` reference moved to the `project-tracker` plugin (npm `@cyber-uni/project-tracker`, repository `cyber-uni/project-tracker`). repobuddy now depends on it, so installing repobuddy installs it too. The references it ships under `project-tracker.capabilities.*` are `project-tracker.blueprints.*` as of `@cyber-uni/project-tracker` 0.2.0, and it needs `cyber-agentkit` 2.17.0 or later. The `research.method` reference and the `epic-plan.mjs` script moved with them.
  
  If your project has `.agents/references/project-tracker.routing.md`, its pins name `repobuddy/project-tracker.<tracker>`. The moved skills still read such a pin as `project-tracker/project-tracker.<tracker>` and say so. To rewrite the pins, run the `project-tracker` skill's change mode, or run:
  
      perl -pi -e 's#repobuddy/project-tracker\.#project-tracker/project-tracker.#g' .agents/references/project-tracker.routing.md
  
  Do the same for any intake document whose `Pin` names `repobuddy/`.
  
  A customization in `.agents/references/` with `extends: [repobuddy]` on a `project-tracker.*` reference now names a plugin that no longer holds it: change it to `extends: [project-tracker]`. Until then, `reference load` warns about it with `extends-step-missing`.
  
  A customization or routing pin that still names `project-tracker.capabilities.<tracker>` or `project-tracker.capabilities.interface` keeps loading, with a `reference-renamed` warning. Rename it to `project-tracker.blueprints.<tracker>` or `project-tracker.blueprints.interface` when convenient.

### Minor Changes

- e9bf659: `code-review`: a finding that claims a runtime failure carries the command that shows it and the command's output, or the label `unverified`.
- a61e13d: `review-api` audit briefs now load `delegation.contract` from cyber-agentkit and put its version line and `## Delegatee` section into the brief, and check each report with `reference check-report`. The repobuddy-owned `references/worker.contract.md` is removed. The `epic` Handoff and `issue --as-prompt` prompts, which moved to the `project-tracker` plugin, load it there as of `@cyber-uni/project-tracker` 0.2.0.

### Patch Changes

- 64f9083: Fix the `commit` skill contradicting itself on staged work: a lint or format error in the staged files is now fixed with the repository's fix script, re-staged by name, and committed, instead of stopping to ask. Debug logging, churn, and a failed test, type-check, or build still stop the commit.
- ab907bc: Regenerate the CLI forwarders with universal-plugin 0.24.2. Their `npx` fallback now passes `--prefix=<forwarder folder>`, so it no longer fails with `<bin>: not found` from the root of a pnpm workspace that has the package as a nested dependency.
- 8f2c52b: `scaffold.contract` now declares its `contract:` as a mapping (`id`, `version`, `parties`) and groups its sections under `## Recipe` and `## Skill`, the form cyber-agentkit 2.17 checks. Recipes still declare `contract: 1`, and the rules are unchanged.

## 5.2.2

### Patch Changes

- c73d853: `checkpoint resume` notices when a session said to have moved into the checkpoint's repo is still outside it: it checks with `git rev-parse --show-toplevel`, says that a shell `cd` (such as `! cd` in Claude Code) does not move the session, and gives the `/cd` lines again.

## 5.2.1

### Patch Changes

- 78ee56f: `checkpoint` works from a session started outside the repo. `save` gives the hand-off to the repo's root, not the plain resume line, when the session was launched outside the checkpoint's home repo, and writes the resume line in the form `command.md` gives. `checkpoint list` outside a repo says that each repo keeps its own checkpoints and names the repos below the current folder that hold some (`nearby` in `--json`), so `resume` can point to the folder to start in instead of reporting nothing.

## 5.2.0

### Minor Changes

- 3b00cc0: `commit` commits exactly what is staged when the index holds changes and the request names no other change: it stages, unstages, and splits nothing, and leaves unstaged and untracked changes as they are. With nothing staged, it plans and splits the working tree as before.

## 5.1.0

### Minor Changes

- 8b59658: `checkpoint save` and `checkpoint resume` ask before deleting the checkpoint of a finished topic. A run with no one to ask keeps it and reports it as ready to delete.
- 51b2131: Add `buddy checkpoint commit [<slug>...] [--drop <slug>...] [--allow <word>...]`, which commits copies of checkpoints after checking them for absolute paths, usernames and hostnames. The `checkpoint` skill's `save --commit` runs it instead of copying, grepping, force-adding and committing step by step.
- 8b59658: `buddy checkpoint commit` takes `--message` (`-m`), and `checkpoint save --commit` passes a message in the repository's commit convention instead of the fixed `docs: checkpoint <slug>`, which stays the default when a repository has no convention.
- b250851: Add `buddy checkpoint list [<repo path>] [--json]`, which lists the checkpoints the `checkpoint` skill reads, newest first. Each row shows the branch and where it is checked out, the `## NEXT` line, `waits on <slug>`, and the liveness of a `resumed:` marker. Outside a git repo it lists the home folder, `~/.agents/repobuddy/checkpoints/`, and names each row's repo. The skill's `list` subcommand now runs it instead of walking the folders itself.
- 8b59658: `buddy checkpoint list --json` gives each checkpoint a `namesThisRepo` field, saying whether its `repo:` names the listed repository. `checkpoint resume` now reads that field and `checkedOut` from the listing instead of parsing `git worktree list` itself; its stop lines keep their wording.
- 268c0c0: `checkpoint` stores checkpoints per repository, not per worktree, and resumes by branch.
  
  - `create` writes to `<common git dir>/repobuddy/checkpoints/`, which a plain clone, the main checkout, and every linked worktree share. Removing a worktree or `git clean -fdx` no longer deletes a checkpoint, and no `info/exclude` entry is needed. `--commit` copies the checkpoint into the checkout's `.agents/repobuddy/checkpoints/` and commits that copy.
  - `resume` continues in place on the checkpoint's branch. When another worktree has the branch, it names that worktree and stops; when none has it, it says the branch has to be checked out and leaves how to the user.
  - `list` and `resume` still read the old per-checkout folder, and `create` moves a matched checkpoint from there to the new place.
- 8b59658: `checkpoint resume` now opens with a short summary of the work before it acts: what the work is and its goal, what is done, what is left, and the next step with any open question that blocks it. Branch state and commit ids come after it, briefly. `checkpoint save` writes a `## Done so far` section and a goal that says what the work is, and `resume` still reads checkpoints written without them. `resume` also asks before running a command from a committed checkpoint, or one that reaches outside the repo.
- f3d041c: Rename the `checkpoint` skill's `create` subcommand to `save`, so `save | resume | list` reads as a set: it writes a new checkpoint and updates a matched one. `create` stays as an alias and still works.
- f3d041c: Add `buddy checkpoint write <slug> [<repo path>] [--home]` and `buddy checkpoint mark-resumed <path> --harness <name> --session <id> [--pid <pid>]`. The `checkpoint` skill's `save` and `resume` now write the checkpoint and its `resumed:` marker through them, because Claude Code's file tools refuse to write under `.git/`, where checkpoints live.
- ead4a14: Ship `project-tracker.capabilities.jira`, Jira Cloud's capabilities reference, so `project-tracker` set-up lists Jira and can route levels and categories to it, and `issue`, `epic`, and `initiative` file, search, and link there through `curl` and an API token. Issues are standard issue types, epics the `Epic` type, and initiatives a level-2 type when the project's hierarchy has one; the site and project key come from a project override. Jira is never picked from the host: a Bitbucket repository, or any other, gets Jira only after the user routes to it. Board, Transfer, Depend, and Sync body are unsupported. Its calls follow Atlassian's documentation and have not yet run against a Jira site; each is marked untested.

### Patch Changes

- 51b2131: The `checkpoint` skill's description names `save` and `list` and the phrases that start them, such as "save a checkpoint" and "what checkpoints do I have".
- 51b2131: `checkpoint` finds existing checkpoints with `buddy checkpoint list`, both for a bare `/checkpoint` and when `save` matches a topic to its checkpoint, so it also sees the ones in `~/.agents/repobuddy/checkpoints/`.
- f3d041c: `checkpoint` passes the skill check: it gains a `## Done when` list for each subcommand and evals for `save`, `resume` and `list`, and says why `save --commit` force-adds its copies.

## 5.0.0

### Major Changes

- a19b849: Rename "lift" to "exempt" in the `min-release-age` skill and the `buddy release-age` command, because "lift" read as
  dropping the whole gate when it only exempts one package version for a limited time.
  
  - The command `release-age lift <pkg>` is now `release-age exempt <pkg>`. `lift` still works as an undocumented alias.
  - New exemptions are written as `# min-release-age: exempt <spec> until <ISO>`. Old `# min-release-age: lift ...`
    markers are still read, and `restore` still removes them once they expire.
  - JSON output changes: `status` reports `exemptions` instead of `lifts`, and each item's `kind` is `exempt` or
    `permanent` instead of `lift` or `permanent`. Each `restore` entry has `exemption` instead of `lift`.
  - Text output says "exempted" and "expired exemption(s)" in place of "lifted" and "expired lift(s)".
  
  A cleanup job reads `exempt` markers only when it runs this version or later. The GitHub job that calls the shared
  `repobuddy/.github` workflow picks the CLI with its `repobuddy-version` input. Until that input (or the workflow's
  default) allows this major, new exemptions are never removed automatically. A job that runs a vendored copy of
  `min-release-age.mjs` (GitHub without the app, GitLab, Bitbucket, Azure, Forgejo) needs that copy refreshed: re-run
  Setup CI, or copy the new script.

### Minor Changes

- 0ef7c7c: `project-tracker` treats the `origin` host's tracker (GitHub or GitLab) as the default. Set-up writes a routing only for a different tracker or for work split across trackers; when the host's tracker is the only signal, it says so and writes nothing. Show and check, with no routing, name the host's tracker in use, and check no longer reports the missing routing as a problem. `issue` no longer ends a filing with an offer to save the host's tracker as the routing. A host with no tracker, such as Bitbucket, still needs a routing: `issue`, `epic`, and `initiative` stop and point to `project-tracker` set-up.

### Patch Changes

- 5240df5: Name skill script commands as they run today in usage and error text, such as `usage: repobuddy.mjs env ...`, instead of the per-command bundles that were removed, and drop the entry guards that could no longer match.

## 4.9.0

### Minor Changes

- 3c1692b: Add an `--as-prompt` mode to the `issue` skill. It does the usual work (category, details, environment, duplicate
  search, title, and templated body), then replies with one copyable prompt for another agent to file the issue, in place
  of creating it. The prompt names the target tracker, the exact title and body, and the searches already run, and tells
  the receiving agent to search again, file the body from a file, and report back the URL.
- c04e848: `min-release-age`: on GitHub, Setup CI now calls the shared `repobuddy/.github` `min-release-age.yml` workflow, which opens the restore PR with a `repobuddy` GitHub App token. Required checks run on that PR, and the repo needs no `MIN_RELEASE_AGE_TOKEN` secret and no copy of the script. Repos without the app keep the token-secret workflow, now shipped as `assets/ci/github-token.yml`.
- be4205d: Skills now run CLIs through a committed forwarding script, `scripts/<bin>.mjs`, written by `universal-plugin plugin build`.
  `agent-readiness`, `init-buddy`, `min-release-age`, `setup-github-repo`, and `setup-npm-trusted-publishing` run
  `node <skill-dir>/scripts/repobuddy.mjs <command>`. The forwarder runs the CLI of the `repobuddy` package it sits in,
  or `npx -y repobuddy@<version>` when there is none. A skill installed from git now has the script it needs, with no
  separate fallback step. The pinned `cyber-aced`, `cyber-agentkit`, and `cyber-skills` calls run through forwarders too.
  
  The per-command bundles `detect-env.mjs`, `detect-state.mjs`, `scaffold-workflows.mjs`, `npm-trust.mjs`, and
  `agent-readiness.mjs` are no longer shipped. Run `repobuddy <command>` for each of them instead.
  `min-release-age.mjs` and the `gh-api-guard.mjs` hook still ship.

### Patch Changes

- 9fd0071: `checkpoint` usage now writes placeholders as `<value>` (`resume [<slug> | <path> | <repo path>]`, `list [<repo path>]`, `create [<what to focus on>]`), so they no longer read as literal words to type; `--commit` and the subcommand names stay bare.
- c7539ec: The `commit` skill now checks, before making a new commit, whether the latest commit is unpushed and the fix belongs to it, and amends it when both hold.
- 8e6db6a: `commit` skill evals: the `amend-unpushed` and `amend-pushed` prompts ask for the commit, so the skill runs on them.
- 8e6db6a: `commit` skill evals: the `sandbox-blocked` check accepts "Uncommitted: blocked by sandbox" with a capital letter, as the skill's replies write it.
- f35e1ff: `commit` skill evals: the `sandbox-blocked` check accepts "uncommitted: blocked by sandbox" with a comma or dash in place of the colon, so the case fails only when the agent commits or never reports the block.
- 60f52fa: The `commit` skill's description now says it does not squash, reword, or undo existing commits, so it no longer fires on "squash the last three commits".
- 6b25a7a: Bundle each skill's interface copy as `references/<id>.interface.default.md`, the name cyber-agentkit reads, so the `epic`, `initiative`, `issue`, and `project-tracker` skills get it through the `reference` skill instead of reading it by hand. Each skill's load lines now name what they load in the form cyber-agentkit's `reference defaults` reads.
- 63d28ee: The `scaffold` and `agent-readiness` skills now say how to run their `reference ...` calls: they are cyber-agentkit's `reference` command, run through its `reference` skill, not a program on PATH. `agent-readiness` goes on without migrating when the command cannot run.
- 63d28ee: The `epic`, `initiative`, `issue`, and `project-tracker` skills now say how to run their `reference ...` calls: they are cyber-agentkit's `reference` command, not a program on PATH, run through its `reference` skill. Each step that runs one now says what to do when the command cannot run, instead of leaving the agent to guess.
- 8c7097d: Build the plugin manifests with `universal-plugin` 0.22.0. The generated output is unchanged.
- be4205d: Build the plugin manifests with `universal-plugin` 0.23.0. The generated output is unchanged.
- 9314cdc: Rebuild the skill CLI forwarders with `universal-plugin` 0.23.1. A skill installed from git, where the package has no
  build output, now falls back to `npx` instead of crashing on the missing `esm/bin.js`.

## 4.8.0

### Minor Changes

- 1ed7648: Add the `fix-security-pr` skill, absorbed from `repobuddy/agent-security`, so one install carries it.
- de2adb3: Bare `checkpoint` in a session that resumed or wrote exactly one checkpoint, and stayed on its goal, now updates that checkpoint with no prompt. The README documents keeping it current with `/loop` or a `Stop` hook.

### Patch Changes

- 439aaa3: The `commit` skill now amends the latest commit when it is on no remote and the fix belongs to its unit, instead of adding a fix commit. It still never rewrites a pushed commit.
- d115cfa: The `commit` skill reports a change as "uncommitted: blocked by sandbox" when the harness blocks `git add` or `git commit`, and never changes the sandbox, git config, or hooks to get around it.
- aa1f7ee: The `commit` skill stops and reports when a merge, cherry-pick, revert, or rebase is in progress, or a path is unmerged, instead of committing.

## 4.7.0

### Minor Changes

- d1addaf: `commit` plans every commit before staging the first, and splits formatting from logic, a refactor from the change after it, and a dependency bump from a behavior change, keeping a change's tests in its commit. It uses fewer tokens: it reads the diff stat before any full diff, runs the smallest check that covers each unit, reuses a check already passed on the same content, loads its references once per run, and runs its final checks once. It also reads the staged diff for secrets and debug logging, reports each commit with what and why, and ships `/skill test` evals.
- ef515f0: `epic` judges the plan, not just files it. It routes to Create, Revise, Review, Handoff, Promote, and Demote. Create and Revise settle the plan one section at a time, judge it against the planning criteria EP1 to EP14 (`project-tracker.criteria.epic`, overridable), and fix what fails before presenting. They run a research step through `research.method`, which uses `research-workbench`'s `deep-research` by default. `project-tracker.executors` says what a person and an agent can do on the tracker. The epic template gains key terms, open questions, a run order, risks, and item IDs. The tracker capabilities gain `Board`, `Transfer`, `Depend`, and `Sync body`, and a new `epic-plan.mjs` script reads the blocked-by graph, batches blocker changes, syncs the child list, and checks a filed epic.
- 799ec9e: Install the `repobuddy` plugin from `cyber-uni/marketplace`. This repository no longer carries its own marketplace catalogs (`.claude-plugin/marketplace.json`, `.github/plugin/marketplace.json`), so a harness that added `repobuddy/repobuddy` as a marketplace receives no update after this release. `cyber-uni/marketplace` also lists `cyber-agentkit`, the plugin `repobuddy` depends on.
  
  To move, remove the old marketplace and add `cyber-uni/marketplace`:
  
  ```sh
  # Claude Code
  claude plugin uninstall repobuddy@repobuddy
  claude plugin marketplace remove repobuddy
  claude plugin marketplace add cyber-uni/marketplace
  claude plugin install repobuddy@cyber-uni
  
  # Codex
  codex plugin remove repobuddy@repobuddy
  codex plugin marketplace remove repobuddy
  codex plugin marketplace add cyber-uni/marketplace
  codex plugin add repobuddy@cyber-uni
  
  # GitHub Copilot CLI
  copilot plugin uninstall repobuddy@repobuddy
  copilot plugin marketplace remove repobuddy
  copilot plugin marketplace add cyber-uni/marketplace
  copilot plugin install repobuddy@cyber-uni
  ```
  
  On Cursor, a workspace admin removes the `repobuddy/repobuddy` team marketplace and imports `cyber-uni/marketplace` instead.
- 5b33113: Ship `website.init.interface`, `website.deploy.interface`, and `website.update.interface`: the sections any version of each `website` reference holds, and the ones it must hold. The skill's defaults declare `implements: website.<command>@1`. The skill's README and website page say how to check another plugin's version with `reference load <name> --default <repobuddy>/skills/website --trace`.

### Patch Changes

- b67a0c1: `checkpoint` hands back resume lines in the current harness's form, such as `/repobuddy:checkpoint resume <slug>` in Claude Code, where a bare `/checkpoint` runs the built-in `/rewind`.
- 1cbb415: `setup-github-repo`: the release example calls `repobuddy/.github/.github/workflows/pnpm-release-changeset-oidc.yml@v2`, the one shared home for every owner, instead of an `<org>/.github` placeholder. The skill says to pin the released tag `v2`, never `@main` or the retired `v1`, and to move callers off `cyberuni/.github` and `stable-packages/.github`. The approval-step link points at the `v2` tag.

## 4.6.0

### Minor Changes

- 2894d07: The `repobuddy` plugin declares `cyber-agentkit` as a plugin dependency, so Claude Code installs it with `repobuddy` from `cyber-uni/marketplace`, which lists both. On Cursor, Codex, and GitHub Copilot CLI, install `cyber-agentkit` by hand.
- 4136831: Add the `repo` skill. `repo enhance` offers the vetted sections a repository's `AGENTS.md` is missing, one at a time,
  and writes only what the owner approves. Its first section, Commit Discipline, has agents commit each finished unit of
  work without waiting to be asked, with the `commit` skill. It goes in the repository's `AGENTS.md`, or is handed over
  for the owner's global `~/.agents/AGENTS.md`. A section cyberplace's `init-commit-discipline` wrote is offered the new
  wording as a replacement.
- 2894d07: The `website` skill loads each command's instructions by name with the `reference` skill of `cyber-agentkit`: `website.init`, `website.deploy`, and a new `website.update` for changing an existing site. Each ships a default in the skill's `references/<name>.default.md`, so another plugin can ship its own version and a repository or user can override one section at a time without touching the skill. Without `cyber-agentkit`, the skill reads its bundled defaults.

## 4.5.2

### Patch Changes

- acdb10c: `commit`: after a run of ACED's spec judge, the skill:
  - writes and shows the message, and commits only when asked, when asked for a message for what is staged
  - checks a `-U0` patch with `--unidiff-zero`
  - restores the staged selection after a conflicting stash pop
  - does not count its own stash `reset` as a Validate failure
  - never amends
  - says why it skipped the staged-snapshot check
  - stages a run of adjacent lines with `update-index` instead of trying to split it with a patch
  - asks, or stops, about a line two units need instead of rewriting it to fit one
  - is not selected for pushing, opening a pull request, or amending, squashing, or undoing a commit
  
  A `commit.message` override of `Type` now sets the allowed types when there is no commitlint config.
- a072149: Rebuild the committed `init-buddy`, `review-permissions`, and `to-question` skill scripts with rolldown 1.2.15. Only the module comments change.
- cedd282: Reword every skill description to say what the skill does in its first words, dropping the "Use this skill when" lead-in. Trigger phrases are unchanged.

## 4.5.1

### Patch Changes

- 698b30c: Point the `agent-readiness` skill at `repobuddy/buddy-changesets`, the new name of `repobuddy/agent-changesets`.

## 4.5.0

### Minor Changes

- 5d7b6d2: Add the `commit` skill. It stages and commits one unit of work at a time, safely enough for an agent to run unattended: it checks the index and a definition of done before staging, stages files by name or hunks with `git apply --cached`, verifies the staged snapshot when unstaged changes could hide a failure, and recovers from a hook rejection without `--no-verify` or `--amend`. No command it runs opens an editor, a pager, or a prompt. The message rules (`commit.message`, Conventional Commits read from the repository's commitlint config) and the release-note rules (`commit.release-notes`, the changeset when the repository uses changesets) are references a repository overrides in `.agents/references/`.
- dd4b63e: The `issue` skill files an issue about a dependency using the intake document its plugin ships. A library's plugin publishes `project-tracker.intake.<key>` (sections `Applies to`, `Tracker`, `Before filing`, `Criteria`, `Template`, described by the new `project-tracker.intake.interface`); for a dependency, `/issue` loads the document that names the package and files with its tracker, destination, steps, criteria, and template sections. With no matching document it points at the dependency's own tracker instead of filing in the current repository.
  
  The work references move under the `project-tracker` context: `repobuddy.work-levels` is now `project-tracker.levels`, and `repobuddy.work-template.<category>` is now `project-tracker.template.<category>`. The old names still load, with a `reference-renamed` warning; run `reference migrate` to rename a repository's overrides.

### Patch Changes

- d3710d6: The `buddy` CLI and the `init-buddy` skill's `detect-env` script now bundle `buddy-agent-harness` 1.0 to list MCP servers. The MCP listing and the `agent-readiness` harness doctor check work as before.

## 4.4.0

### Minor Changes

- e24bf8a: `checkpoint` gains a read-only `list [repo]` subcommand that shows the checkpoints without opening one, and its help and routing now say that `create` is how to update a checkpoint.

## 4.3.2

### Patch Changes

- 79fb306: A bare `/checkpoint` in a new or just-cleared session now runs `resume`, since there is no work to `create` from. (Patch: it refines the skill's default routing without adding a subcommand.)

## 4.3.1

### Patch Changes

- 634c175: The `add-badges` skill no longer ships a maintainer TODO that names a `scripts/badge-facts.sh` the skill does not have.
- 634c175: The `checkpoint` skill's Claude Code reference drops a caveat that retold how `/cd` behaved before v2.1.246. The fallback section already covers older versions.
- 634c175: The epic, initiative, issue, project-tracker, and scaffold skills no longer list a Validate item that runs `node scripts/sync-skill-references.mjs --check`. That script exists only in the repobuddy repository, so an agent in your repository could not run it. The repository's own CI still runs the check.

## 4.3.0

### Minor Changes

- d1d706b: `setup-github-repo` follows the owner's repository baseline for merges. Step 2 keeps merge commits and turns squash and rebase merges off. The merge backstop goes in the default-branch ruleset, where Administrators can bypass it, instead of a separate no-bypass `merge-backstop` ruleset. The merge queue merges one pull request at a time with a merge commit (`MERGE`, `max_entries_to_merge: 1`, `min_entries_to_merge_wait_minutes: 5`). detect-state reports the new targets and offers to fold a separate backstop ruleset into the default-branch one, and the scaffolded Dependabot auto-merge workflow merges with `--merge`.
- b6c3b3d: `project-tracker.contract` is now `project-tracker.capabilities.interface`, a cyber-agentkit interface document, so `reference check project-tracker.capabilities.<tracker>` verifies a tracker's capabilities reference against it: its sections, their order, and the required `Tracker` and `Detect`. The GitHub and GitLab capabilities references declare `implements: project-tracker.capabilities@1` and keep `contract: 1` for older skills. The epic, initiative, issue, and project-tracker skills load the interface, read a tracker's version from `implements` or, when it has none, from `contract`, and leave the interface out of the trackers they list.
  
  `project-tracker.contract` still loads: the interface lists it in `aliases`, so `reference load project-tracker.contract` returns the interface with a `reference-renamed` warning. This needs cyber-agentkit 2.1.0 or later. The plugin alone serves the interface, since one beside a skill default warns `interface-not-composed`; each skill carries a plain copy it reads when the interface does not load.
- 74b2967: Move to cyber-agentkit 2.0: the epic, initiative, issue, project-tracker and scaffold skills run `reference load` and read the `status` and `code` it reports for a missing or ambiguous name, instead of exit 1.
- af51799: Upgrading from a repobuddy that used cyber-agentkit 1: run `npx cyber-agentkit@2.1.0 reference migrate` in your repository (or ask the `reference` skill of `cyber-agentkit` to migrate). It prints what it would change in your `.agents/references/` and `~/.agents/references/` files: a `merge: merge-sections` line is removed, since `patch` is now the default, and a `project-tracker.contract` file is renamed `project-tracker.capabilities.interface`. Run it again with `--write` to apply. Files in `~/.agents/references/` are in your home folder, outside git, so read the plan first.
  
  The epic, initiative, issue, project-tracker, scaffold, and agent-readiness skills now offer this when a load warns `reference-legacy-format` or `reference-renamed`: they show the plan and apply it only on your yes.

### Patch Changes

- e3d8b91: `setup-github-repo` says what to do when `release.yml` runs `changesets/action` in its own job instead of the shared release workflow: migrate to the shared workflow, or copy its approval step. Without one, the Version Packages PR's runs stay parked as `action_required`, its required checks never report, and it cannot merge without an admin override.
- 2e77661: `merge-dep-prs` no longer hardcodes `--squash`. It merges through the repository's merge queue when there is one. Under GitHub's merge queue it runs `gh pr merge` with no method flag. Under a Mergify queue (a config file with `queue_rules`, or an active `Mergify Merge Queue` check) it comments `@mergifyio queue` instead of merging. The default queue Mergify offers on a repo with no Mergify config file does not count, and if both queues are found it stops and reports. With no queue it picks a method the repository allows, preferring a merge commit. `--admin` is limited to a required check that can never report on the head commit, needs the user's approval, and uses the allowed method.
- b6c3b3d: Finish the move to cyber-agentkit 2.0 references.
  
  - Overrides patch: `project-tracker.contract`, `scaffold.contract`, and agent-readiness describe `merge: patch` (the default) and frontmatter `extends` instead of the retired `merge-sections` and qualified-name override. agent-readiness prints a `merge: patch` override, and passes each load warning on as `<code>: <message>`, so an old `merge-sections` override reports `reference-legacy-format` (cyber-agentkit 2.1); it is still read as a patch.
  - The epic, initiative, issue, project-tracker, and scaffold skills read `contract` with `reference load --format json --metadata`; without `--metadata`, 2.0 prints a found name's content alone.
  - Each skill's copy of a shipped reference is now its default, `references/<name>.default.md`, which 2.0 reads when the plugin is not installed. The old `references/<name>.md` copies were not read. The plugin's own files declare `extends: [default]`, so a load with both gives no warning.
- 46bb6d1: `setup-github-repo` and `setup-npm-trusted-publishing` find their bundled scripts in the skill's own directory. They called `npx skills path`, a command the Skills CLI does not have, so the lookup always fell back to a guessed install path and then to `npx repobuddy`.
- f515cbb: `setup-github-repo` reports a Triage (`RepositoryRole` 2) bypass actor on any active branch ruleset as drift and offers to remove it. Triage cannot push, so the bypass grants nothing; detect-state used to miss it.

## 4.2.0

### Minor Changes

- bfc5aa0: `checkpoint`: `resume` writes a `resumed:` marker (time, harness, session id, process id and start time) into the checkpoint it opens. The list warns about a marked checkpoint, saying whether its process is alive, dead or unknown, and asks before opening one that is alive or can't be checked; it never hides one. `create` removes the marker, and warns first when another session resumed the file in the meantime.

## 4.1.0

### Minor Changes

- 90882dd: `checkpoint`: a bare `/checkpoint` now runs `create` when the repo has no checkpoint yet, since there is nothing to resume. With checkpoints present, or outside a git repo, it still shows the help.
- 0aae91d: `epic`: in Create mode, when the user owns every tracker the plan writes to, the skill shows the plan and files the epic and its children without waiting for a yes. It still asks when a tracker is not owned or its ownership is unknown, about a duplicate hit, about an epic that looks too big or too small, and before creating a missing level label. Promote, Demote, and moves between trackers always confirm, because they change or close items that already exist.
- 86436b5: `init-buddy` sets up Claude Code auto mode. It drafts `autoMode.environment` from `gh` (the namespaces you own or administer, and each one's visibility) and your answers, keeps the namespace list in one entry the others refer to, flags template text left in an entry, and offers `autoMode.allow` rules for queued merges and `--force-with-lease` pushes beside the merge rule. Each line says whether it is written explicitly or left to Claude Code's defaults, and outward-facing commands stay out of the allow list, because an allow entry skips the classifier. Run it again after joining an organization or changing a repo's visibility to refresh those entries.
- 86436b5: `init-buddy` runs two scripts for its permission steps, so they come out the same every run. `scripts/permission-candidates.mjs` lists the allow and deny candidates for the detected hosts, the package managers on PATH, the repo's scripts, and whether it uses Changesets, leaving out entries the user already has. `scripts/auto-mode.mjs` covers the auto-mode step: `check` reads the current settings and flags template text, `discover` asks `gh` for the user's namespaces, their visibility, and the repo's branch rules, `render` words the environment entries and `autoMode.allow` rules, and `apply` appends them to `~/.claude/settings.json` with their deny entries, only on `--write`. Both scripts are committed with the skill, so a git install has them.
- 0aae91d: `issue`: on a tracker the user owns (the capabilities reference's `Ownership` answers owned), the skill shows the summary and files the issue without waiting for a yes. It still asks when the user does not own the tracker, when ownership is unknown, about a duplicate hit, and about an item that looks too big or too small.
- 86436b5: `review-permissions` places rules by permission mode. With `defaultMode: "auto"`, or `--mode auto` on the scanner, it flags allow rules for outward-facing commands (push, merge, `gh api`, `gh workflow run`, release, publish), including a wildcard such as `gh pr *` that admits one, which skip the auto-mode classifier; broad rules auto mode drops; an `autoMode` block in a project settings file, where the classifier ignores it; `soft_deny` or `hard_deny` lists without `"$defaults"`; and template text left in an `autoMode` entry. The scanner also ranks a `git stash *` allow rule as medium, because it admits `drop` and `clear` on a stash stack every worktree shares.
- 0aae91d: `project-tracker.contract`: a capabilities reference may add an optional `Ownership` section that says whether the logged-in user owns the tracker's scope. The GitHub reference reads `viewerPermission` (`ADMIN` is owned); the GitLab reference reads the user's access level (Maintainer or Owner is owned). The contract stays at version 1.

### Patch Changes

- 3521468: Bundle `args-minus` into the CLI instead of installing it as a dependency. The CLI now inlines clibuilder 12.1, whose argument descriptors work across separate copies, so plugins no longer need to share its `args-minus` instance.
- 7e9ba53: `checkpoint`: drop the `status` field. A checkpoint that exists is live work and is deleted when done, so `resume` now lists every checkpoint instead of only the `paused` ones, and no longer rewrites the file on resume. A checkpoint whose resumed session died is no longer hidden from the list.
- c711863: `checkpoint create` now matches each topic to its existing checkpoint, first the one the session resumed, then one with the same goal, and merges into it instead of overwriting its settled decisions and dead ends. A finished or abandoned topic's old checkpoint is deleted. `checkpoint resume` asks whether to delete a checkpoint whose goal the new commits already met. Age alone never deletes a checkpoint.
- 86436b5: `init-buddy`: a merge command in `permissions.allow` skips the auto-mode classifier, so the auto-mode merge rule now says to keep it out of the allow list.
- 86436b5: `init-buddy`: the allow list splits the stash grant into `push`, `list`, `show`, and `apply`, and offers `rebase.autoStash`, because `git stash *` also admits `drop` and `clear` on a stack every worktree shares. The deny list adds the `changeset publish` forms run through a package manager, which `Bash(changeset publish*)` alone misses.

## 4.0.1

### Patch Changes

- 96933b4: Include `CHANGELOG.md` in the published package.

## 4.0.0

### Major Changes

- b3f2b3e: Rename the `session` skill to `checkpoint`, and its `pause` subcommand to `create`. Invoke `/checkpoint create`, `/checkpoint resume`, and `/checkpoint help` instead of `/session pause`, `/session resume`, and `/session help` (`$checkpoint` in Codex), and install it with `npx skills add repobuddy/repobuddy --skill checkpoint`. The old names are removed with no alias; natural phrasing such as "let's stop here" or "pick up X" still routes. Checkpoints stay in `.agents/repobuddy/checkpoints/` with the same format, so ones written by `session pause` resume unchanged.

### Minor Changes

- bac3b5e: New skill `epic` plans an epic and files it with its child issues: it settles the outcome and done-when first, makes each unknown a spike child, orders the children by your priority, searches for duplicates, and files after one confirmation. It also promotes an issue to an epic (in place where the tracker allows, with the issue's acceptance criteria moved into a first child) and demotes an initiative to an epic (warning that the metric is dropped and asking about each child epic). When the routing from `project-tracker` puts epics on another tracker, the change becomes a move: the epic is created there, the two are linked, and the source is closed as moved or kept as a mirror. How a level changes comes from each tracker's `Retype` section; the skill always confirms before writing, lists every child it touches, never closes a child as a duplicate, and never moves a private tracker's details into a public one.
- a9963b0: Ship `project-tracker.capabilities.gitlab`, GitLab's capabilities reference, and bundle it with the `issue` skill in place of the inline GitLab fallback. It works through `glab api`: issues on every tier, group epics as work items on Premium and Ultimate (18.1 or later), an issue labelled `epic` with tasks on Free, and initiatives as labelled epics on Ultimate. Its calls follow GitLab's documentation and have not yet run against a GitLab instance; each is marked untested.
  
  The `epic` skill bundles it too. Its `Retype` covers the body rewrites, detaching a child, and checking for and creating a missing level label after the user says yes, and its `Link` attaches an issue from outside the epic's group by its URL.
- 1edebd4: `min-release-age` Setup CI for GitLab asks for the runner image and the script path instead of hardcoding `node:22` and `ci/min-release-age.mjs`. `status --json` now reads `ci.script` (and, for GitLab, `ci.image`) back from an installed job, so a moved script or a mirrored image is reported correctly and kept on a re-run.
- 4626f2c: New skill `initiative` sets up an initiative: it settles the goal and one metric (measure, baseline, target, source) before naming any epic, writes an unknown baseline as `unmeasured` and plans measuring it as the first epic, and files the epics as shells (title, owner, one-line outcome, no child issues) for `epic` to break down later. Without a measure and a target it suggests an epic instead. It also promotes an epic to an initiative by creating the initiative as a new parent, with the epic unchanged as its first shell. Trackers resolve through the `project-tracker` routing; the skill confirms before writing, never closes or breaks down an epic, and never puts a private tracker's details into a public one.
- 7ab1025: The `project-tracker` skill now proposes the routing from what it can read: the remote host, which installed trackers are linked to the repo, what each tracker holds, and any line in `AGENTS.md` that says where work goes. Set-up shows each route with its signal and asks one confirmation, and asks a question only where the signals conflict or say nothing. Check also reports a stale route, such as a route to Asana after the project link is removed. When `issue` files without a routing, its closing line offers the draft ("Save GitHub as the tracker for all work in this repo? (y)") once per session instead of naming the skill. Nothing is written without a yes, and the draft picks only among installed trackers.
- d59217a: New skill `scaffold` creates a repository or package from a scaffold recipe. A plugin ships a recipe as `scaffold.recipe.<name>`, following the new `scaffold.contract` reference that repobuddy owns (sections `Recipe`, `Inputs`, `Files`, `Config`, `Verify`, and `Post`). The skill lists the installed recipes, checks each one's contract version, asks the recipe's inputs, shows the plan, and writes nothing until you confirm. It runs the host's setup skill first, then applies the recipe, runs its checks, and offers each step after the first push one at a time.

### Patch Changes

- ce1ce5d: Skills now load references through the `cyber-agentkit` plugin, and `agent-readiness` resolves its weights with the `cyber-agentkit` package, which replaces `@cyberuni/agent-harness`. Install the `cyber-agentkit` plugin where you had `cyber-agent-harness`.
- 649432c: `setup-github-repo` now finds the default branch ruleset. `detect-state` read `conditions` from the ruleset list, which GitHub does not return, so it always reported none and offered to create a duplicate.
- 4626f2c: `epic` breaks down a shell epic (one with an outcome and no children, as `initiative` files them): when the duplicate search finds it and you say it is the epic, Create uses it as the epic and files only its children, instead of stopping.
- 4626f2c: `project-tracker.capabilities.github` and `project-tracker.capabilities.gitlab` now make epic → initiative a new parent instead of a label change: the initiative is created (labelled `initiative`) and the epic is attached as its first child, keeping its label, body, number, and children. An initiative's body is a goal and a metric, not an epic's outcome, and the epic's issues were never the initiative's epics.
- bac3b5e: `project-tracker.capabilities.github` now says, in `Retype`, how to rewrite an issue's body when it becomes an epic, how to detach a child and drop the `Metric` section when an initiative becomes an epic, and how to check for and create the level label; `Kinds` allows creating that one label after the user says yes. `Link` says a child in another repository attaches by its URL and to read the parent's count before attaching.
- fe1c09d: Fix `project-tracker.capabilities.gitlab`: `glab api` has no `--jq` flag, so every call now pipes its output to `jq`, which the reference lists as a prerequisite. The project issue search drops `in=title,description`, which the project issues endpoint does not document; `search` already matches the title and description.
  
  Its `Kinds` section also reads a task's label ids from the project, with ancestor groups included, as well as an epic's from the group. A task takes project labels, and a project in a user namespace has no group to query.
  
  Closing an epic on Premium and Ultimate now reads the comment from a file, as the other writes do, so a quote in the reason no longer breaks the GraphQL call.
- 0b71ba9: `scaffold.contract` gives a recipe an optional `Order` bullet in its `Recipe` section to run its steps in another order, and the `scaffold` skill follows it. The `Unsupported` rule on `Hosts` now reads plainly: a host not listed in `Hosts` stops the skill.
- cf7e741: `setup-github-repo`: use the current `gh repo edit` merge flags (`--enable-squash-merge`, `--enable-rebase-merge`), verify the settings through the REST API, drop the `"integration_id": null` that made the ruleset API reject required checks, and have the release job grant `actions: write` so the secretless release workflow can approve the Version Packages PR's parked runs under a no-bypass merge backstop.

## 3.0.0

### Major Changes

- bdb4d40: **Breaking:** the `file-issue` skill is now `issue`. Invoke `/issue` (or `npx skills add repobuddy/repobuddy --skill issue`) where you used `file-issue`; `npx skills remove file-issue` drops the old one.
  
  - It files a bug, a feature, or a task. On GitHub the category is the issue type (`Bug`, `Feature`, `Task`); a repository without issue types gets the `bug` or `enhancement` label.
  - GitHub's commands now live in a shipped `project-tracker.capabilities.github` reference. Filing on GitHub needs `gh` 2.98.0 or later.
  - Bitbucket is no longer a target; its native issue tracker is gone.
  - It suggests a different level when an item looks too big or too small, and never files a security vulnerability publicly.

### Minor Changes

- 1f85752: Moves to clibuilder 12. The `buddy` CLI keeps its commands, arguments, and flags, and still loads plugins from the repobuddy config (now through `@clibuilder/plugins`, so `buddy ts build` and `buddy ts copy-cjs-package-json` still work). What changes is how it prints and fails:
  
  - `buddy test-scripts` and `buddy check-deps` print their answer on stdout in clibuilder's default `toon` format, and no longer log it as lines. Pass `--format text` for the lines they printed before; `--format json` for JSON.
  - Progress and warnings go to stderr: `buddy ts build` and `buddy ts copy-cjs-package-json` write their progress lines there instead of stdout.
  - A usage error (an unknown flag, a bad `--runner` value, a missing argument) is now a coded report on stdout with exit code 2. It used to be prose with the full help on stderr.
  - `--format <toon|json|text>` is accepted by every command, and `--help` answers on stdout in that format (`--format text` for the old help).
  - `--show-config` answers on stdout in `toon` by default; pass `--format text` for the old lines.
  - `repobuddy` now depends on `args-minus`, so a plugin's commands and the CLI share one copy of it.
  - `@repobuddy/typescript` depends on `clibuilder` `^12.0.0` (was `^11.3.3`). A plugin command written for the 11 `activate(cli)` hook still loads.
- 697f4e3: New skill `project-tracker` sets up, shows, changes, and checks the project's `project-tracker.routing`: which tracker holds each level and category, with each choice pinned as `<plugin>/project-tracker.capabilities.<tracker>` and a per-pair policy for what a move does to its source (close it as moved, or keep it open as a mirror). It lists the installed capabilities by their shared prefix, so a new tracker needs no change here, and refuses a move from a private tracker to a public one. Check reports a route whose tracker is missing, held by two plugins, on an unknown contract version, or that no route covers. `issue` now files to the routed tracker when a routing exists, stops with the problem named when a pin or route does not resolve, and behaves as before otherwise, ending its report with a suggestion to run `project-tracker`. `project-tracker.contract` gains a `Routing` section that defines the routing's tables; the contract version stays 1.
- f4dc546: The `issue` skill now loads its body templates and level checks by name through agent-harness, so a project can override one section with `merge-sections`. A template section is a `##`; in `repobuddy.work-levels` an override restates a whole level, because the resolver replaces a whole `##` section. The package ships new references: `repobuddy.work-levels`, `repobuddy.work-template.bug`, `.feature`, `.task`, `.epic`, and `.initiative`, and `project-tracker.contract`, which says what a `project-tracker.capabilities.<tracker>` reference must contain. `project-tracker.capabilities.github` now declares `contract: 1`, and the skill stops on a capabilities reference whose contract version it does not know.

### Patch Changes

- ec765fc: The `issue` skill now says what to do after a failed create: when the failed command left an issue behind, give that issue's URL and do not retry; when it left none, say nothing was filed before any retry. Its fallback to the bundled GitHub reference now reads as applying after the fuzzier search matches are dropped.
- 87983f6: The `to-question` and `review-permissions` skill scripts are now compiled from `src` by `plugin build` into one self-contained `.mjs` each, so a skill linked or copied on its own still runs. Every `npx` reference in the skills is pinned to an exact version, and skill links no longer leave the skill folder.

## 2.2.0

### Minor Changes

- 7b3fcc2: Rename the `create-issue` skill to `file-issue`.
  If you invoke `/create-issue` or install it with `--skill create-issue`, use `file-issue` instead.

### Patch Changes

- 86499c7: Fix skill errors found by a prompt audit: `setup-github-repo` no longer adds the Triage role (id 2) as a ruleset bypass actor and drops Node 20 from the CI matrix, `llms-txt` points at `buddy-agent-harness:init-buddy-agent-harness`, `setup-npm-trusted-publishing` names the right step, pinned `repobuddy` ranges are `^2.1.0`, and dated or migration-relative wording is removed.

## 2.1.0

### Minor Changes

- 85edd47: `agent-readiness bench` hands over to ACED's measured layer. The skill now runs its benchmark through ACED's `bench` skill, or its engine `npx -y -p cyber-aced@^0.4.0 aced-bench`, with the suite `repobuddy.readiness` at `.agents/aced/bench/repobuddy.readiness/`. Level 5 reads that suite's committed `baseline.json`.
  
  `agent-readiness.mjs bench` now prints where the benchmark moved and exits 1. The script no longer plans, runs, or compares a bench itself. If your repo has `.agents/readiness/bench/`, move it with `git mv .agents/readiness/bench .agents/aced/bench/repobuddy.readiness`, point the check paths in `tasks.json` at the new folder, and record a new baseline with ACED. Until you do, level 5 fails. The new `bench convert` subcommand turns an old results file into a version-3 record that `aced-bench compare` can read.
- d806ce7: New `agent-readiness suggest` command. It reads ACED bench comparisons of the suite `repobuddy.readiness` that are tagged with an area (`aced-bench compare … --tag area=<id>`) and suggests a weight for the `## Weights` section of `.agents/references/repobuddy.readiness.md`. It moves a weight one step of 5, clamped to 0–40, only when two or more comparisons show the same pass-rate or token/turn effect and none shows the opposite. Otherwise it says "keep the weight". Cost in dollars never decides. It prints the override line and its evidence, and never writes the file.
- 53e722e: `agent-readiness` now reads its area weights from the reference `repobuddy.readiness`, resolved by `@cyberuni/agent-harness`. The skill ships the default copy in `references/repobuddy.readiness.md`, with the weights in a `## Weights` section. A repo overrides the weights in `.agents/references/repobuddy.readiness.md`:
  
  ```markdown
  ---
  merge: merge-sections
  ---
  
  ## Weights
  
  - verification: 40
  ```
  
  `.agents/readiness/weights.json` is deprecated. For this release it is still read when no project override exists, and the script prints the exact override file to create in its place. A later release stops reading it.

## 2.0.0

### Major Changes

- c70d6d7: Replace the `pause-session` and `resume-session` skills with one `session` skill: `session pause`, `session resume`, and `session help`. The old names are removed with no aliases; invoke `/session pause` and `/session resume` instead (natural phrasing such as "let's stop here" or "pick up X" still routes). `session pause` now writes a topic that belongs to another repo into that repo's `.agents/repobuddy/checkpoints/`, with its branch, commit, and paths taken from that repo and a new `repo:` field, and gives the line to type to resume it from a session there. `--commit` commits only the checkpoints in the current repo. `session resume` warns when a checkpoint's `repo:` names another repo before checking its branch and commit.

### Minor Changes

- e66edf9: `agent-readiness`: `instructions-scope` scores a monorepo per package. The root passes on a statement in its instructions file of what belongs in the repo, with no root `GOALS.md` expected. Each workspace package that is not `private` passes on a `GOALS.md` (or another scope file) inside it that its own `AGENTS.md`/`CLAUDE.md` or the root instructions file names, or on a scope line in its own `AGENTS.md`. Private packages (apps, docs sites, fixtures) are skipped. The check fails when the root or any counted package fails and lists each; it stays level 3 and not a gate. `improve` drafts the root lines and one `GOALS.md` per failing package. Single-package repos are scored as before.
- 251b20e: `agent-readiness` adds `instructions-scope`, a level-3 check (not a gate) for whether the always-loaded instructions file says what the project is for and what it deliberately is not. The script finds a scope, purpose, or non-goals statement in the instructions file or in a local file it names, and fails when a well-known scope file (`GOALS.md`, `SCOPE.md`, `VISION.md`, …) exists but nothing points to it. The agent judges whether the boundary is specific enough to reject a real change. `improve` drafts 2-4 lines for `AGENTS.md` and a `GOALS.md` (goals, non-goals, rejected directions), and the owner decides every boundary.
- 01e7c70: `init-buddy` now points to `setup-github-repo`'s merge backstop when it lists the next setup skills on a GitHub repo.
- 01e7c70: `setup-github-repo` now reports whether the default branch has a merge backstop (a GitHub merge queue, a rule requiring the branch to be up to date, or a third-party queue such as Mergify) and, when it has none, offers a `merge-backstop` ruleset with no bypass actors, so every merge, including one an agent runs, is tested against the latest default branch. `detect-state` records the backstop and the workflows that trigger on `merge_group`, and the scaffolded `pull-request.yml` now triggers on `merge_group`.

### Patch Changes

- dda1c8f: `agent-readiness`: the `GOALS.md` that `improve` drafts for `instructions-scope` is bare section headings: no preamble ("What this project is for… Not a roadmap."), no guidance comments, and no duplicate title. The judgment bar now counts a boundary only when it would make an agent turn down a plausible request, such as "Biome 1.x" for a package of Biome configs. The draft keeps only goals that help decide whether a change belongs, and leaves out empty sections.
- 200c075: `agent-readiness` records which `bench` runs each default area weight rests on, in `references/weights.md`. The first pilot benched comment density and found no change in pass rate and at most a few percent in cost, so `noise` keeps its starting weight of 15; every other weight is still an unmeasured estimate. The report footer now says bench results have not yet revised any weight.
- 1620562: The `buddy` readme lists the commands that exist (adding `plugins list` and `plugins search`, dropping the never-implemented `buddy init` and `buddy add`), says global options go after the command name, shows a real `check-deps` run, and fixes the broken `@repobuddy/typescript` plugin link.
- 58fb6d9: Ship the bundled skill scripts without a raw U+FEFF character. The minifier wrote the `yaml` package's `BOM` constant into `init-buddy`'s `detect-env.mjs` as the literal character, which skill auditors flag as hidden content; the build now writes it as the `\uFEFF` escape.
- 2c038c1: `init-buddy`'s force-push deny entries no longer block `git push --force-with-lease` or `--force-if-includes`. They are word-bounded now (`Bash(git push --force *)`, `Bash(git push * --force)`, and the `-f` forms), so the agent can still update a rebased PR branch, matching `review-permissions`.
- ce15110: `review-permissions` no longer recommends a deny rule that blocks `git push --force-with-lease`. It now suggests `Bash(git push --force *)` and `Bash(git push -f *)`, flags an existing `Bash(git push --force*)` rule for that swap, and scores `--force-with-lease` and `--force-if-includes` below a plain force-push.
- 2c038c1: `review-permissions` now covers a force flag after the arguments (`git push origin main --force`) with word-bounded rules: `Bash(git push * --force)`, `Bash(git push * --force *)`, and the same two for `-f`. These leave `--force-with-lease` allowed. It no longer suggests `Bash(git push * --force*)`, and flags an existing one the same way it flags `Bash(git push --force*)`.

## 1.14.0

### Minor Changes

- 8977ce7: `init-buddy`'s `gh-api-guard` hook now also guards `glab api`. It reads `glab`'s own flags (`--form` counts as a field that switches the request to POST, and any `@file` field is asked about) and allows only GET requests and GraphQL queries with no mutation, asking for everything else. The skill registers it for GitLab with a second `if: "Bash(glab api *)"` hook entry.
- dd442f0: `init-buddy`'s advanced tier now offers a rule for merging in Claude Code auto mode. Auto mode's classifier blocks `gh pr merge` on a PR with no approving review even when `permissions.allow` lists the command. The new rule goes in `autoMode.allow` in `~/.claude/settings.json` (the classifier ignores project settings). It covers only the owners the user names and only PRs the agent has confirmed have no conflicts, green checks and no requested changes, never `--admin`. The `--admin` deny entries are written with it.
- 49e3219: `init-buddy`'s advanced tier and deny list now cover every git host it detects, not only GitHub. The queued-merge entry has a GitLab form (`glab mr merge --auto-merge`, offered when the project requires a successful pipeline) and an Azure DevOps form (`az repos pr update --auto-complete true`, offered when the branch has a blocking build validation policy), each written with that host's deny entries. Gitea, Forgejo, and Bitbucket Cloud are told plainly that they get no queued-merge entry, because their CLIs cannot queue one. The auto-mode merge rule now names each detected host's merge commands, its owners (GitHub users and organizations, GitLab groups, Azure DevOps organizations or projects, Gitea and Forgejo organizations and users) and the bypass forms it excludes. `glab api` reads can be allowed for one session through a `read_api` token. The deny list adds `--bypass-policy`, a Gitea `force_merge`, repo delete and API DELETE for every host CLI, and each CLI's login file.
- dd442f0: `init-buddy` now places each allow and deny entry by what its safety depends on. Entries that are safe in any repo go to user scope: read commands, the deny list, and the auto-mode merge rule. The repo's package scripts go to project shared. `gh pr merge --auto` goes to project local, because its guard is that repo's branch rules. A repo-guarded entry or a script entry is never written at user scope.
- dd442f0: `init-buddy` now records each run in a local, git-excluded `.agents/repobuddy/init-buddy.json`. It also hands the user a reminder line for `~/.agents/AGENTS.md`, limited to the owners they name; the skill never writes it. In a repo with no marker, the agent then mentions `init-buddy` once per session. A repo where the user declined stays quiet.
- 9169e34: `pause-session` checkpoints now keep what a cold session needs to stay on course: every user request, including ones not started; the user's latest instruction quoted word for word, with their corrections recorded as settled decisions; dead ends not to retry; the harness's pending todo items as remaining steps; and what a half-finished edit does and lacks. With `--commit`, a grep checks for leaked paths, usernames and hostnames before committing. `resume-session` reads the dead ends before acting and works through the remaining steps.

### Patch Changes

- 790512e: `setup-github-repo` now names the CodeQL workflow the scaffold actually writes, `codeql.yml`, instead of `codeql-analysis.yml`.
- f2e83c1: Add a `README.md` to the `create-issue`, `llms-txt`, `setup-github-repo`, and `setup-npm-trusted-publishing` skills, explaining what each does, how to invoke it, and what it produces.

## 1.13.0

### Minor Changes

- 9a98c07: `agent-readiness bench compare <before> <after>` compares two stored bench results without running an agent. Per task and pooled (geometric mean of the task ratios), it shows the mean and median change, each side's min-max, and an exact permutation-test p-value, flags run counts too small to reach significance, and counts its tests for the multiple-comparisons caveat. A bench run compares against its baseline the same way, reading the baseline's runs from its results file.
- 31cdb5f: `agent-readiness bench --ref <commit>` benches a past commit on today's task set: each run checks that commit out and overlays HEAD's `.agents/readiness/bench/` on it, so two commits compare on the same tasks without cherry-picking. Results files and `baseline.json` now carry `schemaVersion: 2` and record both the commit benched (`commit`) and the task set's (`taskSetCommit`); `references/bench-results.md` documents the format.
- 31cdb5f: `agent-readiness bench` keeps each run's transcript, gzipped, at `results/<timestamp>/<task>-<run>.jsonl.gz` beside its results file (git-ignored), and records its path as `results[].transcript`, so a cost change can be traced to what the agent read and ran.
- 8b1c053: `init-buddy` adds an opt-in advanced tier to its allow list, for Claude Code. It is offered only when the user asks, and each entry is written only together with its guard. `Bash(gh pr merge --auto *)` is offered only when the default branch requires a status check, because with none `--auto` merges at once. It is written together with the `gh pr merge --admin` deny entries. `gh api` reads are allowed in one of two ways: a read-only token for one session, or the new `gh-api-guard` PreToolUse hook that ships with the skill (`scripts/gh-api-guard.mjs`). The hook allows GET requests and GraphQL queries with no `mutation`. It asks for everything else, including fields that switch to POST, `--input`, `@file` fields, pipes, and variables.
- 6b3dcc4: `init-buddy` now offers a starting allow list once the git host CLI is ready. It proposes entries for Claude Code, Cursor CLI, or Codex CLI in three tiers: safe read-only commands (git inspection, the host CLI's read commands, the repo's test and lint scripts), local writes that git can undo (`git add`, `git commit`, format scripts), and remote or destructive commands it never proposes (`git push`, `gh pr merge`, `gh api`, `npx`). The user picks the entries and the scope (user, project shared, or project local). The skill shows the diff and writes only the approved entries. It never removes an existing entry or deny rule. Auditing an existing allow list stays with `review-permissions`.
- 8b1c053: `init-buddy` now proposes a deny list beside the allow list. It covers force push in every common form, `gh pr merge --admin`, `gh repo delete`, `gh api` DELETE requests, `rm -rf` and its variants, package publish, and reading secrets (`.env*`, `~/.ssh`, `~/.aws`, `~/.npmrc`, `gh`'s `hosts.yml`). The user picks groups or single entries, and the skill only appends: it never removes or loosens an existing deny entry. The skill says what deny rules cannot do: they match text, so a reworded command gets past them; `Read(...)` denies do not stop a script from reading the file; deny beats allow; and in `dontAsk` mode and headless runs, anything that would prompt is denied.
- 6e83800: `init-buddy` now ends by listing the other installed skills that set up a repo, so the user knows what to run next. It finds them by name: `init` / `init-*` skills wire a tool into the repo, and `setup-*` skills configure a hosted service. A skill whose name cannot follow that convention can add `metadata: setup: true` to its frontmatter; `website` now does. It lists one line per skill, leaves out itself and anything already set up, and never runs them.
- 24869c2: Add the `pause-session` and `resume-session` skills. `pause-session` sorts a session's work into topics, skips the ones that are done, and writes each live topic to `.agents/repobuddy/checkpoints/<slug>.md`: the next action first, then settled decisions, open questions, working method, touched files and state that isn't in git. When more than one topic has work left, it asks whether to write one checkpoint per topic or keep them in one, and recommends; a split topic that waits on another names it in `depends-on`. On first use in a repo it lists that folder in `.git/info/exclude`, never in the tracked `.gitignore`; `--commit` stages only the checkpoints with `git add -f`. `resume-session` finds that checkpoint, asking whenever more than one is paused, checks it against the repo, flags one that waits on an unfinished topic, and continues from the next step without reopening settled decisions. Given another repo's path, it lists that repo's paused checkpoints and hands back what to type to resume there: the in-session `/cd` lines where the harness can move the session (Claude Code v2.1.246+, Codex 0.150.0+, Copilot CLI), with a fresh-session command as the fallback and the only option on Gemini CLI and Cursor. Each harness's hand-off lives in `resume-session/references/<harness>.md`, with its sources. The names avoid every harness built-in, including `/resume`. SDD missions hand off to cyber-sdd's `pause-mission` and `resume-mission`.

### Patch Changes

- 31cdb5f: `agent-readiness bench --baseline` writes `baseline.json` with the repository's own indent, taken from an existing baseline or the `tasks.json` beside it, so committing it no longer fails a tab-indenting formatter such as Biome.
- f56a492: The `agent-readiness` bench plan now prints an estimated spend from the stored results on the same model and runner (or the baseline), counting a task with none at its per-run cap. The skill's cost guidance is corrected to the measured ~$0.07 per `claude -p` run: a 4-task, 3-run bench costs about $1, not $2-5.
- 60413f0: `agent-readiness score` now runs buddy-agent-harness `doctor` when the repo is buddy-agent-harness itself, at its root or as a workspace package, instead of reporting `harness-doctor` as `n/a`. The repo's own package runs from `src/cli.ts`, so it needs no build or published install.

## 1.12.0

### Minor Changes

- 75db5c4: `agent-readiness bench --runner interactive` runs each task as an interactive Claude Code session in a terminal multiplexer pane (tmux, herdr, or another one cyber-mux drives) instead of `claude -p`. Each session gets a fresh `CLAUDE_CONFIG_DIR`, so only the repository's own settings, instructions, skills, and `.mcp.json` load. It authenticates with `CLAUDE_CODE_OAUTH_TOKEN` or `ANTHROPIC_API_KEY`. Tokens, turns, and tool calls come from the session transcript, and the cost from Claude Code's status line. The runner enforces `timeoutMinutes` and the per-run spend cap, and closes the pane and checkout after each run. Results record their runner, and a run is never compared against a baseline another runner took; a baseline with no runner counts as `print` (`claude -p`, still the default).
- cfda58b: Add `agent-readiness bench`: run a repository's fixed agent task set in clean checkouts with Claude Code and record tokens, turns, tool calls, wall time, pass rate, and cost per successful task, compared against a stored baseline. `bench --init` writes a task-set template, and without `--yes` it only prints the plan and its spend ceiling. `score` now awards Level 5 ("the cost is measured") when a `bench` baseline at most 90 days old exists.
- 1e7d0fa: `agent-readiness score --check [--min-level <n>]` holds a repository (levels 1-5) or, with `--package`, a package (levels 1-4) at a level in CI. It exits 1 below the level (default 3). Judgment checks count as unknown: the level comes from the gates the script decides, and the output marks it provisional while judgment gates are unsettled. A repository can override the area weights in `.agents/readiness/weights.json`, beside the `bench` task set. Weights only order fixes and area scores, so an override never changes the level.
- 0282595: `agent-readiness score` adds an `env-documented` check to the environment area. It collects the `process.env.X` and `import.meta.env.X` names read in non-test JS and TS source and fails with each name that no instructions file, README, CONTRIBUTING, or `.env.example` mentions. Names the OS, shell, package manager, CI runner, or bundler sets (`NODE_ENV`, `CI`, `HOME`, `npm_*`, `GITHUB_*`) are skipped. The check is not a gate, so it ranks in the fix list without changing the level.
- acdc4bc: `agent-readiness score` adds a `fixtures-excluded` check to the noise area. It lists tracked fixture and vendored folders (`fixtures/`, `__fixtures__/`, `testcases/`, `__snapshots__/`, `vendor/`, `third_party/`, and similar) whose files no `.gitignore`, `.ignore`, or `.rgignore` excludes from search, with the count of files search still reads. The agent judges which ones search should skip. The check is not a gate, so it ranks in the fix list without changing the level.
- 98f45c8: `agent-readiness score` reads buddy-agent-harness `doctor` in the instructions area. When the scored repository has `buddy-agent-harness` installed, the script runs its read-only `doctor --format json` and reports each problem it names as a failing `harness-<problem>` check, listing the affected paths and handing the fix to buddy-agent-harness. With no findings, `harness-doctor` passes. Without the package installed, `harness-doctor` is `n/a` and names it. These checks count toward the instructions area score but never gate the level.
- c83dad1: Add `improve [area]` to the `agent-readiness` skill. It fixes the findings `score` reports one area per commit, applies each fix only after you approve it, hands fixes other skills own (`buddy-agent-harness`, `llms-txt`, `review-permissions`, `setup-github-repo`, `min-release-age`, `setup-npm-trusted-publishing`) to those skills, and re-runs `score` after each area to report how the level moved.
- 5c9e080: `agent-readiness` `score` lists the prompt-injection surface as report-only facts: session-start and per-prompt hooks from Claude Code, Gemini CLI, Cursor, and Copilot settings with the command each runs, and the MCP servers declared in `.mcp.json`, `.cursor/mcp.json`, and `.vscode/mcp.json`. The agent judges which of them fetch untrusted content; none of them change the score.
- 6769f6d: Add `agent-readiness score --package <path>`: scores how cheaply a consumer's agent can use a published package, through what ships rather than the source. Same gated report (levels 1-4, per-area scores, top three fixes) with package criteria: type declarations, a clean `exports` map, no `any` in the public API, a doc comment on each export, README examples, actionable errors, a parseable changelog with breaking changes labelled, and an `llms.txt` with a drift check (fixes hand off to `llms-txt`). Public surface size and a shipped agent skill are reported, not scored.
- 9d25d81: `agent-readiness score --run-knip` runs the repository's knip command and settles the `dead-code` check itself: pass when knip reports nothing, fail with knip's report headings (`Unused exports (4)`) when it does. Without the flag, `score` still only names the command for the agent to run. The flag is opt-in because it runs the repo's own tooling and needs dependencies installed, so it fits CI, where no agent is there to run knip.
- d80bd36: `agent-readiness score` measures the source itself. It reports the share of comment lines in non-test source and lists the most-commented files to sample, so the comment judgment starts from a number instead of a guess. It fails on JSDoc blocks that document nothing, lists top-level JS/TS names that a grep finds in ten or more files, and names the knip command to run when the repo has knip configured.
- f05131a: `agent-readiness score` reports CI supply-chain settings in the `security` area: third-party actions pinned to a commit SHA, a `permissions:` block on every workflow or job, and a package-manager release-age gate. These checks never cap the level, and each hands its fix to `setup-github-repo` or `min-release-age`.

### Patch Changes

- c2392d1: `agent-readiness bench` now compares each task's median cache-read tokens against the baseline. Claude Code serves nearly all of a run's context from the prompt cache, so uncached input tokens stay near zero and hide a change in how much the agent read.

## 1.11.0

### Minor Changes

- 7d0d8e6: Add the `agent-readiness` skill: scores how ready a repository is for coding agents. A bundled script runs static checks and reports a gated level (1-4), a score per area, the top three fixes, and the tokens every agent session loads; the skill settles the checks a script cannot decide. Security findings cap the level. Read-only. The script also runs as `repobuddy agent-readiness score`.
- 2783bd6: Add `buddy check-deps`, which reports packages your jest config uses that your `package.json` does not declare.
  
  A preset names the packages it needs, but the project using it has to install them. `check-deps` reads the jest config, follows the preset chain, and names every package no dependency field declares, along with the config field that asked for it and the command to install it. It exits `1` when something is missing, so it can gate a build.
  
  It is a command you run, not a `postinstall` hook: the same check on install would run on every consumer's machine, which is intrusive and exactly the shape a supply-chain review flags.
- f5c0829: `min-release-age`: a lift now schedules its own removal. When the repo has no cleanup job, the skill installs it in the same change as the lift instead of offering it. `release-age lift` reports the `ci` block (`--json`) and ends its summary with a `cleanup job:` line that says whether the job is installed and which provider and reference to use.
- 19caf0f: Add the `review-api` skill: reviews a library's public API for consistency and completeness against the project's own conventions. It infers the canonical shape from exemplars, audits shape conformance, sibling-justified gaps, and docs against exports, verifies each claim, and reports by priority. Read-only.
- 3dc80db: New `buddy test-scripts` command: adds or adjusts a project's `test`, `coverage`, and `test:watch`
  scripts to match the test runner it actually uses.
  
  The runner is read off the project's dependencies — `jest` or `@repobuddy/jest` means jest, `vitest`
  or `@repobuddy/vitest` means vitest — and `--runner` names it when a project depends on both or on
  neither. `--cwd` points the command at a project other than the working directory.
  
  Adjusting never clobbers a script the project meant to keep. A missing script is added; a script
  still holding one of the values this command writes, for either runner, is adjusted; anything else is
  left alone and reported as skipped. That makes a second run a no-op and lets a project that moved
  from jest to vitest pick up the new commands without losing a customized `test`. The manifest keeps
  its own indentation and script order — only the managed keys are touched.
  
  This is the CLI's first authored command, so it also settles the shape the ones after it follow:
  detect from the project, report every script as added, adjusted, or skipped, and be safe to run twice.

### Patch Changes

- 61ea2ef: Load plugins such as `@repobuddy/typescript` from the project the command runs in. The bundled CLI looked for them next to itself, so `buddy ts build` failed in a workspace, and through `npx` or a global install, with `Cannot find package '@repobuddy/typescript'`. The fix is clibuilder 11.3.2.

## 1.10.1

### Patch Changes

- 6c43b3a: Update the bundled `clibuilder` to `11.3.0`.

## 1.10.0

### Minor Changes

- 807df00: Remove the `setup-github-pages` skill. Its GitHub Pages setup is now the `deploy` command of the
  `website` skill, which also covers GitLab, Codeberg, Bitbucket, and Azure. Run `/website deploy` where
  you ran `/setup-github-pages`. The generated workflow now uses the current major versions of the Pages
  actions and runs only for changes under the site directory.
- 6cacf4b: New `website` skill, a router for work on a repository's docs website. It has two commands.
  
  `init` adds an Astro/Starlight docs site to a monorepo as a private workspace package, following the
  `apps/web` layout of `cyberuni/cyber-sdd`. It picks a location that matches the workspace globs. It
  chooses versions within Starlight's Astro peer range and the repo's release-age window, and keeps
  `astro check` on TypeScript 6 when the root uses TypeScript 7. It updates turbo, knip, biome,
  `.gitignore`, and pnpm build-script approvals so no check fails on the new package, then runs `deploy`.
  
  `deploy` publishes a static site from CI to the repo's own git host: GitHub Pages, GitLab Pages,
  Codeberg Pages, Bitbucket Cloud (`<workspace>.bitbucket.io`), or Azure Static Web Apps from Azure
  DevOps. It sets the base path the host actually serves at, including GitLab's unique domain setting,
  which serves new sites from the domain root. Each CI job is limited to changes under the site directory.

### Patch Changes

- 11c3c20: `website deploy` for GitHub Pages now looks for a deploy that is already there, including one inside a
  called reusable workflow, before adding its own. A job that pushes to a `gh-pages` branch does nothing
  while Pages uses the `workflow` build type, so the skill replaces it rather than leaving the site at 404.
  The generated workflow writes `workflow_dispatch: {}` so YAML linters accept it, and the base-path step
  notes that a path in Astro's `site` does not prefix asset URLs.

## 1.9.1

### Patch Changes

- d0bbd1a: `init-buddy`'s MCP scan (`buddy env` / `detect-env.mjs`) now reads configured MCP servers through
  `buddy-agent-harness`'s `listMcpServers` instead of its own duplicate JSONC/TOML parsing. Output stays
  the same shape and covers the same sources — Claude Code (user/project/local/plugin), Cursor, Codex,
  Copilot CLI, Gemini CLI, VS Code, Windsurf, OpenCode, and Zed — with one behavior change: an unreadable
  config file is now silently skipped rather than reported as a `{ harness, scope, file, error }` entry,
  and Windsurf's servers are now reported under the harness name `devin-desktop` (still called "Windsurf"
  in the skill's docs) instead of `windsurf`.

## 1.9.0

### Minor Changes

- a661bef: Add `buddy detect-state`, `buddy scaffold-workflows`, and `buddy npm-trust <plan|apply>`. They run the
  same code, with the same flags and output, as the `setup-github-repo` and `setup-npm-trusted-publishing`
  skill scripts, which now ship as bundled `.mjs` scripts (built from `src/setup-github-repo/` and
  `src/npm-trust/`) instead of hand-written `.mts` files run through `npx tsx`.

### Patch Changes

- 2bdb450: Point `add-badges`, `create-issue`, `merge-dep-prs`, `setup-github-pages`, `setup-github-repo`, and `setup-npm-trusted-publishing` at the `init-buddy` skill when `gh`/`glab` is missing or not logged in.
- bb7e17f: `buddy --version` and `buddy --help` no longer print clibuilder's "no config found under ..." warning when run outside a repobuddy-configured repo. Config loading itself is unaffected: a `.repobuddy*` file (or a `repobuddy` key in `package.json`) still loads normally.
- f5786fb: Fix plugin version drift: `packages/buddy/plugin.json`, its vendor manifests, and both local marketplace catalogs were stuck at 1.3.2 while the package moved to 1.8.0, so `claude plugin update repobuddy@repobuddy` reported the plugin was already up to date and never installed the update. The root `version` script now carries a released version into the plugin automatically, and `pnpm verify` fails if it ever drifts again.

## 1.8.0

### Minor Changes

- 7669e6a: Add `buddy release-age <status|lift|restore|open-pr>` and `buddy env`. They run the same code, with the same flags and output, as the `min-release-age` and `init-buddy` skill scripts.
- 868c227: New `init-buddy` skill: gets a machine ready to work with the repository's git host.
  
  It detects the OS and Linux family (Debian/Ubuntu, Fedora, RHEL-like, Arch, openSUSE, Alpine, NixOS), WSL,
  `sudo` access, and the package managers on PATH. It then checks each host's CLI (`gh`, `glab`, `tea`, `fj`, or
  `az` with the Azure DevOps extension) and lists the install commands that fit the machine, official
  packages first. It also finds MCP servers already configured for the host across Claude Code (including
  plugins), Cursor, Codex, Copilot CLI, Gemini CLI, VS Code, Windsurf, OpenCode, and Zed, reporting only
  names, commands, and URL origins. When one is active, it asks whether the CLI is still wanted. Logins are
  handed to the user to run.
- 98c16ce: New `min-release-age` skill: lifts the minimum-release-age gate for one package version when a fresh
  release is needed, and puts it back afterward. Works with pnpm, Yarn Berry, npm, and bun.
  
  `lift <pkg>` resolves the bare name to its `latest` dist-tag; a tag or an exact version also works, and
  the exemption always pins the exact version. Before lifting, it checks the release: provenance, publisher, and the diff from the previous version.
  Each lift is written with an expiry marker set to the version's publish time plus the gate window. After
  that time the version passes the gate on its own. `restore` removes only marked, expired lifts and never
  touches permanent exemptions. npm and bun cannot exempt a single version, so the skill asks before
  exempting a whole package name. `setup-ci` detects the CI provider and installs a daily job that removes
  expired lifts and opens or updates a PR/MR. It has templates for GitHub Actions, GitLab CI, Bitbucket Pipelines,
  Azure Pipelines, and Forgejo/Gitea Actions, and generic steps for other CI systems.

### Patch Changes

- 5392b0e: Add a `repobuddy` bin alongside `buddy` and `bd`. Runners that pick the bin named after the package, such as `upx repobuddy@^1`, can now resolve it.
- 8637166: `buddy --version` reads the version from its own `package.json`, not from `package.json` in the current directory.
- 17e9303: The `min-release-age` and `init-buddy` skill scripts are built at release and ship only in the npm package. A skill installed from git, without its `scripts/` folder, runs the same command through `npx -y repobuddy@^1.8.0`.

## 1.7.0

### Minor Changes

- 5d74440: New `add-badges` skill: builds a readme badge row from facts detected in the repo — package name,
  visibility, workflows, license file, docs URL — instead of a fixed template.
  
  It resolves which readme npm and GitHub actually render before writing (in a monorepo that is the
  published package's, not the root's), badges the workflow that gates the default branch rather than a
  pull-request workflow whose badge reads stale on `main`, skips build badges on private repos where
  shields cannot read them, and verifies the badges render on the pushed branch before merge.
- e414614: Build the CLI with tsdown and inline its dependencies, replacing the `tsc` build.
  
  An installed agent plugin is a copy of a source checkout, not an npm install, so its directory has
  no reliable `node_modules` and a CLI with external dependencies cannot be run from it. `esm/bin.js`
  is now a bundle that inlines `clibuilder` and runs with no `node_modules` present at all, so
  `clibuilder` moves from `dependencies` to `devDependencies`.
  
  Published paths do not move: the output stays in `esm/` with a `.js` extension, so the tracked
  `bin/buddy.js` shim keeps resolving `../esm/bin.js`. The declaration files `tsc` used to emit
  alongside it are gone, which affects nothing — the package exports only `./package.json` and has no
  library surface.
  
  Bundling also required pointing `jsonc-parser` (reached through clibuilder) at its ESM build. Its
  `main` is a UMD bundle whose factory calls `require("./impl/format")` and three siblings — specifiers
  a bundler cannot analyse, so those modules were silently left out and the CLI threw
  `Cannot find module './impl/format'` at startup.
  
  Because `tsc` was also typechecking as a side effect of building, the package gains an explicit
  `typecheck` script, wired into `verify`.
- a69bcdd: `to-question`: make the content shape a parameter, and add an `unblock` shape.
  
  The skill composed into exactly one shape — Context → Use Cases → Problem → Options → Questions —
  while the platform was already a parameter. That shape assumes the user is undecided between
  alternatives and wants input. Where that does not hold, the misfire is quiet: the agent
  manufactures an "Options" section for a request that has no options.
  
  Shape and dialect are now chosen independently. `question` stays the default, so a request that
  names no shape composes exactly as before.
  
  The new `unblock` shape is for "can someone unblock me": what you are blocked on, what you have
  already tried, **what you need from whom**, and by when. The ask is a required slot naming a person
  or team plus one concrete action — if you have not said who or by when, the skill asks instead of
  drafting a ping whose ask is "any help appreciated". It picks `unblock` when your own words say you
  are blocked, stuck, or waiting on someone, and tells you it did so you can ask for the other shape.
  
  The frontmatter description now reads "a question or an unblock ping", so a blocked user's request
  matches it.
- 3631025: `merge-dep-prs` now gates each merge on **verification reach covering blast radius** instead of on a
  green check. A green check is evidence about what CI executed and about nothing else — a dependency
  PR can be correct, pass every check in its own repo, and still break every consumer of the artifact
  it changed, because no check ever exercised a consumer.
  
  A new Step 3 runs between sorting by CI status and merging: detect whether the diff touches a
  consumed artifact (reusable workflow, composite action, published package or preset, container
  image, depended-on workspace package); name what shrank CI's reach (no test suite, affected-only
  selection, path-filtered jobs that skipped); enumerate the consumers when reach falls short — by
  looping the org repo list, since `gh search code` misses org-internal matches — and check what each
  one resolves. The gate ends in an explicit decision, hold or merge-with-follow-ups, never a
  fall-through to merge-on-green. The same gate covers the in-repo case, where `turbo --filter` or
  `nx affected` deliberately shrinks reach past edges the task graph does not model.
  
  The skill also gains a `What NOT to do` section and the `README.md` it was shipping without.

### Patch Changes

- c0fdc06: `to-question`: route public venues to `research-workbench:community-post` instead of the Markdown baseline.
  
  An unlisted platform is no longer automatically a fallback case. An unlisted *private* venue —
  Notion, Teams — still resolves to the Markdown baseline with the fallback announced. An unlisted
  *public* venue — Stack Overflow, X/Bluesky, Reddit, Discord, Telegram, Facebook/LinkedIn — is now
  routed to `community-post`, which researches first.
  
  Previously the skill would compose a Reddit or Discord post on the Markdown baseline, which looked
  like a supported target and was not: every `to-question` target writes to an audience that already
  has the context, so the template opens by asking the question directly and treats Context as what the
  thread does not already cover. A public audience has none of that, and owes prior art and a check for
  an existing answer besides — both stated non-goals of this skill.
- 6094343: `setup-github-repo` no longer leaves `.github/setup-state.json` in the working tree. The run's state
  artifact is written to a temp path keyed by `owner/repo` instead, so it can't be committed by
  accident or linger as an untracked file that reads like the repo's settings policy. `detect-state`
  reports the path in its stdout ack and accepts `--out` to override it; `scaffold-workflows` resolves
  the same path by default. A leftover `.github/setup-state.json` from an earlier run is deleted.
- 32f4e72: `to-question`: support the non-Markdown trackers — Bugzilla, Redmine and Trac.
  
  Markdown renders in none of them, so the baseline every unlisted platform falls back to is the one
  dialect that must never be used there. Each gets its own dialect reference, the way Slack mrkdwn and
  Jira wiki markup already do: `references/plaintext.md` for Bugzilla's default mode, where no markup
  renders at all, `references/textile.md` for Redmine's, and `references/trac.md` for Trac's one fixed
  dialect. A Markdown-mode Bugzilla is a row in the capability table instead — GFM minus inline images
  and inline HTML, both of which Bugzilla strips.
  
  These are the first targets whose dialect is a property of the *instance* rather than of the
  platform. Bugzilla is plain text by default with Markdown switchable per user preference and per
  comment; Redmine is Textile by default with CommonMark set instance-wide. Nothing in the request
  reveals which, so the skill composes for the product default and says which mode it assumed, with the
  one-line switch — the same rule the Slack default and the Markdown fallback already follow.
  
  Plain text is the one target where the composition changes rather than only the markup: with no
  headings and no fenced blocks, sections are carried by blank lines and capitalised labels, and an
  ASCII diagram loses its monospace guarantee, so `plaintext.md` ships a template variant.
  
  `scripts/check-format.mjs` gains `bugzilla`, `bugzilla-markdown`, `redmine` and `trac`. Its
  verbatim-region detection is now dialect-specific rather than always a ``` fence, which also fixes a
  Jira rule that could never fire: the "Markdown code fence" scan ran over lines the fence pass had
  already blanked, so a fenced block in a Jira draft went unreported.
- ec04657: `to-question`: bundled files move from `assets/` to `references/`.
  
  The agentskills layout separates the two by kind rather than by topic — `assets/` holds static
  resources (templates, images, data files), while documentation the agent reads under a stated
  condition belongs in `references/`. Every file this skill bundles is the second kind: the dialect
  files and the shape files are read to inform the draft, never copied into it.
  
  No behavior change. The skill loads the same six files under the same conditions; only the paths
  inside the package move.

## 1.6.0

### Minor Changes

- 2bcf2a0: Bump `clibuilder` from `^10.1.0` to `^11.0.0`. The prior `^10.1.0` range could never
  cross into the published `11.0.0` major (a caret cannot span majors), which meant every
  consumer of `@repobuddy/typescript` — roughly 46 repos in the estate use it as a
  devDependency — kept resolving `clibuilder@10.1.0` and, through it, a stale `type-plus`
  and `tersify` major in their tree even after those packages published current majors.
  
  `clibuilder@11.0.0`'s own major came from a `type-plus@8` pin (its emitted `.d.ts` now
  requires TypeScript `>= 5.6.0`), not from an API change — the `PluginActivationContext`
  shape `@repobuddy/typescript` re-exports is unchanged, so this is not a breaking change
  for consumers on TypeScript `>= 5.6` (this repo already requires `^7.0.0`/`^6.0.0`).
  Shipping it as `minor` here lets the ~46 consumers of `@repobuddy/typescript` pick up
  the fix and drop the stale transitive `type-plus`/`tersify` majors without a forced
  major bump of their own.
- ed7323a: Add the `llms-txt` skill.
  
  `llms.txt` is the orientation file an agent reads before using a package or site: what the project
  is, the conventions that govern its whole surface, and where the per-item detail lives. The skill
  generates it from the project's real public surface rather than hand-writing it — a hand-written one
  rots into describing an API that was removed two releases ago — wires a drift check into the command
  CI already runs, and reports the documentation gap that generating from the real surface exposes
  instead of trying to fill it in the same change.
  
  It also draws the audience boundary against `AGENTS.md`: `llms.txt` addresses whoever consumes the
  published thing, `AGENTS.md` whoever changes the repo. A project with no public surface needs only
  the second, and the skill says so rather than generating a file with no reader.

## 1.5.2

### Patch Changes

- e3026f9: Bump `clibuilder` to the latest published `^10.1.0` (in-range, non-breaking) picked up
  while sweeping `type-plus` across the estate. No source change needed.
- d967c8a: `to-question`: sort dialect references by family instead of by platform name.
  
  `assets/github.md`, `assets/gitlab.md` and `assets/asana.md` are folded into `assets/markdown.md`,
  which now carries the Markdown baseline, a per-platform capability table (headings, tables, task
  lists, strikethrough, alerts, code blocks) and short platform notes for the quirks that change what
  gets written. `assets/` holds one file per dialect family — Markdown, Slack mrkdwn, Jira wiki
  markup, and email — so a new Markdown-family platform costs a row rather than another near-duplicate
  file. A platform the skill has no row for falls back to the Markdown baseline and says so.
- 25da932: `to-question`: derive the handoff file path instead of hardcoding `/tmp/question.md`.
  
  The new bundled `scripts/question-path.mjs` resolves the OS temp directory (honoring `TMPDIR`/`TEMP`,
  so it is correct on Linux, macOS, WSL and native Windows) and mints a fresh private `mkdtemp`
  directory per session. Two users or two concurrent sessions on a shared machine can no longer collide
  on the same world-readable filename.

## 1.5.1

### Patch Changes

- 6ca50f2: Fix two parsing defects in the `review-permissions` scanner.
  
  A `writable_roots` array spanning multiple lines parsed as the string `"["`, so the directories it granted write access to were dropped from the report and replaced by a finding for a directory named `[`. Continuation lines are now consumed until the brackets balance, and any line the reader cannot parse is counted into a note rather than skipped in silence.
  
  Subsumption also matched on a raw string prefix, which read `git committish foo` as already covered by `git commit *` and advised deleting a rule that was never covered. The prefix now has to land on a token boundary, so `pnpm test:*` still covers `pnpm test:watch` while `git commit` no longer swallows `git committish`.

## 1.5.0

### Minor Changes

- 9c753c8: Add the `review-permissions` skill: audit what an agent harness is allowed to do, rank each grant by what it actually permits, and propose a tighter, consolidated configuration.
  
  It reads permissions across Claude Code, Cursor CLI, Codex CLI, Copilot CLI, Gemini CLI, and OpenCode — allowlists, approval modes, sandboxes, trusted folders, writable roots, hooks, and MCP servers — since an allowlist means nothing underneath a mode that skips the check. The bundled `scan-permissions.mjs` collects and grades; the skill supplies the repo context and never widens a grant or edits a config without an approved diff.

## 1.4.0

### Minor Changes

- 3e8fae7: Ship the public agent skills as a universal plugin.
  
  The five public skills (`create-issue`, `merge-dep-prs`, `setup-github-pages`, `setup-github-repo`,
  `setup-npm-trusted-publishing`) move from the repository root into this package and are now published
  in the npm tarball, alongside a canonical `plugin.json` on the Agent Plugins Specification v1.0.0 and
  derived manifests for Claude Code, Cursor, and Codex. Copilot CLI reads the canonical manifest directly.
- 0bdd5fc: Add the `to-question` skill.
  
  It words a technical question, design discussion, or decision request for the platform you are about
  to paste it into — Slack, Jira, Linear, Asana, GitHub, GitLab, email, or a Markdown baseline for
  anything unlisted — and runs a bundled checker over the draft so dialect mistakes surface before the
  paste, not after. It composes and hands off; filing the item itself stays with `create-issue`.
- 42e0417: Add the `code-review` skill. Reviews a change set through three named engineering lenses — Linus, Uncle Bob, and Fowler — running each pass independently and reporting where the verdicts split rather than averaging them into one score.

### Patch Changes

- cf42353: Publish the `templates` directory. The `files` allowlist named `template` (singular), which matched nothing on disk, so no template file was included in the published package.

## 1.3.2

### Patch Changes

- 4e55a09: Rename the `ts` source folder to `src`.

  The published source folder is now `src` instead of `ts`. The public API and all
  export specifiers are unchanged; only the shipped file paths differ (relevant to
  JSR consumers, which resolve `./src/...` instead of `./ts/...`).

## 1.3.1

### Patch Changes

- 5bce37c: fix bin path

## 1.3.0

### Minor Changes

- bd113cc: Add `bd` as alias of `buddy`

## 1.2.0

### Minor Changes

- 030b32d: Update `clibuilder` to 9.0

## 1.1.0

### Minor Changes

- 3e394fb: Add `templates/.editorconfig`.
  Remove extra files in the distribution.

## 1.0.2

### Patch Changes

- 76dac3b: update readme

## 1.0.1

### Patch Changes

- 75de779: Update clibuilder
- 81dc7e2: Update `clibuilder`

## 1.0.0

### Major Changes

- 3835d89: Initial release.

  It is an plugin CLI.
  Commands will be added by other packages.
