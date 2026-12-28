---
tests:
  - write.spec.ts
metadata:
  ail: "0.1"
  ail.implements.checkpoint: ../../.agents/spec/checkpoint/spec.md
  ail.imports.write: ./write.ts
---

# write: write one checkpoint, and mark one resumed

## Intent

Writes the checkpoint text to the repository's store folder with the fields it can derive, and writes the `resumed:` block of a checkpoint or plan file.

## Decision graph

```mermaid
flowchart TD
  P([call])
  P -->|E1: a bad slug or text| o1[holds]
  P -->|E2: where it goes| o2[holds]
  P -->|E3: derived fields| o3[holds]
  P -->|E4: resumed elsewhere| o4[holds]
  P -->|E5: older copies| o5[holds]
  P -->|E6: continued slugs| o6[holds]
  P -->|E7: marking resumed| o7[holds]
```

- **E1** (derived) a slug that is not kebab-case, or a text without a front matter block, a `## NEXT` or a `## Not in git` section, is refused and nothing is written.
  <!-- ail sdd.from: write -->
- **E2** (derived) the file goes to the store folder of the current repository or of the one the path is in, or to the store's root with `--home` or outside a repository; a path in no repository is refused.
  <!-- ail sdd.from: write -->
- **E3** (derived) it sets `repo`, `branch`, `commit` from the checkout and `updated` to now, keeps `created` of the file it replaces, and removes `resumed:`, `status` and `completed`; with `--keep-branch` it keeps `branch` and `commit` of that file too.
  <!-- ail sdd.from: write -->
- **E4** (derived) when the replaced copy holds a `resumed:` block whose `at` is not the one given, it refuses unless forced; with `--keep-resumed` it keeps the block whose `at` is given.
  <!-- ail sdd.from: write -->
- **E5** (derived) copies of the slug in the common git dir and the store's root that name the repository are removed after the write.
  <!-- ail sdd.from: write -->
- **E6** (derived) each continued slug's `## Settled decisions` and `## Dead ends` entries the text lacks are merged in; continuing itself or a slug with no checkpoint is refused.
  <!-- ail sdd.from: write -->
- **E7** (derived) marking writes `resumed:` with `at`, `harness`, `session`, and `pid`, `started`, and on Linux `start-id` when known, replacing an older block; on a checkpoint it also removes `status` and `completed`, on a plan file it keeps them.
  <!-- ail sdd.from: write -->
