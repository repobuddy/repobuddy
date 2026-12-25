---
tests:
  - answer.spec.ts
metadata:
  ail: "1.0"
  ail.implements.checkpoint: ../../.agents/spec/checkpoint/spec.md
  ail.imports.pick: ./pick.ts
---

# pick: what one name stands for, and the question to delete completed ones

## Intent

The rules `resume`, `show`, `bare` and `complete` share.

## Decision graph

```mermaid
flowchart TD
  P([call])
  P -->|E1: a shared name| o1[holds]
  P -->|E2: delete question| o2[holds]
```

- **E1** (induced) of a plan file and a checkpoint of one name, an unfinished checkpoint makes both be named and a completed one gives the plan; otherwise the one there is.
  <!-- ail sdd.from: pick -->
- **E2** (induced) the question names each slug, offers all, some or none for several, deletes nothing when no one can answer, and gives `prune --yes` with one `--only` per slug.
  <!-- ail sdd.from: pick -->
