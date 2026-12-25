---
tests:
  - show.spec.ts
  - answer.spec.ts
metadata:
  ail: "1.0"
  ail.implements.checkpoint: ../../.agents/spec/checkpoint/spec.md
  ail.imports.show: ./show.ts
  ail.imports.pick: ./pick.ts
---

# show: the whole text of one checkpoint

## Intent

Answers one checkpoint's text and path, by slug or by path, or both when a plan file and a checkpoint share the slug. It writes nothing.

## Decision graph

```mermaid
flowchart TD
  P([call])
  P -->|E1: a slug| o1[holds]
  P -->|E2: a path| o2[holds]
```

- **E1** (induced) a slug is looked up in the listing: an unfinished plan file and an unfinished checkpoint of the name are both answered, the plan first; with a completed checkpoint the plan is answered; none is refused.
  <!-- ail sdd.from: show, pick -->
- **E2** (induced) a target with a path separator or ending `.md` is a path; a missing file, or a file not named `.plan.md` that is no checkpoint, is refused.
  <!-- ail sdd.from: show -->
