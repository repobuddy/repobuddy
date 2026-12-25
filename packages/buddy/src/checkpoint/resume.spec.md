---
tests:
  - resume.spec.ts
metadata:
  ail: "1.0"
  ail.implements.checkpoint: ../../.agents/spec/checkpoint/spec.md
  ail.imports.resume: ./resume.ts
---

# resume: check one checkpoint against the checkout and answer one verdict

## Intent

Finds the checkpoint as `list` does, runs the checks in order, answers the first finding's verdict, and marks the file resumed only on `continue`.

## Decision graph

```mermaid
flowchart TD
  P([call])
  P -->|E1: no checkpoint| o1[holds]
  P -->|E2: a stop| o2[holds]
  P -->|E3: findings in order| o3[holds]
  P -->|E4: items not in git| o4[holds]
  P -->|E5: when it marks| o5[holds]
```

- **E1** (induced) a slug or path with no checkpoint answers `not-found`, naming the repositories below the current folder that hold it.
  <!-- ail sdd.from: resume -->
- **E2** (induced) another repository's checkpoint answers `other-repo`; a branch held by another worktree `checked-out-elsewhere`, with the line `Branch <branch> is checked out at <path>.`; a branch no worktree holds `not-checked-out`, with `Branch <branch> is not checked out in any worktree of this repo.`; these stops, with `not-found`, cannot be confirmed past.
  <!-- ail sdd.from: resume -->
- **E3** (induced) after no stop it collects `in-use`, `completed`, `depends-on`, `commits-since`, with the range `<commit>..HEAD` or a history rewritten, and `missing-not-in-git`, in that order.
  <!-- ail sdd.from: resume -->
- **E4** (induced) a `## Not in git` line in `git status --short` form whose path `git status` does not list is missing; any other line is left to check by hand.
  <!-- ail sdd.from: resume -->
- **E5** (induced) it marks the file and answers `continue` when there is no finding, or when confirmed and no finding stops.
  <!-- ail sdd.from: resume -->
