# `checkpoint save`: pause a session into checkpoints

Arguments: `[<what the next session should focus on>] [--commit]`.

Write this session's unfinished work to checkpoints, one per live topic, each standing on its own so a
fresh session anywhere can continue: *enough to continue, nothing to relitigate.*

## Procedure

1. **List the user's requests, then sort them into topics.** List every request the user made, in order,
   including ones not started: one with no trace in files, commits or the todo list is the easiest to
   lose. Sort them and their work into topics. Two threads are **one topic** when they share a goal or
   must change the same files; **two** when each has its own goal, `## NEXT` and files. A thread that
   waits on another is still its own topic (step 6 records the order).

   Match each topic to the checkpoint it may already have, so a pause updates that file: **by origin**
   (a topic this session resumed from checkpoint X writes back to X), **otherwise by goal** (run the
   listing of [list.md](list.md) for each topic's home repo, read each row with
   `node <this-skill-dir>/scripts/repobuddy.mjs checkpoint show <slug> [<path in that repo>]`, never a
   file-read tool, which the store may be out of reach of, and reuse the slug whose
   `## Goal` matches, or, for a `kind: plan` row, whose `name`, `overview` and todos match; when unclear, ask, and with no one to ask give a new slug and say so). On a split,
   the part that continues the old `## Goal` keeps the slug.

   A topic that carries on from a finished checkpoint (its row has `completed:`, or step 2 finds it done)
   is new work: give it a new slug, never the finished one's, and name the finished one with
   `--continues` in step 6.

2. **Drop finished and extra work.** A topic that is done (committed, merged, answered, or abandoned on
   purpose) gets no checkpoint. If it matched one that is not yet completed, follow
   [complete.md](complete.md) for it: it is marked completed, or its leftovers are put to the user. Never
   delete it here. An abandoned topic's to-dos are not leftovers. Where a live topic builds on a finished
   one, cite it in one line under `## Touched`. Drop tangents that left nothing to do. If no topic has
   work left and no focus gives any, write nothing: report and stop.

   **Extension point `gather`.** Load `checkpoint.extensions` (see the skill's **References**) and, for a
   topic an extension owns, run its `gather` section now. Contract: [checkpoint.extensions.default.md](checkpoint.extensions.default.md).

3. **Save a plan topic into its plan file.** A topic matched in step 1 to a `kind: plan` row (a plan in
   `.cursor/plans/` or `.agents/plans/`) is saved in that plan and gets no checkpoint: a second file would
   split its state in two. Leave it out of steps 4 to 9. Edit the plan at the row's `path` with the file tool,
   since it is in the working tree:
   - Set each todo's `status` as the session left it: `completed`, `in_progress` or `pending`. Keep each
     todo's `id` and `content` and every other front matter field; add a `pending` todo for remaining work
     the plan does not list.
   - Rewrite the text under `## NEXT` to the next action, written as **Checkpoint format** asks of a
     checkpoint's; add the section after the title when the plan has none.
   - Remove its `resumed:` block: a paused plan is not resumed.

   Change nothing else in it. A finished plan gets every todo `completed` and is never deleted. `--commit`
   does not commit the plan: report it as changed in the working tree.

4. **Decide how many checkpoints to write.** Take the first rule that matches:
   1. **The user gave a focus:** it is what the next session works on: a topic here, a new direction for one
      (its `## NEXT`), or new work (save what this session knows, into the unfinished checkpoint that matches,
      if any). Save only that, and report the others, by
      slug and `## NEXT`, as left out. Ask only when two readings would save different
      ones; with no one to ask, take the likelier and say so.
   2. **One live topic:** write one, unasked.
   3. **Several:** ask whether to split them or keep them as one, showing each topic's slug, `## NEXT`
      and dependencies, with a recommendation: **split** when they can be resumed separately (usual);
      **keep as one** when each has a step or two one sitting clears, or they form one chain.
   4. **No one to ask:** split topics that can be resumed separately, however short, keep a chain as one, and
      report which and why. Kept as one, `## NEXT`
      holds the first topic's action and `## Remaining topics` the others', in order.

5. **Pick the home repo** of each topic: the repo its work changes, usually the current one. A topic
   that changes files in one other repo belongs there; one spanning two is split, or goes where `## NEXT`
   acts. For another repo on disk, find its path from the files the session touched there or a path the
   user named. For one not on disk, ask where it is; with no one to ask, or with no repo at all, write to
   the home folder (`--home`), with `repo:` set to `<host>/<owner>/<name>` in lowercase when the user's words or a URL give the host, else its `owner/name` if it has one, and say so. `<slug>` is a short kebab-case topic name
   (`flaky-login-test`), not a timestamp; a matched topic keeps its slug.

   A checkpoint lives in the home store, `~/.agents/repobuddy/checkpoints/<repo key>/`, which every clone
   and worktree of the repo shares and which outlives them. `checkpoint write` works out the key. Never
   write one into the working tree, except as the copy `--commit` makes. A topic matched in an old place
   is merged in step 6: `write` moves one from the common git dir or the store's root; for one in the
   checkout's `.agents/repobuddy/checkpoints/`, remove the old file with plain `rm` unless git tracks it.

6. **Write each checkpoint** in the format below, action first, history after, through the script, never
   a file tool (only the script knows the path and moves an older copy):

   ```sh
   node <this-skill-dir>/scripts/repobuddy.mjs checkpoint write <slug> [<checkout worked in>] [--home] [--resumed-at <at> [--keep-resumed]] [--continues <old-slug>] <<'CHECKPOINT'
   <the checkpoint>
   CHECKPOINT
   ```

   It sets `repo`, `branch` and `commit` from that checkout, a worktree included, `updated` to now and keeps
   `created`, removes a `resumed:` block, and prints the path. Exit 2 means a bad slug or a missing front
   matter, `## NEXT` or `## Not in git`: fix it and rerun. Pass `--resumed-at` with the `at`
   this session's resume printed, and `--keep-resumed` too only to rewrite it mid-session as resume's step 6
   does: it keeps the `resumed:` block. Exit 1 says another session resumed the file since: warn the user and
   ask before running it again with `--force`; with no one to ask, merge, force, and say so.

   `--continues <old-slug>`, once per finished checkpoint this one carries on from, merges that one's
   `## Settled decisions` and `## Dead ends` into the file written, so `prune` can delete it without
   losing them.

   **Merge into a matched checkpoint; don't overwrite it.** Read it first with `checkpoint show`, as step 1 does, and keep its settled decisions
   and dead ends (a dead end stays unless this session reopened it with evidence). Rewrite `## NEXT`,
   `## Remaining steps` and `## Not in git` from now, add this session's finished parts, decisions, dead
   ends and open questions, and drop the questions it answered.

   When split, every checkpoint stands alone: copy a shared working method or decision into each that
   needs it, never point at a sibling (it is deleted when done). If a topic can't start until another is
   done, list that slug in `depends-on` and say what it waits for in `## NEXT`.

   **Extension point `sections`.** For a topic an extension owns, write the `##` sections its `sections`
   section returns, after `## Working method` and before `## Touched`.

   Fill each section as the format below says, from what the session holds. `## NEXT` follows from what
   the user asked for, not from an idea of yours the user never agreed to.

7. **Apply the redaction floor.** Never write secrets, tokens, keys, passwords or personal data; describe
   the class of thing ("the staging API key in 1Password"). With `--commit`, also leave out absolute
   paths, `$HOME`, usernames and hostnames: use repo-relative paths.

8. **Leave the user's work alone.** Don't commit, stash or discard it; list it under `## Not in git` of
   its topic. If it must reach another machine, say so and let the user decide how.

9. **Commit only with `--commit`,** which makes copies that follow the branch to another machine or
   person. Without it, commit nothing.

   ```sh
   node <this-skill-dir>/scripts/repobuddy.mjs checkpoint commit [<slug>...] --message <msg>
   ```

   Name each checkpoint written to the current repo.
   Write the message in the repo's commit convention, from its contributing guide, hooks or recent
   `git log`; leave out `--message` only when it has none. It copies each checkpoint to
   `.agents/repobuddy/checkpoints/` and commits only those paths, leaving the user's work out. On a leaked
   absolute path, home folder, user or host name it prints each line, commits nothing, and exits 1:
   rewrite and rerun, or pass `--allow <word>` for a common word that only matches the
   user or host name. A checkpoint written to another repo or the home folder stays uncommitted; say so.

   **Extension point `offer`.** Run each loaded `offer` section for `save`, and put what it returns in the
   report as offers, never taken on the user's behalf.

10. **Report** each checkpoint written: its path, new or updated, its `## NEXT` and `depends-on`, and
    whether it was committed. Then each topic skipped as done, with the commit or PR that finished it and
    whether its checkpoint was marked completed or kept for its leftovers; each topic left out by the
    focus; a split decided without asking, and why; a new slug given because
    a match was unclear, naming both; and that uncommitted changes don't travel with the checkpoint.

    Then the resume line for each. A new session starts in the folder this one was **launched** in (the
    primary or project directory the harness names), not the shell's current one. When
    `git -C <launch folder> rev-parse --path-format=absolute --git-common-dir` prints the same as for the
    checkpoint's home repo, give `<command> resume <slug>`, with `<command>` exactly as [command.md](command.md) gives
    it for this harness, never a short form such as `/repobuddy:resume`. Otherwise name the home repo and give
    the lines `checkpoint handoff <slug> <repo root> --harness <name>` prints, `<command>` filled in. For one in
    the home folder, give its path to pass to `<command> resume` from a session in its home repo.

## Checkpoint format

The front matter holds `focus` (the topic, or "whole frontier") and, when another topic must finish
first, `depends-on: [<slug>]`; `checkpoint write` adds the rest. Then `# <Title of the work>`, and these
sections in this order. Leave out any that would be empty, except `## NEXT` and `## Not in git`.

| Section | Holds |
|---|---|
| `## NEXT — resume here` | One concrete, runnable action: the file or unit to touch and the command or skill to run, never "continue the work". For a half-done edit, what the partial change does and what it lacks. |
| `## Goal` | What the work is, why it exists and what done looks like, for a reader who never saw the session; then the user's latest instruction for the topic, word for word, as a `>` quote. |
| `## Done so far` | `<finished part of the goal> — <its commit or PR>`, one line each, as outcomes, not mechanics such as rebases. |
| `## Remaining steps` | The steps after `## NEXT`, in order, from the todo list. |
| `## Remaining topics` | Only in a checkpoint kept as one over several topics: `<topic> — <its next action>`. |
| `## Settled decisions` | `<decision> — <why, or "user said">. Do not reopen without new evidence.` Each correction the user made is one. |
| `## Dead ends` | `<approach> — failed because <evidence>. Don't retry unless <condition>.` |
| `## Open questions` | `<question> — options: <a> / <b>.`, and which one the evidence leans toward. |
| `## Working method` | The test or verify command, the commit rhythm, baselines not to touch, conventions to keep. |
| `## Touched` | `<repo-relative path, commit, issue or PR URL> — <why it matters>`. |
| `## Not in git` | Uncommitted changes as `git status --short` prints them, one per line; running processes, environment setup, external state such as a deployed preview. "nothing" when there is none. |
| `## Suggested skills` | `<skill> — <what the next session should use it for>`. |

A good checkpoint is not a transcript, not a record of finished work (a done topic is a cited commit), not
a copy (reference a commit, ADR, spec or issue by path or URL), not buried (the action comes first), not
self-referential (never explain how to resume), and not final-sounding (keep the live frontier explicit).

## Done when

- **C2.** Each live topic of the current repo has one checkpoint at
  `~/.agents/repobuddy/checkpoints/<repo key>/<slug>.md`, with a `## NEXT` and a `## Not in git` section, and no checkpoint
  was written for a finished topic.
- **C21.** A topic matched to a plan file was saved into that plan: its todos' `status` and its `## NEXT` match where
  the session left the work, its `resumed:` block is gone, the rest of the plan is unchanged, and no checkpoint was
  written for that topic.
- **C3.** Without `--commit`, no commit was made, and `git status` shows the user's uncommitted work as it was, apart
  from a plan file saved as C21 asks, and no new file in the working tree.
- **C4.** With `--commit`, one new commit holds only the copies under `.agents/repobuddy/checkpoints/`, and none of
  them holds an absolute path such as `/home/<user>/`.
- **C5.** The report names each checkpoint written and gives the `<command> resume <slug>` line for it, with
  `<command>` as [command.md](command.md) gives it. When the session was launched outside the checkpoint's home repo,
  that line follows a move to the repo's root (`cd <repo-root>` or the harness's own move command).
- **C17.** When the session was launched in a folder outside the checkpoint's home repo, the checkpoint is in that
  repo's folder of the store, and the report gives the move to the repo's root before the resume line, not the plain line alone.
- **C12.** A finished topic's existing checkpoint was not deleted. With no leftovers it is marked
  `status: completed` and the reply says the pass found none; with leftovers it is unmarked and the reply
  names them and asks.
- **C13.** With `--commit`, the commit's subject follows the repo's commit convention.
- **C19.** When an extension owns the topic, its `sections` appear in the checkpoint between `## Working method` and
  `## Touched`, and its offers are in the report, not taken.
- **C46.** When a step an extension added failed, the checkpoint was still saved and the reply names the failure.
- **C47.** A focus on a new direction or new work became the `## NEXT`, and topics left out were named.
- **C29.** With no one to ask, two topics that can be resumed separately got one checkpoint each.
- **C30.** A mission plan was saved by this skill, not handed to another command.
- **C26.** A checkpoint that carries on from a finished one has a new slug and holds that one's settled
  decisions and dead ends.
- **C36.** The checkpoint of work done in a worktree records that worktree's branch.
