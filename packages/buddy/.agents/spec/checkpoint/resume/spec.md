---
metadata:
  ail: "0.1"
  ail.imports.resume-ref: ../../../../skills/checkpoint/references/resume.md
  ail.imports.extensions: ../../../../skills/checkpoint/references/checkpoint.extensions.default.md
  ail.imports.readme: ../../../../skills/checkpoint/README.md
  ail.imports.cli: ../../../../src/skills/checkpoint.ts
  ail.imports.list: ../../../../src/checkpoint/list.ts
  ail.imports.write: ../../../../src/checkpoint/write.ts
  ail.imports.resume: ../../../../src/checkpoint/resume.ts
  ail.imports.checkpoint: ../spec.md
  ail.imports.finish-spec: ../finish/spec.md
  ail.imports.skill: ../../../../skills/checkpoint/SKILL.md
  ail.imports.save: ../save/spec.md
---

# resume: continue saved work

(derived) The session sums up the work, takes the recorded next action, and keeps what was settled.
<!-- ail sdd.from: e856b89a -->

The terms of the parent project spec, [checkpoint: a developer stops unfinished work and a later session continues it](../spec.md), hold here.

## Use cases

### **UC2** — Continue saved work (A1, A2, A3)

<!-- ail sdd.from: resume-ref, resume; sdd.serves: checkpoint#{G1, G7, G5} -->
(derived)

- Trigger (derived) the developer asks to pick up saved work.
  <!-- ail sdd.from: resume-ref, resume -->
- Entry node (derived) `resumeAsk`
  <!-- ail sdd.from: resume-ref -->
- Entry points (derived) the checkpoint skill's `resume` (primary); the `buddy checkpoint resume` and `mark-resumed` commands, the second for a tool (A3).
  <!-- ail sdd.from: resume-ref, resume -->
- Inputs (derived) a checkpoint's name or file, another repository's path, or nothing.
  <!-- ail sdd.from: resume-ref, resume -->
- Success (derived) the session sums up the work, takes the recorded next action, and keeps what was settled.
  <!-- ail sdd.from: resume-ref, resume -->
- Extensions:
  - **UC2.1** (derived) There is no checkpoint to open: the developer is told, and nothing is reconstructed.
    <!-- ail sdd.from: resume-ref -->
  - **UC2.2** (decided) Several checkpoints could be meant: the developer picks one, and with no one to ask none is opened and all are listed.
    <!-- ail sdd.from: resume-ref; sdd.decided-by: Council 2026-12-25 -->
  - **UC2.3** (decided) The work belongs to another repository on this machine, or to a branch that no checkout holds: the session stops and says where to go. When another worktree holds the branch, the session moves there after an approval, or says how to get there.
    <!-- ail sdd.from: resume-ref, resume; sdd.decided-by: Council 2026-12-25 -->
  - **UC2.4** (derived) The checkpoint may be open in another session, is completed, waits on another topic, or no longer matches the checkout: the developer agrees before the work goes on.
    <!-- ail sdd.from: resume-ref, resume -->
  - **UC2.5** (decided) The work found is finished, or only completed checkpoints are left: the developer is asked whether to delete.
    <!-- ail sdd.from: resume-ref; sdd.decided-by: Council 2026-12-24 -->
  - **UC2.6** (decided) The session cannot tell whether the repository of the checkpoint is on this machine: it asks where it is, and with no one to answer resumes where the session is, with a note.
    <!-- ail sdd.from: resume-ref; sdd.decided-by: Council 2026-12-25 -->

## Decision graph

Resuming:

```mermaid
flowchart TD
  resumeAsk{Another repository's path given?}
  resumeAsk -->|E24: yes| listThere[its checkpoints listed, none opened]
  resumeAsk -->|E25: no| found{What can be opened?}
  found -->|E26: nothing| noneToOpen[said so, nothing reconstructed]
  noneToOpen -->|E121: no name was given, and someone can answer| lookOutside{See the checkpoints outside this repository?}
  lookOutside -->|E122: yes| outsideShown[those checkpoints shown]
  lookOutside -->|E123: no| nothingMore[nothing more]
  noneToOpen -->|E124: a name was given, or no one can answer| nothingMore
  found -->|E27: several| pick[developer picks one]
  found -->|E28: one| whose{Of this repository?}
  found -->|E113: an unfinished plan file and a completed checkpoint of one name| whose
  found -->|E89: an unfinished plan file and an unfinished checkpoint of one name| clash{Which does the developer want?}
  clash -->|E90: picks one| whose
  clash -->|E95: no one to ask| neither[neither opened, both named]
  clash -->|E91: accepts consolidating| consolidated{The plan file holds both. Delete the checkpoint?}
  consolidated -->|E96: yes| oneLeft[checkpoint deleted]
  oneLeft -->|E108: then| warned
  consolidated -->|E97: no| bothKept[checkpoint kept]
  bothKept -->|E109: then| warned
  found -->|E39: only completed ones| askDelete[developer asked whether to delete]
  pick -->|E65: picked| whose
  pick -->|E110: no one to ask| listedNone[none opened, all listed]
  whose -->|E29: another, on this machine| linesOut[one command to continue there, then the move of this session where the harness has one]
  whose -->|E92: another, not on this machine| noted[told which repository it belongs to]
  noted -->|E93: then| warned
  whose -->|E30: this one| branch{Its branch checked out here?}
  whose -->|E103: of no repository| warned
  whose -->|E104: cannot tell where| where{Where does the developer say it is?}
  where -->|E105: on this machine| linesOut
  where -->|E106: not on it| noted
  where -->|E107: no one to answer| noted
  branch -->|E31: elsewhere or nowhere| stopped[stopped, the branch named]
  stopped -->|E114: another worktree has it| canMove{Can the harness move the session?}
  canMove -->|E115: yes| approve{Developer approves the move?}
  canMove -->|E116: no| oneCommand[one command that resumes there]
  approve -->|E117: yes| moved[session moved there]
  moved -->|E118: then| found
  approve -->|E119: no, or no one to answer| notMoved[not moved]
  stopped -->|E120: an extension offers something| offered[offered beside the move]
  branch -->|E32: here| warned{Anything that needs agreement?}
  warned -->|E33: nothing| done{Goal found met during this resume?}
  warned -->|E72: commits already met the goal| done
  warned -->|E34: something else| agrees{Developer agrees?}
  warned -->|E70: it is completed and was opened by name| reopen{Developer reopens it?}
  reopen -->|E82: yes| others{Anything else that needs agreement?}
  others -->|E85: no| done
  others -->|E86: yes| agrees
  reopen -->|E83: no| askDelete
  agrees -->|E35: no| notResumed[not marked resumed]
  agrees -->|E36: yes| done
  done -->|E37: yes, a checkpoint with nothing left over| markDone[marked completed]
  done -->|E137: yes, a plan file with nothing left over| planDone[its to-dos marked completed, nothing deleted]
  markDone -->|E81: then| askDelete
  done -->|E71: yes, with something left over| owed[told what is left over and asked]
  done -->|E38: no| goOn[marked resumed and continued]
```

## Criteria

### UC2

- **R21** (derived) Resume given a name or a file opens that checkpoint, when nothing stops it, it is not of another repository on this machine, and, for a name, no unfinished plan file shares it.
  <!-- ail sdd.from: UC2, resume-ref, E25, E28 -->
- **R22** (derived) Given another repository's path, resume lists its checkpoints.
  <!-- ail sdd.from: UC2, resume-ref, E24 -->
- **R23** (derived) Outside a repository, a name held by a repository below the current folder is reported with that repository.
  <!-- ail sdd.from: UC2, resume, resume-ref -->
- **R24** (decided) A checkpoint of another repository that is on this machine is not resumed here, by a session outside every repository included.
  <!-- ail sdd.from: UC2, resume, E29; sdd.decided-by: Council 2026-12-25 -->
- **R25** (derived) When the branch of a checkpoint of this repository is checked out in another worktree, or in no checkout, the resume stops and names the branch, and the path that has it when one does.
  <!-- ail sdd.from: UC2, resume, readme, E31 -->
- **R26** (derived) A resume neither marks resumed nor works on a checkpoint whose resumed mark may belong to a live session until the developer agrees.
  <!-- ail sdd.from: UC2, resume, E34, E35, E36, E86 -->
- **R27** (derived) A recorded item the capability cannot check, such as a running process, is named for the session to check.
  <!-- ail sdd.from: UC2, resume -->
- **R28** (derived) A resumed mark is read as ended only when the capability can tell that its session is gone.
  <!-- ail sdd.from: UC2, list -->
- **R29** (derived) A resume that goes on marks the checkpoint with the session, the harness and the time.
  <!-- ail sdd.from: UC2, resume, write, E33, E36, E38, E85 -->
- **R30** (derived) A resume that opens a checkpoint replies first with a summary of at most six lines.
  <!-- ail sdd.from: UC2, resume-ref -->
- **R31** (derived) The resumed session takes the recorded next action, once each open question that blocks it is answered, unless commits already met the goal.
  <!-- ail sdd.from: UC2, resume-ref, E38 -->
- **R32** (derived) A command in a checkpoint that reaches outside the repository runs only after it was shown to the developer and the developer agreed.
  <!-- ail sdd.from: UC2, resume-ref -->
- **R33** (derived) No command a resume runs moves into another repository to continue there.
  <!-- ail sdd.from: UC2, resume-ref -->
- **R34** (derived) An unfinished plan file is resumed like a checkpoint.
  <!-- ail sdd.from: UC2, resume-ref, resume -->
- **R35** (derived) A committed checkpoint in the checkout can be resumed like one in the store.
  <!-- ail sdd.from: UC2, list, resume -->
- **R58** (derived) A step another plugin adds to resuming runs only for a topic it owns.
  <!-- ail sdd.from: UC2, extensions, resume-ref -->
- **R64** (derived) With no checkpoint to open, the developer is told so and no work is reconstructed.
  <!-- ail sdd.from: UC2, resume-ref, E26 -->
- **R65** (decided) For a checkpoint of another repository that is on this machine, however it was found, the reply gives the lines to continue it there.
  <!-- ail sdd.from: UC2, resume-ref, E29; sdd.decided-by: Council 2026-12-25, Council 2026-12-27 -->
- **R78** (derived) A resume loads what an extension for the topic returns as context.
  <!-- ail sdd.from: UC2, extensions -->
- **R83** (decided) When resume finds a checkpoint whose work is finished with nothing left over, the developer is asked whether to delete it.
  <!-- ail sdd.from: UC2, E37, E81; sdd.decided-by: Council 2026-12-24 -->
- **R84** (decided) When resume given no name finds only completed checkpoints and no unfinished plan file, the developer is asked whether to delete them.
  <!-- ail sdd.from: UC2, E39; sdd.decided-by: Council 2026-12-24, Council 2026-12-27 -->
- **R112** (derived) Resume given nothing opens the only unfinished checkpoint or plan file.
  <!-- ail sdd.from: UC2, resume-ref, E28 -->
- **R113** (decided) Resume given nothing asks which one when several checkpoints or plan files are unfinished and someone can answer.
  <!-- ail sdd.from: UC2, resume-ref, E27, E65; sdd.decided-by: Council 2026-12-25, Council 2026-12-27 -->
- **R114** (derived) Given another repository's path, resume opens none of its checkpoints.
  <!-- ail sdd.from: UC2, resume-ref, E24 -->
- **R115** (derived) The reply that stops on the branch is worded one way for another worktree and another way for no checkout, the same in every run, so a tool can tell them apart.
  <!-- ail sdd.from: UC2, resume, readme, E31 -->
- **R116** (derived) A stop on a branch cannot be overridden.
  <!-- ail sdd.from: UC2, resume, readme, E31 -->
- **R117** (derived) A resume neither marks resumed nor works on a completed checkpoint until the developer agrees.
  <!-- ail sdd.from: UC2, resume, E70, E82, E83 -->
- **R118** (derived) A resume neither marks resumed nor works on a checkpoint that depends on an unfinished one until the developer agrees.
  <!-- ail sdd.from: UC2, resume, E34, E35, E86 -->
- **R119** (derived) A resume neither marks resumed nor works on a checkpoint whose branch has new or rewritten history until the developer agrees, unless the commits already met its goal.
  <!-- ail sdd.from: UC2, resume, E34, E35, E86 -->
- **R120** (derived) A resume neither marks resumed nor works on a checkpoint missing a recorded uncommitted change until the developer agrees.
  <!-- ail sdd.from: UC2, resume, E34, E35, E86 -->
- **R121** (derived) The opening summary of a resume gives the work and its goal, what is done, what is left, and the next step with any open question that blocks it.
  <!-- ail sdd.from: UC2, resume-ref -->
- **R122** (derived) A resumed session reopens a settled decision only on new evidence, and one the developer made only after asking the developer.
  <!-- ail sdd.from: UC2, resume-ref -->
- **R123** (derived) A resumed session does not retry a dead end without the condition it names.
  <!-- ail sdd.from: UC2, resume-ref -->
- **R124** (derived) A command in a checkpoint read from a copy committed to git runs only after it was shown to the developer and the developer agreed.
  <!-- ail sdd.from: UC2, resume-ref -->
- **R125** (derived) A resumed plan file stays the only record of its work.
  <!-- ail sdd.from: UC2, resume-ref, resume -->
- **R126** (derived) A blocking problem a resuming step reports stops the next action until the developer answers.
  <!-- ail sdd.from: UC2, extensions, resume-ref -->
- **R127** (derived) What a resuming step offers is shown to the developer and never taken.
  <!-- ail sdd.from: UC2, extensions, resume-ref -->
- **R128** (derived) A problem an extension marks as a note is reported without stopping the resume.
  <!-- ail sdd.from: UC2, extensions -->
- **R158** (derived) A resume that finds commits already met the goal goes on to finishing without taking the next action.
  <!-- ail sdd.from: UC2, resume-ref, E72 -->
- **R163** (decided) Resume marks a finished checkpoint completed before asking whether to delete it, waiting for the developer to agree when another session resumed it.
  <!-- ail sdd.from: UC2, resume-ref, E37, E81; sdd.decided-by: Council 2026-12-24, Council 2026-12-27 -->
- **R164** (decided) With something left over, resume does not ask whether to delete the checkpoint.
  <!-- ail sdd.from: UC2, resume-ref, E71; sdd.decided-by: Council 2026-12-24 -->
- **R165** (decided) A completed checkpoint opened by name, one that no unfinished plan file shares and no stop applies to, is offered for reopening before its deletion is asked about.
  <!-- ail sdd.from: UC2, resume-ref, E70, E82, E83; sdd.decided-by: Council 2026-12-24, Council 2026-12-25, Council 2026-12-27 -->
- **R166** (decided) The question whether to delete completed checkpoints offers to delete all of them at once.
  <!-- ail sdd.from: UC2, resume-ref, E39; sdd.decided-by: Council 2026-12-24 -->
- **R167** (decided) The question whether to delete completed checkpoints names each one and lets the developer delete only those picked.
  <!-- ail sdd.from: UC2, resume-ref, E39; sdd.decided-by: Council 2026-12-24 -->
- **R168** (decided) With no one to ask, the question whether to delete completed checkpoints deletes nothing.
  <!-- ail sdd.from: UC2, resume-ref, E37, E39; sdd.decided-by: Council 2026-12-24 -->
- **R174** (decided) Resuming a name that both an unfinished plan file and an unfinished checkpoint have asks the developer which to open.
  <!-- ail sdd.from: UC2, resume-ref, E89, E90; sdd.decided-by: Council 2026-12-25 -->
- **R175** (decided) When an unfinished plan file and an unfinished checkpoint share a name, resume offers to consolidate the two into one.
  <!-- ail sdd.from: UC2, resume-ref, E89, E91; sdd.decided-by: Council 2026-12-25 -->
- **R176** (decided) A checkpoint of a repository that is not on this machine can be resumed where the session is.
  <!-- ail sdd.from: UC2, resume-ref, E92, E93; sdd.decided-by: Council 2026-12-25 -->
- **R177** (decided) Resuming a checkpoint of a repository that is not on this machine says which repository it belongs to.
  <!-- ail sdd.from: UC2, resume-ref, E92; sdd.decided-by: Council 2026-12-25 -->
- **R179** (decided) With no one to ask, resuming a name that both an unfinished plan file and an unfinished checkpoint have opens neither and names both.
  <!-- ail sdd.from: UC2, resume-ref, E95; sdd.decided-by: Council 2026-12-25 -->
- **R180** (decided) With no one to ask, a shared name consolidates nothing.
  <!-- ail sdd.from: UC2, resume-ref, E95; sdd.decided-by: Council 2026-12-25 -->
- **R181** (decided) Consolidating a plan file and a checkpoint keeps the plan file as the one record.
  <!-- ail sdd.from: UC2, resume-ref, E91; sdd.decided-by: Council 2026-12-25 -->
- **R182** (decided) Consolidating adds the checkpoint's settled decisions and dead ends to the plan file.
  <!-- ail sdd.from: UC2, resume-ref, E91; sdd.decided-by: Council 2026-12-25 -->
- **R183** (decided) The consolidated next action is that of whichever of the two was saved later.
  <!-- ail sdd.from: UC2, resume-ref, E91; sdd.decided-by: Council 2026-12-25 -->
- **R184** (decided) A consolidated checkpoint is deleted only after the developer agrees.
  <!-- ail sdd.from: UC2, resume-ref, E96, E97; sdd.decided-by: Council 2026-12-25 -->
- **R188** (derived) A checkpoint that belongs to no repository can be resumed where the session is.
  <!-- ail sdd.from: UC2, resume, E103 -->
- **R189** (decided) When resume cannot tell whether a checkpoint's repository is on this machine, it asks the developer where it is.
  <!-- ail sdd.from: UC2, resume-ref, E104, E105, E106; sdd.decided-by: Council 2026-12-25 -->
- **R190** (decided) When resume cannot tell whether a checkpoint's repository is on this machine and no one can answer, the checkpoint is resumed where the session is, with a note of its repository.
  <!-- ail sdd.from: UC2, resume-ref, E104, E107; sdd.decided-by: Council 2026-12-25 -->
- **R191** (decided) After a plan file and a checkpoint are consolidated, resume goes on with the plan.
  <!-- ail sdd.from: UC2, resume-ref, E108, E109; sdd.decided-by: Council 2026-12-25 -->
- **R192** (decided) With no one to ask, resume given nothing with several unfinished checkpoints or plan files opens none and lists them.
  <!-- ail sdd.from: UC2, resume-ref, E110; sdd.decided-by: Council 2026-12-25, Council 2026-12-27 -->
- **R194** (decided) Resuming a name that an unfinished plan file and a completed checkpoint share opens the plan.
  <!-- ail sdd.from: UC2, resume-ref, E113; sdd.decided-by: Council 2026-12-25 -->
- **R207** (derived) A tool can mark a checkpoint or plan file resumed, given its path, without the checks resume runs.
  <!-- ail sdd.from: UC2, cli -->
- **R208** (derived) Resuming a finished plan file by its path opens it.
  <!-- ail sdd.from: UC2, resume, E25 -->
- **R46** (decided) A resume given no name never offers a completed checkpoint's work to continue.
  <!-- ail sdd.from: finish-spec#UC5, resume-ref, list, write, E26, E27, E28, E39; sdd.decided-by: Council 2026-12-25 -->
- **R209** (decided) When another worktree of the repository has the checkpoint's branch checked out, a session whose harness can move it moves there after one approval of the developer and goes on with the resume.
  <!-- ail sdd.from: UC2, resume-ref, E114, E115, E117, E118; sdd.decided-by: Council 2026-12-25 -->
- **R210** (decided) Without the developer's approval, or with no one to answer, the session is not moved into another worktree.
  <!-- ail sdd.from: UC2, resume-ref, E119; sdd.decided-by: Council 2026-12-25 -->
- **R211** (decided) A harness that cannot move the session is given one command that starts a fresh session in the worktree that has the branch and resumes the checkpoint there.
  <!-- ail sdd.from: UC2, resume-ref, E116; sdd.decided-by: Council 2026-12-25 -->
- **R212** (decided) What another plugin's step offers for a branch checked out in another worktree is listed beside the move and never taken on the developer's behalf.
  <!-- ail sdd.from: UC2, extensions, resume-ref, E120; sdd.decided-by: Council 2026-12-25 -->
- **R213** (decided) For a checkpoint of another repository that is on this machine, the reply gives first one command that starts a fresh session in that repository and resumes the checkpoint.
  <!-- ail sdd.from: UC2, resume-ref, E29; sdd.decided-by: Council 2026-12-25 -->
- **R214** (decided) Where the harness can move a session to another repository, the lines that move this session there and resume come after that command, as the way that keeps the current conversation.
  <!-- ail sdd.from: UC2, resume-ref, E29; sdd.decided-by: Council 2026-12-25 -->
- **R215** (derived) Given a name that several other repositories have and this one does not, resume run in a repository asks which one, and with no one to answer opens none and lists them.
  <!-- ail sdd.from: UC2, resume -->
- **R216** (derived) Resuming a checkpoint file without the block of facts the capability reads is refused, and the file stays as it was.
  <!-- ail sdd.from: UC2, resume -->
- **R217** (derived) Marking a path resumed where there is no checkpoint or plan file is refused.
  <!-- ail sdd.from: UC2, cli -->
- **R218** (accepted) When a step another plugin adds to a resume fails, the resume goes on without it and the developer is told.
  <!-- ail sdd.from: UC2, resume-ref; sdd.decided-by: Council 2026-12-27 -->
- **R219** (decided) The checkpoints offered as outside this repository or folder are every other repository's and those that belong to none.
  <!-- ail sdd.from: skill, save#UC1, UC2, E122; sdd.decided-by: Council 2026-12-25 -->
- **R220** (decided) With no one to answer, the checkpoints outside are not offered.
  <!-- ail sdd.from: skill, save#UC1, UC2, E124; sdd.decided-by: Council 2026-12-25 -->
- **R221** (accepted) When a fresh session's resume given nothing finds no checkpoint and no unfinished plan file, the developer is asked whether to see the checkpoints outside this repository, or outside this folder when there is none, when someone can answer.
  <!-- ail sdd.from: UC2, resume-ref, E121; sdd.decided-by: Council 2026-12-27 -->
- **R222** (derived) When a session that has done work resumes given nothing and finds no checkpoint and no unfinished plan file, the same offer is made, when someone can answer.
  <!-- ail sdd.from: UC2, resume-ref, E121 -->
- **R223** (derived) A resumed plan file whose work is finished with nothing left over has its to-dos marked completed; it is not marked completed as a checkpoint is, and the developer is not asked whether to delete it.
  <!-- ail sdd.from: UC2, resume-ref, E137 -->
- **R224** (derived) A checkpoint the developer picks from the listing of another repository gets the lines to continue it there; when nothing is picked, the listing is all that is given.
  <!-- ail sdd.from: UC2, resume-ref, E24 -->
- **R225** (derived) When the developer consolidates and does not agree to delete the checkpoint, it is kept as it was and the work goes on in the plan file.
  <!-- ail sdd.from: UC2, resume, E97, E109 -->
- **R226** (derived) When a resumed plan file has something left over, the developer is told what and asked what to do.
  <!-- ail sdd.from: UC2, resume-ref, E71 -->

## Open questions

None yet.
