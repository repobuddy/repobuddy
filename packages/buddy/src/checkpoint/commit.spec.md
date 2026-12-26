---
tests:
  - commit.spec.ts
metadata:
  ail: "1.0"
  ail.implements.checkpoint: ../../.agents/spec/checkpoint/spec.md
  ail.imports.commit: ./commit.ts
---

# commit: commit copies of checkpoints in the checkout

## Intent

Copies each named checkpoint from the store or an older place to the checkout's `.agents/repobuddy/checkpoints/`, checks for leaks, and commits only those paths.

## Decision graph

```mermaid
flowchart TD
  P([call])
  P -->|E1: a leak| o1[holds]
  P -->|E2: what is committed| o2[holds]
  P -->|E3: the message| o3[holds]
```

- **E1** (derived) a line with a `/home/`, `/Users/` or drive-letter path, the home folder, the user name or the host name stops the commit, unless an allowed word is the user or host name; nothing is copied.
  <!-- ail sdd.from: commit -->
- **E2** (derived) the copies are added with force, and the commit holds only them and the dropped copies.
  <!-- ail sdd.from: commit -->
- **E3** (derived) the message is the one given, or `docs: checkpoint <slugs>`, or `docs: drop checkpoint <slugs>` with drops alone; an empty one, no slug, or a slug with no checkpoint is refused.
  <!-- ail sdd.from: commit -->
