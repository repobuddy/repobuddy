---
'repobuddy': patch
---

Regenerate the CLI forwarders with universal-plugin 0.24.2. Their `npx` fallback now passes `--prefix=<forwarder folder>`, so it no longer fails with `<bin>: not found` from the root of a pnpm workspace that has the package as a nested dependency.
