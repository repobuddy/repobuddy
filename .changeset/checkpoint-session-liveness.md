---
'repobuddy': patch
---

`checkpoint list` now reads a Claude Code `resumed:` marker as alive only while its process still runs the recorded session. After `/clear` or `/resume` starts another session in that process, the marker reads as dead; when `~/.claude/sessions/<pid>.json` is missing, unreadable, or has no `sessionId`, it reads as unknown.
