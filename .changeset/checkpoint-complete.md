---
'repobuddy': minor
---

The checkpoint script has a `complete` command that marks a checkpoint `status: completed` and keeps the file. `list` shows the mark, `resume` asks before reopening a completed checkpoint, and a completed one no longer blocks its dependents.
