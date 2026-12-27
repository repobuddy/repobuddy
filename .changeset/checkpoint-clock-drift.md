---
'repobuddy': patch
---

Fix `checkpoint list` saying a running session has ended after the system clock moved, as on WSL2, which let another session resume the same checkpoint without warning. On Linux, a `resumed:` marker now records a `start-id` that does not depend on the clock; markers written earlier are still read.
