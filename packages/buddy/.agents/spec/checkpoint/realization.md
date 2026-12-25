---
metadata:
  ail: "1.0"
  ail.implements.checkpoint: ./spec.md
  ail.imports.store: ../../../src/checkpoint/store.ts
  ail.imports.list: ../../../src/checkpoint/list.ts
  ail.imports.write: ../../../src/checkpoint/write.ts
  ail.imports.show: ../../../src/checkpoint/show.ts
  ail.imports.resume: ../../../src/checkpoint/resume.ts
  ail.imports.complete: ../../../src/checkpoint/complete.ts
  ail.imports.prune: ../../../src/checkpoint/prune.ts
  ail.imports.delete: ../../../src/checkpoint/delete.ts
  ail.imports.commit: ../../../src/checkpoint/commit.ts
  ail.imports.command: ../../../src/skills/checkpoint.ts
  ail.imports.skill: ../../../skills/checkpoint/SKILL.md
---

# Realization: checkpoint

The realization of the [checkpoint](spec.md) project spec: for each criterion, the pieces that carry it out
and the tests and eval cases that stand on them. The skill follows its instructions and calls the command,
which calls one module.

## R1

- **R1.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R2

- **R2.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-one-topic`, `save-commit`.
  <!-- ail sdd.from: skill -->
- **R2.2** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R2.3** (induced) caller -> write: integration test `src/checkpoint/write.spec.ts` `replaces an existing checkpoint and ends the file with a newline`.
  <!-- ail sdd.from: write -->

## R3

- **R3.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-one-topic`, `save-commit`.
  <!-- ail sdd.from: skill -->
- **R3.2** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R3.3** (induced) caller -> command: [command intent](../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R3.4** (induced) caller -> write: integration test `src/checkpoint/write.spec.ts` `accepts a checkpoint with front matter, NEXT and Not in git`.
  <!-- ail sdd.from: write -->
- **R3.5** (induced) caller -> command: integration test `src/skills/checkpoint.spec.ts` `write exits 2 on a checkpoint the format does not allow`.
  <!-- ail sdd.from: command -->

## R4

- **R4.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R5

- **R5.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R5.2** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->

## R6

- **R6.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-continues`.
  <!-- ail sdd.from: skill -->
- **R6.2** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R6.3** (induced) caller -> write: integration test `src/checkpoint/write.spec.ts` `merges the old checkpoint's dead ends into the new one`.
  <!-- ail sdd.from: write -->

## R7

- **R7.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-plan`.
  <!-- ail sdd.from: skill -->

## R8

- **R8.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R9

- **R9.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-outside-repo`.
  <!-- ail sdd.from: skill -->
- **R9.2** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R9.3** (induced) caller -> write: integration test `src/checkpoint/write.spec.ts` `is the repo the path is in`.
  <!-- ail sdd.from: write -->

## R10

- **R10.1** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R10.2** (induced) caller -> write: integration test `src/checkpoint/write.spec.ts` `derives repo, branch and commit from the checkout, keeps created, and removes a resumed block`.
  <!-- ail sdd.from: write -->
- **R10.3** (induced) caller -> write: integration test `src/checkpoint/write.spec.ts` `keeps this session's resumed block with keepResumed`.
  <!-- ail sdd.from: write -->

## R11

- **R11.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R12

- **R12.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-one-topic`.
  <!-- ail sdd.from: skill -->

## R13

- **R13.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-one-topic`, `save-commit`, `save-outside-repo`.
  <!-- ail sdd.from: skill -->

## R15

- **R15.1** (induced) caller -> store: [store intent](../../../src/checkpoint/store.spec.md#intent).
  <!-- ail sdd.from: store -->
- **R15.2** (induced) caller -> store: integration test `src/checkpoint/store.spec.ts` `survives a re-clone, with repo, branch and commit in the front matter`.
  <!-- ail sdd.from: store -->
- **R15.3** (induced) caller -> store: integration test `src/checkpoint/store.spec.ts` `shares one key across its worktrees, and keeps it when deleted and made again in place`.
  <!-- ail sdd.from: store -->

## R16

- **R16.1** (induced) caller -> store: [store intent](../../../src/checkpoint/store.spec.md#intent).
  <!-- ail sdd.from: store -->
- **R16.2** (induced) caller -> store: integration test `src/checkpoint/store.spec.ts` `keeps apart the same owner/name on two hosts, and a fork from its upstream`.
  <!-- ail sdd.from: store -->

## R17

- **R17.1** (induced) caller -> store: [store intent](../../../src/checkpoint/store.spec.md#intent).
  <!-- ail sdd.from: store -->
- **R17.2** (induced) caller -> store: integration test `src/checkpoint/store.spec.ts` `gives two folders of one name with no remote their own keys`.
  <!-- ail sdd.from: store -->
- **R17.3** (induced) caller -> store: integration test `src/checkpoint/store.spec.ts` `shares one key across its worktrees, and keeps it when deleted and made again in place`.
  <!-- ail sdd.from: store -->

## R18

- **R18.1** (induced) caller -> store: [store intent](../../../src/checkpoint/store.spec.md#intent).
  <!-- ail sdd.from: store -->

## R19

- **R19.1** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R19.2** (induced) caller -> store: [store intent](../../../src/checkpoint/store.spec.md#intent).
  <!-- ail sdd.from: store -->
- **R19.3** (induced) caller -> write: integration test `src/checkpoint/write.spec.ts` `keeps the given fields in the home folder, with none for a missing branch and commit`.
  <!-- ail sdd.from: write -->
- **R19.4** (induced) caller -> write: integration test `src/checkpoint/write.spec.ts` `is the home folder with toHome, or outside a repo`.
  <!-- ail sdd.from: write -->

## R20

- **R20.1** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R20.2** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R20.3** (induced) caller -> store: integration test `src/checkpoint/store.spec.ts` `moves to the store on save, from the common git dir and the store root`.
  <!-- ail sdd.from: store -->

## R21

- **R21.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R21.2** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R21.3** (induced) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->

## R22

- **R22.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R22.2** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R22.3** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `lists another repo given its path, with here meaning the current checkout only`.
  <!-- ail sdd.from: list -->

## R23

- **R23.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-outside-repo`.
  <!-- ail sdd.from: skill -->
- **R23.2** (induced) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R23.3** (induced) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `is not found, and names the repo under the current folder that holds it`.
  <!-- ail sdd.from: resume -->

## R24

- **R24.1** (induced) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R24.2** (induced) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `stops when the checkpoint names another repo`.
  <!-- ail sdd.from: resume -->

## R25

- **R25.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-other-worktree`.
  <!-- ail sdd.from: skill -->
- **R25.2** (induced) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R25.3** (induced) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `stops with the exact line when another checkout holds the branch, and writes nothing`.
  <!-- ail sdd.from: resume -->
- **R25.4** (induced) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `stops when no checkout holds the branch`.
  <!-- ail sdd.from: resume -->

## R26

- **R26.1** (induced) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R26.2** (induced) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `reports the commits since the checkpoint with their range, and asks`.
  <!-- ail sdd.from: resume -->
- **R26.3** (induced) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `reports a commit that is not in the history`.
  <!-- ail sdd.from: resume -->
- **R26.4** (induced) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `reports a dependency that still has a checkpoint`.
  <!-- ail sdd.from: resume -->
- **R26.5** (induced) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `names a missing ## Not in git change, and leaves prose items to check by hand`.
  <!-- ail sdd.from: resume -->
- **R26.6** (induced) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `asks before opening a checkpoint whose session may still run`.
  <!-- ail sdd.from: resume -->
- **R26.7** (induced) caller -> complete: integration test `src/checkpoint/complete.spec.ts` `resumes only on a yes, which reopens it`.
  <!-- ail sdd.from: complete -->

## R27

- **R27.1** (induced) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R27.2** (induced) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `names a missing ## Not in git change, and leaves prose items to check by hand`.
  <!-- ail sdd.from: resume -->

## R28

- **R28.1** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R28.2** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `is unknown when it cannot be checked, never dead`.
  <!-- ail sdd.from: list -->
- **R28.3** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `is dead when the pid is gone, runs something else, or restarted`.
  <!-- ail sdd.from: list -->
- **R28.4** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `is dead when the process runs a different session now, as after /clear`.
  <!-- ail sdd.from: list -->

## R29

- **R29.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-next`.
  <!-- ail sdd.from: skill -->
- **R29.2** (induced) caller -> command: [command intent](../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R29.3** (induced) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R29.4** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R29.5** (induced) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `continues here and writes the marker when every check passes`.
  <!-- ail sdd.from: resume -->

## R30

- **R30.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-summary`.
  <!-- ail sdd.from: skill -->

## R31

- **R31.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-next`.
  <!-- ail sdd.from: skill -->

## R32

- **R32.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R33

- **R33.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-moved-by-shell`.
  <!-- ail sdd.from: skill -->

## R34

- **R34.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R34.2** (induced) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R34.3** (induced) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `opens an unfinished plan by its slug and marks the plan file itself`.
  <!-- ail sdd.from: resume -->

## R35

- **R35.1** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R35.2** (induced) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R35.3** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `lists the common dir, the checkout and matching home checkpoints, newest updated first`.
  <!-- ail sdd.from: list -->
- **R35.4** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `reads a committed marker as unknown without probing`.
  <!-- ail sdd.from: list -->

## R36

- **R36.1** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R36.2** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `list-outside-repo`.
  <!-- ail sdd.from: skill -->
- **R36.3** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `lists the common dir, the checkout and matching home checkpoints, newest updated first`.
  <!-- ail sdd.from: list -->
- **R36.4** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `lists the unfinished plans in .cursor/plans and .agents/plans, and skips finished ones`.
  <!-- ail sdd.from: list -->

## R37

- **R37.1** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R37.2** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `lists a slug once, from the newest copy, the common dir winning a tie`.
  <!-- ail sdd.from: list -->

## R38

- **R38.1** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R38.2** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `renders each row`.
  <!-- ail sdd.from: list -->
- **R38.3** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `names the worktree that holds the branch, and none when no checkout does`.
  <!-- ail sdd.from: list -->

## R39

- **R39.1** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R39.2** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `marks waits on only for a depends-on that still has a checkpoint`.
  <!-- ail sdd.from: list -->
- **R39.3** (induced) caller -> complete: integration test `src/checkpoint/complete.spec.ts` `is nothing to wait for`.
  <!-- ail sdd.from: complete -->
- **R39.4** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `is alive while the process runs the recorded session`.
  <!-- ail sdd.from: list -->

## R40

- **R40.1** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R40.2** (induced) caller -> store: integration test `src/checkpoint/store.spec.ts` `lists this repo's checkpoints, and every repo's with --all`.
  <!-- ail sdd.from: store -->

## R41

- **R41.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `list-two`, `list-plan`.
  <!-- ail sdd.from: skill -->
- **R41.2** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->

## R42

- **R42.1** (induced) caller -> show: [show intent](../../../src/checkpoint/show.spec.md#intent).
  <!-- ail sdd.from: show -->
- **R42.2** (induced) caller -> show: integration test `src/checkpoint/show.spec.ts` `prints a checkpoint in the home store by slug`.
  <!-- ail sdd.from: show -->

## R43

- **R43.1** (induced) caller -> show: [show intent](../../../src/checkpoint/show.spec.md#intent).
  <!-- ail sdd.from: show -->
- **R43.2** (induced) caller -> show: integration test `src/checkpoint/show.spec.ts` `rejects an unknown slug, a missing path, and a file that is no checkpoint`.
  <!-- ail sdd.from: show -->

## R44

- **R44.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-keep-finished`, `resume-goal-met`, `resume-goal-leftovers`.
  <!-- ail sdd.from: skill -->

## R45

- **R45.1** (induced) caller -> complete: [complete intent](../../../src/checkpoint/complete.spec.md#intent).
  <!-- ail sdd.from: complete -->
- **R45.2** (induced) caller -> complete: integration test `src/checkpoint/complete.spec.ts` `marks the checkpoint completed in its front matter and keeps the file`.
  <!-- ail sdd.from: complete -->

## R46

- **R46.1** (induced) caller -> complete: [complete intent](../../../src/checkpoint/complete.spec.md#intent).
  <!-- ail sdd.from: complete -->
- **R46.2** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R46.3** (induced) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R46.4** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R46.5** (induced) caller -> complete: integration test `src/checkpoint/complete.spec.ts` `is nothing to wait for`.
  <!-- ail sdd.from: complete -->
- **R46.6** (induced) caller -> complete: integration test `src/checkpoint/complete.spec.ts` `resumes only on a yes, which reopens it`.
  <!-- ail sdd.from: complete -->
- **R46.7** (induced) caller -> complete: integration test `src/checkpoint/complete.spec.ts` `is reopened by a rewrite`.
  <!-- ail sdd.from: complete -->

## R47

- **R47.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `prune-dry-run`, `prune-confirm`.
  <!-- ail sdd.from: skill -->
- **R47.2** (induced) caller -> prune: [prune intent](../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->
- **R47.3** (induced) caller -> command: [command intent](../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R47.4** (induced) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `deletes only the completed ones on yes`.
  <!-- ail sdd.from: prune -->
- **R47.5** (induced) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `deletes nothing when a named slug is not completed`.
  <!-- ail sdd.from: prune -->
- **R47.6** (induced) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `deletes nothing on a dry run, even with yes`.
  <!-- ail sdd.from: prune -->

## R48

- **R48.1** (induced) caller -> prune: [prune intent](../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->
- **R48.2** (induced) caller -> delete: [delete intent](../../../src/checkpoint/delete.spec.md#intent).
  <!-- ail sdd.from: delete -->
- **R48.3** (induced) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `leaves the deletion of a committed copy unstaged`.
  <!-- ail sdd.from: prune -->
- **R48.4** (induced) caller -> delete: integration test `src/checkpoint/delete.spec.ts` `removes every copy, and git rms the committed one`.
  <!-- ail sdd.from: delete -->

## R49

- **R49.1** (induced) caller -> prune: [prune intent](../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->
- **R49.2** (induced) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `knows a merge commit, with the branch kept or deleted`.
  <!-- ail sdd.from: prune -->
- **R49.3** (induced) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `knows a squash merge by its content, with the branch deleted too`.
  <!-- ail sdd.from: prune -->
- **R49.4** (induced) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `asks GitHub, since git alone cannot tell`.
  <!-- ail sdd.from: prune -->
- **R49.5** (induced) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `lists completed and merged ones, never one for its age`.
  <!-- ail sdd.from: prune -->

## R50

- **R50.1** (induced) caller -> prune: [prune intent](../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->
- **R50.2** (induced) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `says when there is nothing, and when the host could not be asked`.
  <!-- ail sdd.from: prune -->

## R51

- **R51.1** (induced) caller -> prune: [prune intent](../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->

## R52

- **R52.1** (induced) caller -> delete: [delete intent](../../../src/checkpoint/delete.spec.md#intent).
  <!-- ail sdd.from: delete -->
- **R52.2** (induced) caller -> command: [command intent](../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R52.3** (induced) caller -> delete: integration test `src/checkpoint/delete.spec.ts` `removes every copy, and git rms the committed one`.
  <!-- ail sdd.from: delete -->
- **R52.4** (induced) caller -> delete: integration test `src/checkpoint/delete.spec.ts` `leaves the deletion of a committed copy unstaged with unstaged`.
  <!-- ail sdd.from: delete -->
- **R52.5** (induced) caller -> command: integration test `src/skills/checkpoint.spec.ts` `delete passes the slug, repo path and --unstaged, and prints each copy removed`.
  <!-- ail sdd.from: command -->

## R53

- **R53.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-commit`.
  <!-- ail sdd.from: skill -->
- **R53.2** (induced) caller -> commit: [commit intent](../../../src/checkpoint/commit.spec.md#intent).
  <!-- ail sdd.from: commit -->
- **R53.3** (induced) caller -> commit: integration test `src/checkpoint/commit.spec.ts` `copies the checkpoints into the checkout and commits only them`.
  <!-- ail sdd.from: commit -->
- **R53.4** (induced) caller -> commit: integration test `src/checkpoint/commit.spec.ts` `commits under the message given, for the repo convention`.
  <!-- ail sdd.from: commit -->

## R54

- **R54.1** (induced) caller -> commit: [commit intent](../../../src/checkpoint/commit.spec.md#intent).
  <!-- ail sdd.from: commit -->
- **R54.2** (induced) caller -> commit: integration test `src/checkpoint/commit.spec.ts` `commits nothing when a copy would leak a path`.
  <!-- ail sdd.from: commit -->

## R55

- **R55.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-commit-convention`.
  <!-- ail sdd.from: skill -->
- **R55.2** (induced) caller -> commit: [commit intent](../../../src/checkpoint/commit.spec.md#intent).
  <!-- ail sdd.from: commit -->
- **R55.3** (induced) caller -> commit: integration test `src/checkpoint/commit.spec.ts` `commits under the message given, for the repo convention`.
  <!-- ail sdd.from: commit -->

## R56

- **R56.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `help`.
  <!-- ail sdd.from: skill -->

## R57

- **R57.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R58

- **R58.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R59

- **R59.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R59.2** (induced) caller -> prune: [prune intent](../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->
- **R59.3** (induced) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `deletes only the slugs named`.
  <!-- ail sdd.from: prune -->

## R60

- **R60.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R61

- **R61.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R62

- **R62.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R62.2** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R62.3** (induced) caller -> write: integration test `src/checkpoint/write.spec.ts` `keeps the given fields in the home folder, with none for a missing branch and commit`.
  <!-- ail sdd.from: write -->

## R63

- **R63.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R63.2** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R63.3** (induced) caller -> write: integration test `src/checkpoint/write.spec.ts` `refuses to overwrite a checkpoint another session resumed since, unless forced`.
  <!-- ail sdd.from: write -->
- **R63.4** (induced) caller -> store: integration test `src/checkpoint/store.spec.ts` `is not overwritten on save when another session resumed it`.
  <!-- ail sdd.from: store -->

## R64

- **R64.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R65

- **R65.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R66

- **R66.1** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R66.2** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R66.3** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `says there are none and names the folders`.
  <!-- ail sdd.from: list -->

## R67

- **R67.1** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R67.2** (induced) caller -> command: [command intent](../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R67.3** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `throws NotARepoError for a repo path outside a repo`.
  <!-- ail sdd.from: list -->
- **R67.4** (induced) caller -> command: integration test `src/skills/checkpoint.spec.ts` `exits 1 when the repo path is not in a repo`.
  <!-- ail sdd.from: command -->

## R68

- **R68.1** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R68.2** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `finds the repos under the folder that hold checkpoints outside a repo, once per common dir`.
  <!-- ail sdd.from: list -->
- **R68.3** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `reads every home checkpoint outside a repo`.
  <!-- ail sdd.from: list -->

## R69

- **R69.1** (induced) caller -> show: [show intent](../../../src/checkpoint/show.spec.md#intent).
  <!-- ail sdd.from: show -->
- **R69.2** (induced) caller -> command: [command intent](../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R69.3** (induced) caller -> show: integration test `src/checkpoint/show.spec.ts` `rejects an unknown slug, a missing path, and a file that is no checkpoint`.
  <!-- ail sdd.from: show -->
- **R69.4** (induced) caller -> command: integration test `src/skills/checkpoint.spec.ts` `show of an unknown checkpoint exits non-zero with the reason`.
  <!-- ail sdd.from: command -->

## R70

- **R70.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-goal-leftovers`.
  <!-- ail sdd.from: skill -->

## R71

- **R71.1** (induced) caller -> complete: [complete intent](../../../src/checkpoint/complete.spec.md#intent).
  <!-- ail sdd.from: complete -->
- **R71.2** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R71.3** (induced) caller -> complete: integration test `src/checkpoint/complete.spec.ts` `refuses a checkpoint another session resumed, unless forced`.
  <!-- ail sdd.from: complete -->

## R72

- **R72.1** (induced) caller -> prune: [prune intent](../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->
- **R72.2** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R72.3** (induced) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `says when there is nothing, and when the host could not be asked`.
  <!-- ail sdd.from: prune -->

## R73

- **R73.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `prune-dry-run`.
  <!-- ail sdd.from: skill -->
- **R73.2** (induced) caller -> prune: [prune intent](../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->
- **R73.3** (induced) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `deletes nothing on a dry run, even with yes`.
  <!-- ail sdd.from: prune -->

## R74

- **R74.1** (induced) caller -> commit: [commit intent](../../../src/checkpoint/commit.spec.md#intent).
  <!-- ail sdd.from: commit -->
- **R74.2** (induced) caller -> commit: integration test `src/checkpoint/commit.spec.ts` `commits nothing when a copy would leak a path`.
  <!-- ail sdd.from: commit -->

## R75

- **R75.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R76

- **R76.1** (induced) caller -> commit: [commit intent](../../../src/checkpoint/commit.spec.md#intent).
  <!-- ail sdd.from: commit -->
- **R76.2** (induced) caller -> command: [command intent](../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R76.3** (induced) caller -> commit: integration test `src/checkpoint/commit.spec.ts` `drops a committed copy in the same commit, or alone`.
  <!-- ail sdd.from: commit -->

## R77

- **R77.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R78

- **R78.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R79

- **R79.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R79.2** (induced) caller -> prune: [prune intent](../../../src/checkpoint/prune.spec.md#intent). Tests: checkpoint cases `prune-confirm`.
  <!-- ail sdd.from: prune -->

## R80

- **R80.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R81

- **R81.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R82

- **R82.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R85

- **R85.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-one-topic`, `save-commit`.
  <!-- ail sdd.from: skill -->
- **R85.2** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->

## R86

- **R86.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-one-topic`, `save-commit`.
  <!-- ail sdd.from: skill -->
- **R86.2** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R86.3** (induced) caller -> command: [command intent](../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->

## R87

- **R87.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-one-topic`, `save-commit`.
  <!-- ail sdd.from: skill -->
- **R87.2** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R87.3** (induced) caller -> command: [command intent](../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R87.4** (induced) caller -> write: integration test `src/checkpoint/write.spec.ts` `accepts a checkpoint with front matter, NEXT and Not in git`.
  <!-- ail sdd.from: write -->
- **R87.5** (induced) caller -> command: integration test `src/skills/checkpoint.spec.ts` `write exits 2 on a checkpoint the format does not allow`.
  <!-- ail sdd.from: command -->

## R88

- **R88.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R89

- **R89.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R89.2** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->

## R90

- **R90.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-plan`.
  <!-- ail sdd.from: skill -->

## R91

- **R91.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R92

- **R92.1** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R92.2** (induced) caller -> write: integration test `src/checkpoint/write.spec.ts` `derives repo, branch and commit from the checkout, keeps created, and removes a resumed block`.
  <!-- ail sdd.from: write -->

## R93

- **R93.1** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->

## R94

- **R94.1** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R94.2** (induced) caller -> write: integration test `src/checkpoint/write.spec.ts` `keeps this session's resumed block with keepResumed`.
  <!-- ail sdd.from: write -->

## R95

- **R95.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-one-topic`.
  <!-- ail sdd.from: skill -->

## R96

- **R96.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-one-topic`, `save-commit`, `save-outside-repo`.
  <!-- ail sdd.from: skill -->

## R97

- **R97.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-one-topic`, `save-commit`, `save-outside-repo`.
  <!-- ail sdd.from: skill -->

## R98

- **R98.1** (induced) caller -> store: [store intent](../../../src/checkpoint/store.spec.md#intent).
  <!-- ail sdd.from: store -->
- **R98.2** (induced) caller -> store: integration test `src/checkpoint/store.spec.ts` `shares one key across its worktrees, and keeps it when deleted and made again in place`.
  <!-- ail sdd.from: store -->

## R99

- **R99.1** (induced) caller -> store: [store intent](../../../src/checkpoint/store.spec.md#intent).
  <!-- ail sdd.from: store -->

## R100

- **R100.1** (induced) caller -> store: [store intent](../../../src/checkpoint/store.spec.md#intent).
  <!-- ail sdd.from: store -->
- **R100.2** (induced) caller -> store: integration test `src/checkpoint/store.spec.ts` `shares one key across its worktrees, and keeps it when deleted and made again in place`.
  <!-- ail sdd.from: store -->

## R101

- **R101.1** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R101.2** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R102

- **R102.1** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R102.2** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R103

- **R103.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R104

- **R104.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R105

- **R105.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R107

- **R107.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R108

- **R108.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R108.2** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->

## R109

- **R109.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R109.2** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->

## R110

- **R110.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R110.2** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->

## R111

- **R111.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R111.2** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->

## R112

- **R112.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R112.2** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R112.3** (induced) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->

## R113

- **R113.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R113.2** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R113.3** (induced) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->

## R114

- **R114.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R114.2** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->

## R115

- **R115.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-other-worktree`.
  <!-- ail sdd.from: skill -->
- **R115.2** (induced) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->

## R116

- **R116.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-other-worktree`.
  <!-- ail sdd.from: skill -->
- **R116.2** (induced) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->

## R117

- **R117.1** (induced) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R117.2** (induced) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `asks before opening a checkpoint whose session may still run`.
  <!-- ail sdd.from: resume -->
- **R117.3** (induced) caller -> complete: integration test `src/checkpoint/complete.spec.ts` `resumes only on a yes, which reopens it`.
  <!-- ail sdd.from: complete -->

## R118

- **R118.1** (induced) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R118.2** (induced) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `reports a dependency that still has a checkpoint`.
  <!-- ail sdd.from: resume -->

## R119

- **R119.1** (induced) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R119.2** (induced) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `reports the commits since the checkpoint with their range, and asks`.
  <!-- ail sdd.from: resume -->
- **R119.3** (induced) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `reports a commit that is not in the history`.
  <!-- ail sdd.from: resume -->

## R120

- **R120.1** (induced) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R120.2** (induced) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `names a missing ## Not in git change, and leaves prose items to check by hand`.
  <!-- ail sdd.from: resume -->

## R121

- **R121.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-summary`.
  <!-- ail sdd.from: skill -->

## R122

- **R122.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-next`.
  <!-- ail sdd.from: skill -->

## R123

- **R123.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-next`.
  <!-- ail sdd.from: skill -->

## R124

- **R124.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R125

- **R125.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R125.2** (induced) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->

## R126

- **R126.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R127

- **R127.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R128

- **R128.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R129

- **R129.1** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R129.2** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `list-outside-repo`.
  <!-- ail sdd.from: skill -->
- **R129.3** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `lists the unfinished plans in .cursor/plans and .agents/plans, and skips finished ones`.
  <!-- ail sdd.from: list -->

## R130

- **R130.1** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->

## R131

- **R131.1** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->

## R132

- **R132.1** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->

## R133

- **R133.1** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R133.2** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `marks waits on only for a depends-on that still has a checkpoint`.
  <!-- ail sdd.from: list -->

## R134

- **R134.1** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R134.2** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `is alive while the process runs the recorded session`.
  <!-- ail sdd.from: list -->
- **R134.3** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `is unknown when it cannot be checked, never dead`.
  <!-- ail sdd.from: list -->
- **R134.4** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `is dead when the pid is gone, runs something else, or restarted`.
  <!-- ail sdd.from: list -->

## R135

- **R135.1** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->

## R136

- **R136.1** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R136.2** (induced) caller -> list: integration test `src/checkpoint/list.spec.ts` `finds the repos under the folder that hold checkpoints outside a repo, once per common dir`.
  <!-- ail sdd.from: list -->

## R137

- **R137.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-keep-finished`, `resume-goal-met`, `resume-goal-leftovers`.
  <!-- ail sdd.from: skill -->

## R138

- **R138.1** (induced) caller -> complete: [complete intent](../../../src/checkpoint/complete.spec.md#intent).
  <!-- ail sdd.from: complete -->
- **R138.2** (induced) caller -> complete: integration test `src/checkpoint/complete.spec.ts` `marks the checkpoint completed in its front matter and keeps the file`.
  <!-- ail sdd.from: complete -->

## R139

- **R139.1** (induced) caller -> complete: [complete intent](../../../src/checkpoint/complete.spec.md#intent).
  <!-- ail sdd.from: complete -->
- **R139.2** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R139.3** (induced) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R139.4** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R139.5** (induced) caller -> complete: integration test `src/checkpoint/complete.spec.ts` `is nothing to wait for`.
  <!-- ail sdd.from: complete -->

## R140

- **R140.1** (induced) caller -> complete: [complete intent](../../../src/checkpoint/complete.spec.md#intent).
  <!-- ail sdd.from: complete -->
- **R140.2** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R140.3** (induced) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R140.4** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R140.5** (induced) caller -> complete: integration test `src/checkpoint/complete.spec.ts` `is reopened by a rewrite`.
  <!-- ail sdd.from: complete -->

## R141

- **R141.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-goal-leftovers`.
  <!-- ail sdd.from: skill -->

## R142

- **R142.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `prune-dry-run`, `prune-confirm`.
  <!-- ail sdd.from: skill -->
- **R142.2** (induced) caller -> prune: [prune intent](../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->
- **R142.3** (induced) caller -> command: [command intent](../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R142.4** (induced) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `deletes nothing on a dry run, even with yes`.
  <!-- ail sdd.from: prune -->

## R143

- **R143.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `prune-dry-run`, `prune-confirm`.
  <!-- ail sdd.from: skill -->
- **R143.2** (induced) caller -> prune: [prune intent](../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->
- **R143.3** (induced) caller -> command: [command intent](../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R143.4** (induced) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `deletes nothing when a named slug is not completed`.
  <!-- ail sdd.from: prune -->

## R144

- **R144.1** (induced) caller -> prune: [prune intent](../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->
- **R144.2** (induced) caller -> delete: [delete intent](../../../src/checkpoint/delete.spec.md#intent).
  <!-- ail sdd.from: delete -->
- **R144.3** (induced) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `leaves the deletion of a committed copy unstaged`.
  <!-- ail sdd.from: prune -->

## R145

- **R145.1** (induced) caller -> delete: [delete intent](../../../src/checkpoint/delete.spec.md#intent).
  <!-- ail sdd.from: delete -->
- **R145.2** (induced) caller -> command: [command intent](../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R145.3** (induced) caller -> delete: integration test `src/checkpoint/delete.spec.ts` `leaves the deletion of a committed copy unstaged with unstaged`.
  <!-- ail sdd.from: delete -->

## R146

- **R146.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `prune-dry-run`.
  <!-- ail sdd.from: skill -->
- **R146.2** (induced) caller -> prune: [prune intent](../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->

## R147

- **R147.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R147.2** (induced) caller -> prune: [prune intent](../../../src/checkpoint/prune.spec.md#intent). Tests: checkpoint cases `prune-confirm`.
  <!-- ail sdd.from: prune -->

## R148

- **R148.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R148.2** (induced) caller -> prune: [prune intent](../../../src/checkpoint/prune.spec.md#intent). Tests: checkpoint cases `prune-confirm`.
  <!-- ail sdd.from: prune -->

## R149

- **R149.1** (induced) caller -> commit: [commit intent](../../../src/checkpoint/commit.spec.md#intent).
  <!-- ail sdd.from: commit -->
- **R149.2** (induced) caller -> commit: integration test `src/checkpoint/commit.spec.ts` `commits nothing when a copy would leak a path`.
  <!-- ail sdd.from: commit -->

## R150

- **R150.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R151

- **R151.1** (induced) caller -> commit: [commit intent](../../../src/checkpoint/commit.spec.md#intent).
  <!-- ail sdd.from: commit -->
- **R151.2** (induced) caller -> command: [command intent](../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R151.3** (induced) caller -> commit: integration test `src/checkpoint/commit.spec.ts` `drops a committed copy in the same commit, or alone`.
  <!-- ail sdd.from: commit -->

## R152

- **R152.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `help`.
  <!-- ail sdd.from: skill -->

## R154

- **R154.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R155

- **R155.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R155.2** (induced) caller -> prune: [prune intent](../../../src/checkpoint/prune.spec.md#intent). Tests: checkpoint cases `prune-confirm`.
  <!-- ail sdd.from: prune -->

## R156

- **R156.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R157

- **R157.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R158

- **R158.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R159

- **R159.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `prune-dry-run`.
  <!-- ail sdd.from: skill -->
- **R159.2** (induced) caller -> prune: [prune intent](../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->

## R160

- **R160.1** (induced) caller -> commit: [commit intent](../../../src/checkpoint/commit.spec.md#intent).
  <!-- ail sdd.from: commit -->
- **R160.2** (induced) caller -> command: [command intent](../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->

## R164

- **R164.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R168

- **R168.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R169

- **R169.1** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R169.2** (induced) caller -> write: integration test `src/checkpoint/repo-host.spec.ts` `is added to an owner/name checkpoint when it is next written`.
  <!-- ail sdd.from: write -->

## R170

- **R170.1** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R170.2** (induced) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R170.3** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R170.4** (induced) caller -> list: integration test `src/checkpoint/repo-host.spec.ts` `is not listed, shown, resumed, moved, pruned or deleted by the same name on another host`.
  <!-- ail sdd.from: list -->
- **R170.5** (induced) caller -> list: integration test `src/checkpoint/repo-host.spec.ts` `is listed, resumed and moved in its own repo`.
  <!-- ail sdd.from: list -->

## R171

- **R171.1** (induced) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->

## R172

- **R172.1** (induced) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R172.2** (induced) caller -> write: integration test `src/checkpoint/repo-host.spec.ts` `is added to an owner/name checkpoint when it is next written`.
  <!-- ail sdd.from: write -->

## R173

- **R173.1** (induced) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## Untraced

- R14
- R83
- R84
- R153
- R161
- R162
- R163
- R165
- R166
- R167
- R106
