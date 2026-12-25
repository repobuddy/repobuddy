---
tests:
  - complete.spec.ts
metadata:
  ail: "1.0"
  ail.implements.checkpoint: ../../.agents/spec/checkpoint/spec.md
  ail.imports.complete: ./complete.ts
---

# complete: mark one checkpoint completed

## Intent

Writes `status: completed` and `completed:` into the copy `resume` would open, and keeps the file. It judges nothing about the work.

## Decision graph

```mermaid
flowchart TD
  P([call])
  P -->|E1: what it writes| o1[holds]
  P -->|E2: what it refuses| o2[holds]
```

- **E1** (induced) it writes the two fields, the time in UTC to the second, and removes `resumed:`.
  <!-- ail sdd.from: complete -->
- **E2** (induced) a slug with no checkpoint, a plan's slug included, is refused, and so is one another session resumed since, unless forced.
  <!-- ail sdd.from: complete -->
