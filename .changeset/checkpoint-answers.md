---
'repobuddy': minor
---

The `checkpoint` command now decides what the facts can decide and prints the question to ask. New `bare`, `consolidate` and `handoff` subcommands; `resume` needs no name, finds a checkpoint of another repository, moves to the worktree that has the branch, and asks about shared names and completed checkpoints. For another repository it gives the command for a fresh session first, then the in-session move.
