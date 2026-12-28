---
"repobuddy": minor
---

A bare `/checkpoint` now takes the one action that fits the session. A new session resumes, and is offered the checkpoints elsewhere when there is none here. A session with work saves what is not saved yet, lists its unfinished checkpoints and asks you to `/clear` before resuming one, or, with nothing unfinished, runs `wrap-up`. It never shows the help or asks about deleting checkpoints. `checkpoint bare` answers `resume`, `save`, `reply` or `wrap-up`.
