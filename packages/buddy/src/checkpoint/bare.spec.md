---
tests:
  - bare.spec.ts
metadata:
  ail: "1.0"
  ail.implements.checkpoint: ../../.agents/spec/checkpoint/bare/spec.md
  ail.imports.bare: ./bare.ts
---

# bare: what a call with nothing else asked means

## Intent

Takes the agent's judgment of its session, reads the checkpoints, and answers `resume`, `save`, `reply` or `wrap-up`. It writes nothing.

## Decision graph

```mermaid
flowchart TD
  P([call])
  P -->|E1: the session alone| o1[holds]
  P -->|E3: something to list| o3[holds]
  P -->|E8: nothing unfinished| o8[holds]
  P -->|E7: output| o7[holds]
```

- **E1** (derived) a fresh session answers `resume`; otherwise unsaved work answers `save`; neither reads a checkpoint.
  <!-- ail sdd.from: bare -->
- **E3** (derived) otherwise, with an unfinished checkpoint of its own, or in a repository with an unfinished checkpoint or plan file, it answers `reply`: the lines to hand back, opening none, which say to clear the session with `/clear` and list its own first, then the rest of the repository's, each with its title, its next action and the line that resumes it, by path when it is filed where this folder does not look, and end with the line that wraps the session up.
  <!-- ail sdd.from: bare -->
- **E8** (derived) otherwise it answers `wrap-up`, outside a repository whatever other sessions filed there.
  <!-- ail sdd.from: bare -->
- **E7** (derived) it prints `do:`, then the steps.
  <!-- ail sdd.from: bare -->
