---
"repobuddy": patch
---

`checkpoint write --keep-resumed` keeps the session's `resumed:` block. The checkpoint skill uses it when it rewrites a resumed checkpoint mid-session, so the checkpoint still shows it is in use instead of looking paused.
