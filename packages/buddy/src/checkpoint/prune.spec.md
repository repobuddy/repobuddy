---
tests:
  - prune.spec.ts
metadata:
  ail: "1.0"
  ail.implements.checkpoint: ../../.agents/spec/checkpoint/spec.md
  ail.imports.prune: ./prune.ts
  ail.imports.merged: ./merged.ts
---

# prune: list the finished checkpoints, and delete the completed ones

## Intent

Lists the completed checkpoints and the unmarked ones whose branch is merged, and deletes the completed ones when told to. The only place that decides what pruning may delete.

## Decision graph

```mermaid
flowchart TD
  P([call])
  P -->|E1: nothing without yes| o1[holds]
  P -->|E2: which are deleted| o2[holds]
  P -->|E3: a committed copy| o3[holds]
  P -->|E4: a merged branch| o4[holds]
  P -->|E5: never merged| o5[holds]
  P -->|E6: no host| o6[holds]
```

- **E1** (derived) without `yes`, or with a dry run, nothing is deleted.
  <!-- ail sdd.from: prune -->
- **E2** (derived) it deletes every copy of each completed checkpoint, or of those named; a named one that is not completed aborts the whole run before anything is deleted.
  <!-- ail sdd.from: prune -->
- **E3** (derived) a committed copy's deletion is left unstaged.
  <!-- ail sdd.from: prune -->
- **E4** (derived) an unmarked checkpoint is reported as merged when its branch, or its recorded commit once the branch is gone, came into the default branch through a merge commit or would leave it unchanged when merged, or when a GitHub remote has a merged pull request of the same repository for the branch, merged after the checkpoint was created and holding all the branch holds.
  <!-- ail sdd.from: prune, merged -->
- **E5** (derived) a branch with no commit of its own, the default branch, and `none` are not merged.
  <!-- ail sdd.from: merged -->
- **E6** (derived) when the host cannot be asked, the result says so.
  <!-- ail sdd.from: prune, merged -->
