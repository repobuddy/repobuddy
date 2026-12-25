---
tests:
  - checkpoint.spec.ts
metadata:
  ail: "1.0"
  ail.implements.checkpoint: ../../.agents/spec/checkpoint/spec.md
  ail.imports.cli: ./checkpoint.ts
---

# checkpoint command: the arguments, output and exit codes of the file work

## Intent

The command line of the checkpoint file work, run as `buddy checkpoint` and by the skill's script. It reads arguments, calls one module, and prints.

## Decision graph

```mermaid
flowchart TD
  P([call])
  P -->|E1: the commands| o1[holds]
  P -->|E2: exit codes| o2[holds]
  P -->|E3: write input| o3[holds]
  P -->|E4: output form| o4[holds]
```

- **E1** (induced) the commands are `list`, `resume`, `write`, `delete`, `show`, `complete`, `prune`, `mark-resumed` and `commit`; an unknown command, flag or argument prints the usage and exits 2.
  <!-- ail sdd.from: cli -->
- **E2** (induced) it exits 1 for a path in no repository, a leak, or a resume by another session, and 2 for a text, slug or checkpoint the format does not allow.
  <!-- ail sdd.from: cli -->
- **E3** (induced) `write` reads the checkpoint from standard input and prints the path written.
  <!-- ail sdd.from: cli -->
- **E4** (induced) `list`, `resume` and `prune` print text, or JSON with `--json`.
  <!-- ail sdd.from: cli -->
