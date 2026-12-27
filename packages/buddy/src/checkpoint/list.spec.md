---
tests:
  - list.spec.ts
  - answer.spec.ts
metadata:
  ail: "1.0"
  ail.implements.checkpoint: ../../.agents/spec/checkpoint/spec.md
  ail.imports.list: ./list.ts
---

# list: every checkpoint a command can see, as rows

## Intent

Reads the store, the older places and the plan files, and answers one row for each checkpoint, for `list` and for every command that looks a slug up. It writes nothing.

## Decision graph

```mermaid
flowchart TD
  P([call])
  P -->|E1: which folders| o1[holds]
  P -->|E2: a path outside a repository or all| o2[holds]
  P -->|E3: one slug twice| o3[holds]
  P -->|E4: order| o4[holds]
  P -->|E5: completed or waiting| o5[holds]
  P -->|E6: the branch| o6[holds]
  P -->|E7: the resume mark| o7[holds]
  P -->|E8: a plan file| o8[holds]
  P -->|E9: outside a repository| o9[holds]
  P -->|E10: others| o10[holds]
```

- **E1** (derived) in a repository, or given a path in one, it reads the store folder of the key, the common git dir's `repobuddy/checkpoints/`, the checkout's `.agents/repobuddy/checkpoints/`, and the files in the store's root whose `repo:` names the repository (with a host, `<host>/<path>`, on that host only; bare, the origin `owner/name` on any host), the main checkout's folder name, or this checkout's folder name; outside one, only the root.
  <!-- ail sdd.from: list -->
- **E2** (derived) a given path that is in no repository throws, and `--all` adds every other key's folder and the rest of the root.
  <!-- ail sdd.from: list -->
- **E3** (derived) a slug in several folders of one repository is one row, from the copy with the newest `updated`, a tie going to the store, then the common git dir, the checkout, the root; the others are listed as older copies.
  <!-- ail sdd.from: list -->
- **E4** (derived) rows are ordered newest `updated` first, then by slug.
  <!-- ail sdd.from: list -->
- **E5** (derived) a row is completed when its `status` is `completed`, and waits on each `depends-on` slug that has a checkpoint of the same group that is not completed.
  <!-- ail sdd.from: list -->
- **E6** (derived) its branch is reported as `here`, another worktree's path, or not checked out; a branch `none`, another key's row, and a listing outside a repository report nothing.
  <!-- ail sdd.from: list -->
- **E7** (derived) a `resumed:` block reads `alive` only when its pid runs the harness's process, the one recorded, and the harness says that process runs the recorded session; `dead` when the process is gone, is another program, is another process, or runs another session, where another process is another `start-id`, or, without one on both sides, another `started` time while the harness does not say the pid runs the recorded session; otherwise `unknown`, a committed marker included.
  <!-- ail sdd.from: list -->
- **E8** (derived) a `.plan.md` file of `.cursor/plans/` or `.agents/plans/` is a row of kind `plan` while a todo is neither `completed` nor `cancelled` and the plan's `status` does not end it, dated by the file's modification time.
  <!-- ail sdd.from: list -->
- **E9** (derived) outside a repository without `--all` or `--others`, it also reports the repositories up to 3 folders below the current one that have checkpoints in the store or their common git dir, each checkpoint with when it was completed, skipping hidden folders and `node_modules`, once per common git dir, reading at most 5000 folders.
  <!-- ail sdd.from: list -->
- **E10** (derived) `--others` reads what `--all` reads and, in a repository, keeps only the checkpoints that are not its own, without plan files.
  <!-- ail sdd.from: list -->
