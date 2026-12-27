---
'repobuddy': patch
---

Fix `checkpoint write` crashing with `EAGAIN`, and saving nothing, when its piped input arrived after the command started. `check-format.mjs` and the `gh-api-guard.mjs` hook no longer fail on a non-blocking pipe either.
