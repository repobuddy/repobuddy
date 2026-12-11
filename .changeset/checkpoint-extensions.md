---
"repobuddy": minor
---

`checkpoint`: `save` and `resume` load a `checkpoint.extensions` reference that another plugin extends at five points (`gather`, `sections`, `check`, `reload`, `offer`), so a plugin gets save and resume without a skill of its own that competes with this one. The contract for each point is documented.
