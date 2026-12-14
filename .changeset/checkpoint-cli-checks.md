---
"repobuddy": minor
---

`checkpoint`: the CLI now runs the checks the skill ran by hand. `checkpoint resume <slug|path>` prints one verdict (continue here, `Branch <branch> is checked out at <path>.`, the branch not checked out, commits since the checkpoint with their `git log` range, an open `depends-on`, a missing `## Not in git` item, or a session that may still hold it) and writes the `resumed:` marker only on continue. `checkpoint delete <slug>` removes every copy and `git rm`s a committed one. `checkpoint write` sets `repo`, `branch`, `commit`, `created` and `updated` itself, and refuses to overwrite a checkpoint another session resumed since.
