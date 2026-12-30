---
"@repobuddy/vitest": minor
---

Add the `@repobuddy/vitest/setup/git` setup file, so git calls made by tests behave the same on every machine.

List it in `test.setupFiles`. Git then ignores the developer's global and system config and any inherited `GIT_*` variables, never opens an editor, commits as a test identity, and creates repositories on `main`.
