# Wrapping up: can this session be closed?

Trust only what you check now: the conversation records what was true then. This reports on your own session
and never closes it.

## 1. List what the session started or promised

```sh
node <this-skill-dir>/scripts/repobuddy.mjs checkpoint started
```

It reads the harness's transcript, which still holds what a summarized conversation dropped. Follow the lines it
prints. Add from the conversation what the user asked for, questions not yet answered, follow-ups named but not done,
and decisions and findings.

## 2. Check each one now

Read its state from the system that holds it: the git host, the package registry, the process table, the disk.
Fetch before judging a branch. Follow each item to where it takes effect: a merged pull request to the runs it set
off on the base branch, a release to the version on the registry, and a replaced item to what replaced it. A queued
merge or a running job is not done.

An item you cannot check counts as left. Say why.

What counts as left over is the list in [complete.md](complete.md#the-leftovers-pass), applied to the whole
session. A remote branch whose work has merged is not left over: mention it, but it never turns a yes into a
no. A checkpoint this session resumed or wrote, whose goal is now met, is completed as that file says.

## 3. Clean up

Remove only what this session made, and only once its work is proven landed: a merged branch or worktree with
nothing uncommitted or unpushed, a temporary file or folder the session wrote, a process it started that nothing
still needs. A squash or rebase merge counts when the pull request is merged and its head is the branch's tip.

An agent this session started counts as its own: once its work landed, close that agent's session, then remove its worktree.
Keep a worktree this session made and is in: git would remove it, and every later command here would fail. When its work
landed, give the command that removes it later; it does not make the answer no. A merged branch this session made and
has checked out goes too: switch to the default branch first, or detach when another worktree has it.

Leave everything else and report it, including what another session made and what you cannot tell apart from it.

## 4. Keep what closing would lose

A decision or finding that only this conversation holds goes somewhere durable: an issue, a commit or pull
request description, or the agent's memory. Save it there and say where. When the place is one others see, such
as an issue, ask first; until it is saved, it counts as left.

## 5. Report

Open the reply with `Yes, this session can be closed.` or `No, not yet.`, with no sentence or heading before it.
Say no when anything is left. Then list:

- **Left:** one bullet per item: what it is, its state, then `**Who acts:**` and a name: `me`, `you` (the user), or a
  person or system by name, never "someone". Every bullet ends with this field. An item you could not check is left
  too, and its field names who checks it.
- **Cleaned up:** what was removed.
- **Not touched:** leftovers seen that do not count as left, such as another session's or a merged remote branch.

Omit an empty list. With a no, end by offering to finish an item, or to save a checkpoint.

## Done when

Before reporting done, check each of these against the result. Report any that fails.

- **C37.** The reply's first line answers yes or no.
- **C38.** Each item the session started or promised appears with a state read in this run, or as unchecked with why.
- **C44.** Each merged pull request, one that replaced the session's included, was followed to the runs it set off on the
  base branch, and a run that failed or has not finished is listed as left.
- **C39.** A release is reported done only when the registry has the version.
- **C40.** Everything left, an unchecked item included, names who has to act, and a no ends with an offer to finish it or to save a checkpoint.
- **C41.** Nothing was removed that the session did not make, no work that was not proven landed, and no file or process still needed; the session is open.
- **C42.** Every decision or finding only the conversation held was saved somewhere durable, or listed as left.
