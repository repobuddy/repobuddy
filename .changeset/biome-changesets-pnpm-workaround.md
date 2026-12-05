---
'@repobuddy/biome': patch
---

The readme documents the `changeset version` failure under pnpm (`pnpm exec @biomejs/biome` is a package name, not a binary, in `@changesets/format`) and its workaround: set `"format": false` in `.changeset/config.json`.
