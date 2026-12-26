---
tests:
  - answer.spec.ts
metadata:
  ail: "1.0"
  ail.implements.checkpoint: ../../.agents/spec/checkpoint/spec.md
  ail.imports.consolidate: ./consolidate.ts
---

# consolidate: put a checkpoint into the plan file of the same name

## Intent

Makes the plan file the one record of work a plan and a checkpoint both hold. It deletes nothing.

## Decision graph

```mermaid
flowchart TD
  P([call])
  P -->|E1: both needed| o1[holds]
  P -->|E2: decisions| o2[holds]
  P -->|E3: next action| o3[holds]
  P -->|E4: the checkpoint stays| o4[holds]
```

- **E1** (induced) without both an unfinished plan file and an unfinished checkpoint of the slug, it is refused.
  <!-- ail sdd.from: consolidate -->
- **E2** (induced) it adds to the plan the checkpoint's `## Settled decisions` and `## Dead ends` entries the plan lacks.
  <!-- ail sdd.from: consolidate -->
- **E3** (induced) the plan takes the checkpoint's `## NEXT`, in place of its own or after its title, only when the checkpoint has one and its `updated` is later than the plan file's modification time.
  <!-- ail sdd.from: consolidate -->
- **E4** (induced) it leaves the checkpoint, says where `## NEXT` came from, asks whether to delete it, keeping it when no one can answer, and says to go on with `resume` of the plan.
  <!-- ail sdd.from: consolidate -->
