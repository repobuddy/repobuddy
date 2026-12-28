---
'repobuddy': minor
---

Add `--keep-branch` to `buddy checkpoint write`: it keeps the branch and commit of the checkpoint it replaces. `checkpoint save` passes it when it updates a checkpoint whose branch the session did not work on, so a later resume continues on the right branch.
