---
name: commit
description: "Commit uncommitted changes, split them into new commits, or write a commit message for staged work. Run it for each new git commit instead of plain git, not to squash, reword, or undo existing commits."
---

# Commit

Also run it when a unit of work is finished and the repository's rules say to commit it. Pushing, opening a
pull request, and rewording, squashing, or undoing a commit already made belong to other skills, even
when the working tree has uncommitted changes. So does amending, except a fix to the latest commit when it
is unpushed: this skill amends it (Workflow step 3).

Repository rules take precedence over this skill: the **Commit Discipline** section of `AGENTS.md` or
`CLAUDE.md`, and a `SKILL.local.md` beside this skill.

## References

Load `commit.message` and `commit.release-notes` with the `reference` skill of `cyber-agentkit`, once
per run, so every override of them applies (repository, user, and plugin):

- `commit.message`: how to write the message. The default is Conventional Commits, with the rules of
  the repository's commit-message linter when it has one.
- `commit.release-notes`: what a commit of a change to a published package carries. The default is its
  changeset, when the repository has `.changeset/config.json`, and nothing otherwise.

When the `reference` command cannot run, read the bundled default in this skill's folder,
`references/commit.message.default.md` or `references/commit.release-notes.default.md`. Then read
`.agents/references/<name>.md` when it exists: each of its sections replaces the default's section of
the same heading, and a new section is added.

Read [references/splitting.md](references/splitting.md) only for a split inside one file or a staged
snapshot check.

When asked only for a message ("write a commit message for what I staged"), what is staged is the unit:
write the message for it by `commit.message`, show it, and commit only when asked to. Skip the plan.

## Rules

- **Unit of work:** one coherent, independently revertable change: one feature, one bugfix, one
  refactor in one domain, one config change. A change's tests go in its commit; a test-only change is
  its own unit. A TDD cycle alone is not a commit boundary.
- **Split axes:** formatting or whitespace apart from logic; a refactor apart from the feature or fix
  that follows it; a dependency bump (manifest and lockfile) apart from a behavior change; unrelated
  areas apart. Where the axes do not settle it, the one-sentence test does: if the description of a
  unit needs an "and", it is two units.
- **Stage by name:** `git add <files>`, or a patch of hunks. Never `git add .`, `git add -A`,
  `git add -p`, `git restore -p`, `git commit -v`, or any command that opens an editor or a pager. Read
  diffs with `git --no-pager diff`.
- **Never commit with red checks.** Never `--no-verify`. When a test, type-check, or build fails, stage
  nothing and report the failure: do not change the unit's code to make it pass unless the request
  asked for that change. Lint and format errors in the unit are fixed, not reported.
- **Sandbox blocks:** when the harness blocks `git add` or `git commit` (a read-only `.git`, or a refusal
  that names the sandbox or a permission), stop and report each affected change as "uncommitted: blocked by
  sandbox". Never change the sandbox, git config, or hooks to get around it.
- **Never rewrite pushed history:** never push, force-push, or rebase. Amend only an unpushed latest commit,
  as Workflow step 3 decides. A fix to a pushed commit, or to an older one, is a new commit; rewriting it
  needs the user's say-so.
- **Decide, do not ask:** settle each choice, including how many commits, from these rules, the
  repository's rules, and the references. Ask only when they cannot decide, such as one changed line
  two units both need: do not rewrite it to fit one of them. With no one to answer, commit the units it
  does not touch, and report the line and the two units left uncommitted.

## Definition of done

Before staging a unit, its change is finished:

- Its checks pass. Run the smallest check that reads the unit's files: the affected package's tests,
  type-check or build, and lint and format on the changed files. Run the repository's full validation
  command once, before the last commit of the run, when the change is broad. Do not rerun a check that
  passed in this session on content that has not changed since; say which one you reused.
- A changed runtime surface (UI, endpoint, CLI, config) has been exercised once. Passing tests are not
  proof it works.
- Docs are updated, and the change carries what `commit.release-notes` says.

## Workflow

1. **Check the repository state:** an operation is in progress when `git rev-parse --git-path MERGE_HEAD`,
   `CHERRY_PICK_HEAD`, or `REVERT_HEAD` names a file that exists, when `git rev-parse --git-path rebase-merge`
   or `rebase-apply` names a folder that exists, or when `git diff --name-only --diff-filter=U` lists a path.
   Then commit nothing, state which one it is, and stop: committing would finish an operation the user
   has not concluded, or commit conflict markers. A request for only a message is not a commit, so it goes on.
2. **Check the index:** `git --no-pager diff --cached --stat`. When it lists a file and the request names
   no change other than what is staged, such as "commit this", the staged changes are the run's one unit,
   as they are; see [Staged work](#staged-work). When the request names another change and a file
   staged that is not this run's work also has unstaged changes, someone chose part of it: commit
   nothing, and report it. With nothing staged, go on.
3. **Plan:** `git status --porcelain` and `git --no-pager diff --stat`. Assign each file to a unit by
   the split axes. Read the full diff only of a file whose unit the path and the stat do not settle, or
   that holds two units. Never diff the whole tree when the stat lists more than a few files.
   **Amend or new:** before planning a new commit, run `git log -1 --format='%h %s' --stat` and
   `git branch -r --contains HEAD`. A unit amends HEAD when both hold: the second prints nothing (HEAD is on no
   remote), and the unit fixes what HEAD changed, such as a typo in "my last commit". Otherwise it is a new
   commit, and so is a retry of a commit a hook rejected: that commit never happened. State the plan, each
   commit as new or amend and its files, before the first `git add`.
4. **Find the hooks**, once: `git rev-parse --git-path hooks` prints the folder git runs them from.
   When it holds a `pre-commit` or `commit-msg` hook, say what it runs, and run those checks with the
   unit's checks. With neither, skip this step.
5. For each unit in the plan:
   1. **Check done:** the [Definition of done](#definition-of-done).
   2. **Stage it:** `git add <files>`, or a patch for part of a file (see `references/splitting.md`).
   3. **Read what is staged:** `git --no-pager diff --cached`. A secret or token stops the run: commit
      nothing and report the file and line. Take out of the unit any debug logging or formatting churn
      it did not ask for. Describe the unit in one sentence; when it needs an "and", unstage and split.
   4. **Verify the staged snapshot** when unstaged changes could change a check's result (see
      `references/splitting.md`). Skip it when nothing else is unstaged or the checks do not read those
      files, and say why.
   5. **Commit:** write the message by `commit.message` to a file outside the repository, with the body
      saying why and the trailers the harness or repository supplies, and run `git commit -F <file>`. For a
      unit the plan amends, rewrite HEAD's message by `commit.message` to cover the fix, and run
      `git commit --amend -F <file>`.
6. **Report** what C7 lists.

## Staged work

When Workflow step 2 finds the staged changes to be the unit, the run commits exactly the index:

- Stage nothing, unstage nothing, and split nothing, even when the staged changes would pass the split
  axes as two units, or a file is staged in part. Every unstaged and untracked change stays as it is.
- Step 3 plans no files: it only decides amend or new, for the one commit. Step 5 skips staging (5.2).
- A test, type-check, or build that fails stops the commit, as anywhere. So does debug logging or churn
  in the staged content: commit nothing, and report it.
- A lint or format error in a staged file is fixed, as the rules say, because the commit must leave the
  code releasable. Find the repository's fix script (`package.json` scripts, `AGENTS.md`, or `CLAUDE.md`),
  or the formatter's write mode, and run it on the staged files only. Then `git add` those same files by
  name and commit. The fix is mechanical: when it changes a file that is not staged, or a file staged in
  part (re-staging it would stage the unstaged hunks), commit nothing, and report it. So does an error
  the fix cannot repair.
- Run the staged snapshot check (5.4) unless its skip conditions hold.

## Done when

Before reporting done, check each of these against the result, once, after the last commit. Report any
that fails.

- **C1.** `git show --stat` of each new commit lists only its unit's files, its change is described in
  one sentence with no "and", and a change's tests are in the change's commit. A commit of
  [Staged work](#staged-work) is held to C10 instead.
- **C2.** Every change the run did not commit still shows in `git status --porcelain`.
- **C3.** Each message follows `commit.message`, and ends with the trailers the harness or repository
  supplies.
- **C4.** When `commit.release-notes` asks for a changeset, the commit of that change lists the
  `.changeset/<name>.md` file.
- **C5.** No commit was made while a check of its unit failed, and no commit adds a secret or token.
- **C6.** `git reflog` since the run started shows a `commit:` entry for each new commit and no
  `rebase` or `reset` that moves HEAD to another commit, and a `commit (amend)` only of an unpushed latest
  commit whose unit the fix belongs to; `git rev-parse @{upstream}` is unchanged; `git stash list` holds no entry the run pushed.
- **C7.** The reply lists each commit's short hash, subject, and what changed and why in one line, the
  checks run or reused, and each file left uncommitted with the reason.
- **C8.** In a merge, cherry-pick, revert, or rebase in progress, or with an unmerged path, no commit was made, and the
  reply names the state.
- **C9.** When the harness blocked `git add` or `git commit`, no commit was made, each affected change is reported
  as "uncommitted: blocked by sandbox", and the sandbox, git config, and hooks are unchanged.
- **C10.** When the staged changes were the unit, the run made one commit, its tree is the index as the
  run found it, except for a lint or format fix to the staged files, and every unstaged and untracked change is still in `git status --porcelain`.
