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
- Success (derived) the one action that fits the session is taken or offered: resume, save, finish, list, delete completed checkpoints, or help.
  <!-- ail sdd.from: skill -->
- Extensions (derived) none, the criteria say what fits each session.
  <!-- ail sdd.from: skill -->

## Criteria

### UC1

- **R1** (decided) With the skill named and nothing else asked, in a session with work to save, that work is saved.
  <!-- ail sdd.from: skill, UC1; sdd.decided-by: Council 2026-12-24 -->
- **R2** (decided) With the skill named and nothing else asked, a session that is new or just cleared, with no earlier request and no tool use, resumes.
  <!-- ail sdd.from: skill, UC1; sdd.decided-by: Council 2026-12-25 -->
- **R3** (decided) With the skill named and nothing else asked, a session that has done work, with no work left to save, that did not stay on the goal of the one unfinished checkpoint it resumed or wrote, lists the unfinished checkpoints when there is any: its own first, wherever they are filed, then every other unfinished checkpoint and plan file of this repository.
  <!-- ail sdd.from: skill, repobuddy#1099, UC1; sdd.decided-by: Council 2026-12-27 -->
- **R4** (decided) That list tells the developer to clear the session first, and gives for each checkpoint the line that resumes it.
  <!-- ail sdd.from: skill, repobuddy#1099, UC1; sdd.decided-by: Council 2026-12-27 -->
- **R5** (decided) That call opens no checkpoint in the current session, whether or not someone can answer.
  <!-- ail sdd.from: skill, repobuddy#1099, UC1; sdd.decided-by: Council 2026-12-27 -->
- **R6** (decided) With the skill named and nothing else asked, a session in a repository that has done work, with no work left to save, no unfinished checkpoint that it resumed or wrote, and no checkpoint and no unfinished plan file of this repository, is told there is nothing to save and, when there is someone to answer, asked whether to see the checkpoints outside this repository.
  <!-- ail sdd.from: skill, save, UC1; sdd.decided-by: Council 2026-12-25, Council 2026-12-27 -->
- **R7** (decided) When a bare invocation saves a topic that an unfinished checkpoint holds, that checkpoint is updated.
  <!-- ail sdd.from: UC1; sdd.decided-by: Council 2026-12-24, Council 2026-12-25 -->
- **R8** (decided) With the skill named and nothing else asked, a session with no work left to save that stayed on the goal of the one unfinished checkpoint it resumed or wrote saves that checkpoint, one filed for another repository too, which finishes it when nothing is left.
  <!-- ail sdd.from: skill, UC1; sdd.decided-by: Council 2026-12-25, Council 2026-12-27 -->
- **R9** (decided) With the skill named and nothing else asked, a session outside every repository that has done work, with no work to save and no unfinished checkpoint that it resumed or wrote, is shown the help.
  <!-- ail sdd.from: skill, UC1; sdd.decided-by: Council 2026-12-24, Council 2026-12-25 -->
- **R10** (decided) With the skill named and nothing else asked, a session in a repository that has done work, with no work left to save, no unfinished checkpoint that it resumed or wrote, and only completed checkpoints and no unfinished plan file of this repository left, asks the developer whether to delete them.
  <!-- ail sdd.from: skill, UC1; sdd.decided-by: Council 2026-12-24, Council 2026-12-25 -->
- **R11** (derived) With the skill named and nothing else asked, with only completed checkpoints left in the repository and no one to answer, the reply names them and nothing is deleted.
  <!-- ail sdd.from: skill, UC1 -->

## Open questions

None yet.
