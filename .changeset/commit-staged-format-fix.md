---
'repobuddy': patch
---

Fix the `commit` skill contradicting itself on staged work: a lint or format error in the staged files is now fixed with the repository's fix script, re-staged by name, and committed, instead of stopping to ask. Debug logging, churn, and a failed test, type-check, or build still stop the commit.
