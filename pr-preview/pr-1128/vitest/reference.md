# Reference

> Every preset, config export, and setup file in @repobuddy/vitest.

| Name | Purpose |
| --- | --- |
| [`nodeTestPreset()`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1128/vitest/reference/node-test-preset/) | Vite plugin that configures Vitest for Node.js or a simulated DOM |
| [`browserTestPreset()`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1128/vitest/reference/browser-test-preset/) | Vite plugin that configures Vitest browser mode with Playwright |
| [`buddyConfigDefaults`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1128/vitest/reference/buddy-config-defaults/) | The globs and `test` settings both presets use |
| [`mergeConfig()`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1128/vitest/reference/merge-config/) | Vitest's `mergeConfig`, typed to return `base & overrides` |
| [`@repobuddy/vitest/setup/order`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1128/vitest/reference/setup-order/) | Setup file that adds `expect.order` |
| [`@repobuddy/vitest/setup/git`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1128/vitest/reference/setup-git/) | Setup file that isolates git calls from the developer's config |
| [`@repobuddy/vitest/setup/browser`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1128/vitest/reference/setup-browser/) | Setup file `browserTestPreset()` adds: reports the time zone as `GMT` |
| [Entry points](https://repobuddy.github.io/repobuddy/pr-preview/pr-1128/vitest/reference/entry-points/) | Every import path and what it exports |
| [Test file names](https://repobuddy.github.io/repobuddy/pr-preview/pr-1128/vitest/reference/test-file-names/) | Which file names each preset runs, and the exact globs |
