---
metadata:
  ail: "0.1"
  ail.imports.skill: ../../../../skills/checkpoint/SKILL.md
  ail.imports.wrap-up-ref: ../../../../skills/checkpoint/references/wrap-up.md
  ail.imports.complete-ref: ../../../../skills/checkpoint/references/complete.md
  ail.imports.started: ../../../../src/checkpoint/started.ts
  ail.imports.repobuddy: https://github.com/repobuddy/repobuddy
  ail.imports.checkpoint: ../spec.md
---

# wrap-up: learn whether a session can be closed

(decided) The developer is told whether the session can be closed, from what is true now, with what is left and who has to act.
<!-- ail sdd.from: repobuddy#1104; sdd.decided-by: Council 2026-12-26 -->

The terms of the parent project spec, [checkpoint: a developer stops unfinished work and a later session continues it](../spec.md), hold here.

## Use cases

### **UC9** — Ask whether the session can be closed (A1)

<!-- ail sdd.from: repobuddy#1104; sdd.decided-by: Council 2026-12-26; sdd.serves: checkpoint#G8 -->
(decided)

- Trigger (decided) the developer asks whether the work is done, the session can be closed, or anything is left.
  <!-- ail sdd.from: repobuddy#1104, skill; sdd.decided-by: Council 2026-12-26 -->
- Entry node (decided) `wrapAsk`
  <!-- ail sdd.from: wrap-up-ref; sdd.decided-by: Council 2026-12-26 -->
- Entry points (decided) the checkpoint skill's `wrap-up` (primary).
  <!-- ail sdd.from: skill; sdd.decided-by: Council 2026-12-26 -->
- Inputs (decided) none: the session itself.
  <!-- ail sdd.from: wrap-up-ref; sdd.decided-by: Council 2026-12-26 -->
- Success (decided) the developer is told yes or no, what is left, and who has to act, and what R221 lets it remove is cleared away.
  <!-- ail sdd.from: repobuddy#1104, wrap-up-ref; sdd.decided-by: Council 2026-12-26, Council 2026-12-27 -->
- Extensions:
  - **UC9.1** (decided) The harness keeps no readable transcript: the answer is given from the conversation, git and the git host, and called partial.
    <!-- ail sdd.from: wrap-up-ref, started; sdd.decided-by: Council 2026-12-26, Council 2026-12-27 -->
  - **UC9.2** (decided) Something is left: the developer is offered to have it finished or a checkpoint saved.
    <!-- ail sdd.from: wrap-up-ref; sdd.decided-by: Council 2026-12-26 -->

## Decision graph

```mermaid
flowchart TD
  wrapAsk{Anything left?}
  wrapAsk -->|E127: no| yes[yes, and the session is not closed]
  wrapAsk -->|E128: yes| no[no, what is left and who acts]
```

Building the list and tidying:

```mermaid
flowchart TD
  listed{Can the transcript be read?}
  listed -->|E129: yes| fromTranscript[listed from it and the conversation]
  listed -->|E130: no| partial[listed from the conversation, git and the git host, called partial]
  made{Made by this session, and work that landed or a file or process nothing needs?}
  made -->|E131: yes| removed[removed]
  made -->|E132: no, or it cannot be told| kept[kept and reported]
  removed -.->|E134: except the worktree this session is in| treeKept[kept, with the command that removes it later]
  removed -.->|E136: a branch this session has checked out| offBranch[switched off it first, then removed]
  asked{What was said?}
  asked -->|E133: done, close, left, or wrap up| toWrap[wrap up]
```

## Criteria

### UC9

- **R215** (decided) The first line of the answer says whether the session can be closed, yes or no.
  <!-- ail sdd.from: UC9, repobuddy#1104, wrap-up-ref, E127; sdd.decided-by: Council 2026-12-26 -->
- **R216** (decided) The answer is yes when, and only when, nothing of the session's is left: no unfinished work, unanswered question, or decision or finding held only in the conversation; what another session or person made does not count, unless the session was asked for work on it or promised it.
  <!-- ail sdd.from: UC9, repobuddy#1104, wrap-up-ref, E127, E128; sdd.decided-by: Council 2026-12-26, Council 2026-12-27 -->
- **R229** (derived) A remote branch whose work has merged is not left over: it may be mentioned, and does not turn a yes into a no.
  <!-- ail sdd.from: UC9, E127, wrap-up-ref -->
- **R217** (decided) What the session started is listed from the harness's transcript on disk, so that no pull request, issue, release, workflow run, push, worktree, branch, stash, tag, background process or temporary file recorded there as one of the commands or tool calls the [started code spec](../../../../src/checkpoint/started.spec.md) names is lost when the conversation is summarized, and what it promised is added from the conversation.
  <!-- ail sdd.from: UC9, repobuddy#1104, wrap-up-ref, E129, started; sdd.decided-by: Council 2026-12-26, Council 2026-12-27 -->
- **R218** (decided) Where no transcript can be read, the list is built from the conversation, git and the git host, and the developer is told the answer is partial and why.
  <!-- ail sdd.from: UC9, repobuddy#1104, wrap-up-ref, E130; sdd.decided-by: Council 2026-12-26, Council 2026-12-27 -->
- **R219** (decided) Each item's state is read from the system that holds it, and an item that cannot be checked counts as left.
  <!-- ail sdd.from: UC9, repobuddy#1104, wrap-up-ref, E127, E128; sdd.decided-by: Council 2026-12-26, Council 2026-12-27 -->
- **R230** (derived) A merged pull request, one that replaced the session's included, is followed to the runs it set off on the base branch, and a run that failed or has not finished counts as left.
  <!-- ail sdd.from: UC9, E128, wrap-up-ref -->
- **R220** (decided) A release counts as done only when the registry has the version.
  <!-- ail sdd.from: UC9, repobuddy#1104, wrap-up-ref, E128; sdd.decided-by: Council 2026-12-26 -->
- **R221** (decided) Only what the session made is removed: work once it has provably landed, and a temporary file it wrote or a process it started once nothing needs it.
  <!-- ail sdd.from: UC9, repobuddy#1104, wrap-up-ref, E131; sdd.decided-by: Council 2026-12-26, Council 2026-12-27 -->
- **R222** (decided) What the session did not make is left in place and reported.
  <!-- ail sdd.from: UC9, repobuddy#1104, wrap-up-ref, E132; sdd.decided-by: Council 2026-12-26, Council 2026-12-27 -->
- **R223** (decided) A decision or finding held only in the conversation is saved somewhere durable, asking first where others would see it, or is listed as left.
  <!-- ail sdd.from: UC9, repobuddy#1104, wrap-up-ref, E128; sdd.decided-by: Council 2026-12-26, Council 2026-12-27 -->
- **R224** (decided) Everything left is listed with who has to act.
  <!-- ail sdd.from: UC9, repobuddy#1104, wrap-up-ref, E128; sdd.decided-by: Council 2026-12-26 -->
- **R225** (decided) A no ends with an offer to finish an item or to save a checkpoint.
  <!-- ail sdd.from: UC9, repobuddy#1104, wrap-up-ref, E128; sdd.decided-by: Council 2026-12-26 -->
- **R226** (decided) The session is not closed.
  <!-- ail sdd.from: UC9, repobuddy#1104, wrap-up-ref, E127, E128; sdd.decided-by: Council 2026-12-26 -->
- **R227** (decided) "Wrap up", "are we done?", "can we close this session?" and "is anything left?" wrap up; "wrap up for now", "pause" and "let's stop here" save.
  <!-- ail sdd.from: UC9, repobuddy#1104, wrap-up-ref, E133, skill; sdd.decided-by: Council 2026-12-26 -->
- **R228** (decided) `wrap` names the same action as `wrap-up`.
  <!-- ail sdd.from: UC9, repobuddy#1104, wrap-up-ref, E133; sdd.decided-by: Council 2026-12-26 -->
- **R231** (derived) When the transcript can be read only in part, git and the git host are looked in too, and the developer is told the answer is partial and why.
  <!-- ail sdd.from: UC9, started, wrap-up-ref -->
- **R232** (derived) A checkpoint this session resumed or wrote, whose goal is met with nothing left over, is marked completed, waiting for the developer to agree when another session resumed it since.
  <!-- ail sdd.from: UC9, wrap-up-ref -->
- **R233** (decided) The worktree the session is in is not removed while the session is in it.
  <!-- ail sdd.from: UC9, wrap-up-ref, E134; sdd.decided-by: Council 2026-12-27 -->
- **R234** (decided) The worktree of an agent this session started counts as this session's own: once its work has landed, that agent's session is closed and the worktree removed.
  <!-- ail sdd.from: UC9, wrap-up-ref, E131; sdd.decided-by: Council 2026-12-27 -->
- **R235** (derived) The worktree the session is in, when it is this session's own and its work has landed, is kept, is reported with the command that removes it later, and does not turn a yes into a no.
  <!-- ail sdd.from: UC9, wrap-up-ref, E134, E127 -->
- **R236** (decided) A wrap-up switches off a merged branch the session made and has checked out, once nothing there is uncommitted or unpushed, to the default branch, or to no branch when another worktree has that one, and removes it.
  <!-- ail sdd.from: UC9, wrap-up-ref, E136; sdd.decided-by: Council 2026-12-27 -->
- **R237** (derived) A merged branch in this clone, or a worktree whose work has landed, that the session made and that holds nothing uncommitted or unpushed is removed, except the worktree the session is in; so are a temporary file it wrote and a process it started once nothing needs them.
  <!-- ail sdd.from: UC9, wrap-up-ref, E131, E134 -->
- **R238** (derived) What the session scheduled, left running in the background or set to watch, and the subagents it started, are listed from the transcript too.
  <!-- ail sdd.from: UC9, started, E129 -->

## Open questions

None yet.
