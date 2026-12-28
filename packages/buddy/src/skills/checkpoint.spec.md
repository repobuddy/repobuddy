---
tests:
  - checkpoint.spec.ts
metadata:
  ail: "0.1"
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
  P -->|E5: session arguments| o5[holds]
  P -->|E6: what follows| o6[holds]
```

- **E1** (derived) the commands are `bare`, `list`, `resume`, `consolidate`, `handoff`, `write`, `delete`, `show`, `complete`, `prune`, `mark-resumed`, `commit` and `started`; an unknown command, flag or argument prints the usage and exits 2.
  <!-- ail sdd.from: cli -->
- **E2** (derived) it exits 1 for a path in no repository, a leak, or a resume by another session, and 2 for a text, slug or checkpoint the format does not allow.
  <!-- ail sdd.from: cli -->
- **E3** (derived) `write` reads the checkpoint from standard input and prints the path written.
  <!-- ail sdd.from: cli -->
- **E4** (derived) `list`, `resume` and `prune` print text, or JSON with `--json`.
  <!-- ail sdd.from: cli -->
- **E5** (derived) `resume` takes no target or one, and requires `--harness` and `--session`; `handoff` takes a slug and a repository root, and requires `--harness`.
  <!-- ail sdd.from: cli -->
- **E6** (derived) `show` prints `path:`, a blank line and the text, once for each file answered; `complete --ask-delete` also prints the question whether to delete the checkpoint.
  <!-- ail sdd.from: cli -->
