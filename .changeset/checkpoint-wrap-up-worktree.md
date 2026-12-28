---
'repobuddy': patch
---

`checkpoint wrap-up` keeps the worktree the session is in and gives the command that removes it later. An agent the session started counts as its own: its session is closed and its worktree removed once the work has landed.
