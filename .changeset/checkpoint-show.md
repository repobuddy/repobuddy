---
'repobuddy': minor
---

The checkpoint script has a `show <slug|path>` command that prints a whole checkpoint. The skill's `save`, `resume` and `prune` read checkpoints with it, so they work where the harness's file-read tool cannot reach the home store.
