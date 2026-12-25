---
'repobuddy': minor
---

The checkpoint script has a `prune` command. It lists completed checkpoints, and unmarked ones whose branch is merged, and deletes only the completed ones, only with `--yes`. `--dry-run` deletes nothing.
