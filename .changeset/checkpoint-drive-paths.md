---
'repobuddy': patch
---

`checkpoint commit` now rejects Windows drive paths written with forward slashes, such as `D:/work/repo`, just as it rejects `D:\work\repo`. HTTPS links still pass.
