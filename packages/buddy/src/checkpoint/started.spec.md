---
tests:
  - started.spec.ts
metadata:
  ail: "1.0"
  ail.implements.checkpoint: ../../.agents/spec/checkpoint/spec.md
  ail.imports.started: ./started.ts
---

# started: what one session started

## Intent

Lists what a session started, read from Claude Code's transcript on disk, its subagents' included. The list holds candidates for the caller to check, and says when it may miss something. It writes nothing.

## Decision graph

```mermaid
flowchart TD
  P([call])
  P -->|E1: a transcript| o1[holds]
  P -->|E2: no transcript| o2[holds]
```

- **E1** (derived) each tool call that starts something is listed once: a shell command that starts something: `gh pr create`, `merge` or `ready`, `gh issue create`, `gh release create`, `npm`, `pnpm` or `yarn publish`, `gh workflow run`, `gh run rerun`, `git push`, `git worktree add`, a `git switch`, `checkout` or `branch` that makes a branch, `git stash` that saves, `git tag <name>`, `nohup`, `docker run -d` or `up -d`, `tmux new`, a trailing `&`, and `mktemp`; a background command, schedule, monitor or subagent; a file written in a temporary folder. It carries the address the call printed and whether it reported an error. The text says to read each one's state now, and for each kind present when it is done.
  <!-- ail sdd.from: started -->
- **E2** (derived) with no session id or no transcript the list is empty and partial; a line that cannot be read makes it partial. A partial text says why, and to look in git and the git host and tell the user.
  <!-- ail sdd.from: started -->
