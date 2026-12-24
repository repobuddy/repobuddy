---
'repobuddy': minor
---

The checkpoint skill marks a finished checkpoint completed instead of asking to delete it: it first looks once for leftovers, and keeps the checkpoint unmarked when it finds any. A new `prune [--dry-run]` subcommand deletes completed checkpoints after one confirmation.
