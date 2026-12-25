---
tests:
  - store.spec.ts
metadata:
  ail: "1.0"
  ail.implements.checkpoint: ../../.agents/spec/checkpoint/spec.md
  ail.imports.store: ./store.ts
---

# store: where checkpoints live and what a repository is called in it

## Intent

Answers the folders a checkpoint can be in and the key of a repository. It reads folder names only.

## Decision graph

```mermaid
flowchart TD
  P([call])
  P -->|E1: where the store is| o1[holds]
  P -->|E2: a server origin| o2[holds]
  P -->|E3: no server origin| o3[holds]
  P -->|E4: which keys exist| o4[holds]
```

- **E1** (induced) the store is `.agents/repobuddy/checkpoints/` under the home folder; a repository's folder in it is its key, one folder for each `/` part.
  <!-- ail sdd.from: store -->
- **E2** (induced) an `origin` on a server, as a URL with a scheme other than `file:` or as `[user@]host:path`, keys as `<host>/<path>` in lowercase, without user, password, port, trailing `/`, `.git`, or `.` and `..` parts, each part made a legal folder name.
  <!-- ail sdd.from: store -->
- **E3** (induced) with no such origin, the key is `local/<main checkout folder>-<first 8 hex digits of the SHA-256 of the main checkout's path>`; a one-letter host is read as a Windows drive, so a local path.
  <!-- ail sdd.from: store -->
- **E4** (induced) the keys of the store are the folders below its root that hold a `.md` file, sorted; the root itself is not one.
  <!-- ail sdd.from: store -->
