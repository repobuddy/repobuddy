---
"repobuddy": minor
---

`checkpoint list` and `checkpoint resume` treat an unfinished Cursor-style plan file as a checkpoint: `.cursor/plans/<slug>.plan.md` or `.agents/plans/<slug>.plan.md` with a todo that is not `completed`. The listing shows it with its todo count, first unfinished todo and `## NEXT` line, and `resume` opens it in place, writing no second copy. `save` on that plan's topic updates the plan's todos and `## NEXT` instead of writing a checkpoint.
