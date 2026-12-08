---
'repobuddy': minor
---

`review-api` audit briefs now load `delegation.contract` from cyber-agentkit and put its version line and `## Delegatee` section into the brief, and check each report with `reference check-report`. The repobuddy-owned `references/worker.contract.md` is removed. The `epic` Handoff and `issue --as-prompt` prompts, which moved to the `project-tracker` plugin, load it there as of `@cyber-uni/project-tracker` 0.2.0.
