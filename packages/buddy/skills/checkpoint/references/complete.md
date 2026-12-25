# Completing a finished checkpoint

A checkpoint is finished when every done criterion its `## Goal` states and every to-do (`## NEXT`,
`## Remaining steps`, `## Remaining topics`) is done. Check each against the repo, not the checkpoint's
own word. Age never makes one finished, and a merged branch alone does not either. A plan file is never
completed here: its todos' `status` says it.

Delete nothing here. A finished checkpoint is marked completed and kept; `<command> prune` deletes it
later.

## The leftovers pass

Read the whole checkpoint with the script, never a file-read tool: it may lie outside the working folder.

```sh
node <this-skill-dir>/scripts/repobuddy.mjs checkpoint show <slug> [<path in its home repo>]
```

Run this once. A leftover is any of:

- a criterion or to-do that the repo does not show done;
- an `## Open questions` item with no answer;
- a `## Not in git` item still there: an uncommitted change, a running process, a deployed preview;
- work not landed: an unpushed commit where the repo has a remote, or an open pull request for it;
- a follow-up the work promised or turned up that no issue or checkpoint holds;
- a settled decision or dead end that later work will need and that is recorded only here: say where it
  could go, such as a commit message, an ADR or an issue.

**Leftovers found:** name each one, ask the user what to do with it, and leave the checkpoint unmarked.
With no one to ask, keep it and report them.

**None found:** say that the pass found no leftovers, then mark it:

```sh
node <this-skill-dir>/scripts/repobuddy.mjs checkpoint complete <slug> [<path in its home repo>] [--resumed-at <at>]
```

Pass `--resumed-at` with the `at` this session's resume printed. Exit 1 says another session resumed the
file since: warn the user and ask before running it again with `--force`; with no one to ask, leave it.

Report that the checkpoint is marked completed and still on disk, and when it has a committed copy in
`.agents/repobuddy/checkpoints/`, that the copy stays until `prune` deletes it.
