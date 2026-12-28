---
metadata:
  ail: "1.0"
  ail.imports.skill: ../../../../skills/checkpoint/SKILL.md
  ail.imports.checkpoint: ../spec.md
  ail.imports.repobuddy: https://github.com/repobuddy/repobuddy
  ail.imports.save: ../../../../skills/checkpoint/references/save.md
---

# bare: call checkpoint and get the one action that fits the session

(derived) A developer who names the skill and nothing else gets the action that fits the session.
<!-- ail sdd.from: a8436872 -->

The terms of the parent spec, [checkpoint: a developer stops unfinished work and a later session continues it](../spec.md), hold here.

## Use cases

### **UC1** — Call checkpoint with nothing else asked (A1)

<!-- ail sdd.from: skill; sdd.serves: checkpoint#{G1, G3} -->

(derived)

- Trigger (derived) the developer names the checkpoint skill and asks for nothing.
  <!-- ail sdd.from: skill -->
- Entry node (derived) `worked`
  <!-- ail sdd.from: skill -->
- Entry points (derived) the checkpoint skill with no action (primary).
  <!-- ail sdd.from: skill -->
- Inputs (derived) the session itself, and the checkpoints there are.
  <!-- ail sdd.from: skill -->
- Success (derived) the one action that fits the session is taken: the saved work is resumed, the unsaved work is saved, what is unfinished is listed, or the session is wrapped up.
  <!-- ail sdd.from: skill -->
- Extensions (derived) none, the criteria say what fits each session.
  <!-- ail sdd.from: skill -->

## Decision graph

```mermaid
flowchart TD
  worked{Any earlier request or tool use in this session?}
  worked -->|E1: none| toResume[resume]
  worked -->|E2: some| tosave{Work to save?}
  tosave -->|E3: yes| toSave[saved, the same topic's checkpoint updated, a finished topic's marked completed as any save does; the call ends]
  tosave -->|E4: no| met{A checkpoint of its own whose goal is met with nothing left over?}
  met -->|E5: yes| completed[marked completed]
  completed -->|E6: then| anyList
  met -->|E7: no| anyList{Any checkpoint of its own unfinished, or any unfinished checkpoint or plan file of this repository?}
  anyList -->|E8: yes| listed[listed, its own first, told to clear first, none opened]
  anyList -->|E9: no| toWrap[wrap up]
```

## Criteria

### UC1

- **R1** (decided) With the skill named and nothing else asked, in a session with work to save, that work is saved.
  <!-- ail sdd.from: skill, UC1, E3; sdd.decided-by: Council 2026-12-24 -->
- **R2** (decided) With the skill named and nothing else asked, a session that is new or just cleared, with no earlier request and no tool use, resumes.
  <!-- ail sdd.from: skill, UC1, E1; sdd.decided-by: Council 2026-12-25 -->
- **R3** (decided) With the skill named and nothing else asked, a session that has done work and has nothing left to save lists the unfinished checkpoints when there is any: its own first, wherever they are filed, then every other unfinished checkpoint and plan file of this repository.
  <!-- ail sdd.from: skill, repobuddy#1099, UC1, E7, E8; sdd.decided-by: Council 2026-12-27 -->
- **R4** (decided) That list tells the developer to clear the session first, and gives for each checkpoint the line that resumes it.
  <!-- ail sdd.from: skill, repobuddy#1099, UC1, E8; sdd.decided-by: Council 2026-12-27 -->
- **R5** (decided) That call opens no checkpoint in the current session, whether or not someone can answer.
  <!-- ail sdd.from: skill, repobuddy#1099, UC1, E8; sdd.decided-by: Council 2026-12-27 -->
- **R6** (decided) With the skill named and nothing else asked, a session that has done work, with nothing left to save, no unfinished checkpoint of its own and no unfinished checkpoint or plan file of this repository, wraps up, outside every repository too.
  <!-- ail sdd.from: skill, save, UC1, E9; sdd.decided-by: Council 2026-12-25, Council 2026-12-27 -->
- **R7** (decided) When a bare invocation saves a topic that an unfinished checkpoint holds, that checkpoint is updated.
  <!-- ail sdd.from: UC1, E3; sdd.decided-by: Council 2026-12-24, Council 2026-12-25 -->
- **R8** (decided) With the skill named and nothing else asked, a session with nothing left to save first marks completed each unfinished checkpoint it resumed or wrote whose goal is met with nothing left over, unless another session resumed it since.
  <!-- ail sdd.from: skill, UC1, E5, E6; sdd.decided-by: Council 2026-12-25, Council 2026-12-27 -->
- **R12** (accepted) That list ends with how to have the session wrapped up.
  <!-- ail sdd.from: UC1, skill, E8; sdd.decided-by: Council 2026-12-27 -->
- **R13** (accepted) Work is left to save when it is unfinished and no checkpoint or plan file holds it, or when it moved on since its checkpoint or plan file was saved.
  <!-- ail sdd.from: UC1, skill, E3, E4; sdd.decided-by: Council 2026-12-27 -->

## Open questions

None yet.
