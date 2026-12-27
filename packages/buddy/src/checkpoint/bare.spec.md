---
tests:
  - bare.spec.ts
metadata:
  ail: "1.0"
  ail.implements.checkpoint: ../../.agents/spec/checkpoint/spec.md
  ail.imports.bare: ./bare.ts
---

# bare: what a call with nothing else asked means

## Intent

Takes the agent's judgment of its session, reads the checkpoints, and answers `resume`, `save`, `reply`, `help` or `nothing to save`, with the question to ask. It writes nothing.

## Decision graph

```mermaid
flowchart TD
  P([call])
  P -->|E1: the session alone| o1[holds]
  P -->|E2: one of its own| o2[holds]
  P -->|E3: something to list| o3[holds]
  P -->|E4: outside a repository| o4[holds]
  P -->|E6: nothing unfinished| o6[holds]
  P -->|E7: output| o7[holds]
```

- **E1** (derived) a fresh session answers `resume`; otherwise unsaved work answers `save`; neither reads a checkpoint.
  <!-- ail sdd.from: bare -->
- **E2** (derived) when exactly one of the session's slugs is an unfinished checkpoint, in any repository's store, and the session did not stray, it answers `save` with that slug.
  <!-- ail sdd.from: bare -->
- **E3** (derived) otherwise, with an unfinished checkpoint of its own, or in a repository with an unfinished checkpoint or plan file, it answers `reply`: the lines to hand back, opening none, which say to clear the session with `/clear` and list its own first, then the rest of the repository's, each with its title, its next action and the line that resumes it, by path when it is filed where this folder does not look.
  <!-- ail sdd.from: bare -->
- **E4** (derived) outside a repository with none of its own, it answers `help` and asks also whether to show the checkpoints outside this folder, with `checkpoint list --others` on yes, and asking nothing when no one can answer.
  <!-- ail sdd.from: bare -->
- **E6** (derived) otherwise it answers `nothing to save`: with completed checkpoints it asks whether to delete them, deleting nothing without an answer; with none it offers the checkpoints outside this repository.
  <!-- ail sdd.from: bare -->
- **E7** (derived) it prints `do:`, with the slug when there is one, then `ask:`, `no one to ask:` and the steps.
  <!-- ail sdd.from: bare -->
