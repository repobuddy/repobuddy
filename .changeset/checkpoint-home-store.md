---
'repobuddy': minor
---

`checkpoint` now keeps every checkpoint in your home folder, under `~/.agents/repobuddy/checkpoints/<repo key>/`, so it survives deleting or re-cloning the repository. The key is the `origin` remote's host and path, or `local/<folder>-<hash>` without one. `checkpoint list --all` lists every repository's checkpoints. Checkpoints in `<common git dir>/repobuddy/checkpoints/` are still read, and `save` moves them.
