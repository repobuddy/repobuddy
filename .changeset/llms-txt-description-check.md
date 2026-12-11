---
"repobuddy": patch
---

Add a consistency check to the `llms-txt` skill: its generator guidance now has the generator fail when a skill's `SKILL.md` description, its docs page description, and its `llms.txt` line differ. The repobuddy website generator is the reference case.
