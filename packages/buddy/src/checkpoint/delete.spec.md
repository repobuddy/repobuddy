---
tests:
  - delete.spec.ts
metadata:
  ail: "1.0"
  ail.implements.checkpoint: ../../.agents/spec/checkpoint/spec.md
  ail.imports.delete: ./delete.ts
---

# delete: remove every copy of one checkpoint

## Intent

Removes a slug's copies from the store folder, the common git dir, the checkout, and the store's root when that copy names the repository; outside a repository, the root's only.

## Decision graph

```mermaid
flowchart TD
  P([call])
  P -->|E1: a committed copy| o1[holds]
  P -->|E2: what it refuses| o2[holds]
```

- **E1** (induced) a committed copy is removed with `git rm`, or with a plain removal when asked to leave it unstaged.
  <!-- ail sdd.from: delete -->
- **E2** (induced) a slug that is not kebab-case, one with no copy, or a path in no repository is refused.
  <!-- ail sdd.from: delete -->
