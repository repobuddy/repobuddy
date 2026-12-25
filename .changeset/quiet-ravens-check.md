---
'repobuddy': patch
---

`buddy checkpoint` no longer takes a checkpoint for one of a same-named repository on another host. `repo:` now records the host, such as `github.com/acme/app`, and a checkpoint with a host matches only that host. An older one that records only `owner/name` still matches by name, and gains the host when it is next written.
