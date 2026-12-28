---
metadata:
  ail: "1.0"
  ail.implements.checkpoint: ./spec.md
  ail.imports.store: ../../../../src/checkpoint/store.ts
  ail.imports.list: ../../../../src/checkpoint/list.ts
  ail.imports.write: ../../../../src/checkpoint/write.ts
  ail.imports.show: ../../../../src/checkpoint/show.ts
  ail.imports.resume: ../../../../src/checkpoint/resume.ts
  ail.imports.complete: ../../../../src/checkpoint/complete.ts
  ail.imports.prune: ../../../../src/checkpoint/prune.ts
  ail.imports.delete: ../../../../src/checkpoint/delete.ts
  ail.imports.commit: ../../../../src/checkpoint/commit.ts
  ail.imports.command: ../../../../src/skills/checkpoint.ts
  ail.imports.skill: ../../../../skills/checkpoint/SKILL.md
---

# Realization: finish

The realization of the [finish](spec.md) project spec: for each criterion, the pieces that carry it out
and the tests and eval cases that stand on them. The skill follows its instructions and calls the command,
which calls one module.

## R44

- **R44.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-keep-finished`, `resume-goal-met`, `resume-goal-leftovers`.
  <!-- ail sdd.from: skill -->

## R45

- **R45.1** (derived) caller -> complete: [complete intent](../../../../src/checkpoint/complete.spec.md#intent).
  <!-- ail sdd.from: complete -->
- **R45.2** (derived) caller -> complete: integration test `src/checkpoint/complete.spec.ts` `marks the checkpoint completed in its front matter and keeps the file`.
  <!-- ail sdd.from: complete -->

## R47

- **R47.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `prune-dry-run`, `prune-confirm`.
  <!-- ail sdd.from: skill -->
- **R47.2** (derived) caller -> prune: [prune intent](../../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->
- **R47.3** (derived) caller -> command: [command intent](../../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R47.4** (derived) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `deletes only the completed ones on yes`.
  <!-- ail sdd.from: prune -->
- **R47.5** (derived) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `deletes nothing when a named slug is not completed`.
  <!-- ail sdd.from: prune -->
- **R47.6** (derived) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `deletes nothing on a dry run, even with yes`.
  <!-- ail sdd.from: prune -->

## R48

- **R48.1** (derived) caller -> prune: [prune intent](../../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->
- **R48.2** (derived) caller -> delete: [delete intent](../../../../src/checkpoint/delete.spec.md#intent).
  <!-- ail sdd.from: delete -->
- **R48.3** (derived) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `leaves the deletion of a committed copy unstaged`.
  <!-- ail sdd.from: prune -->
- **R48.4** (derived) caller -> delete: integration test `src/checkpoint/delete.spec.ts` `removes every copy, and git rms the committed one`.
  <!-- ail sdd.from: delete -->

## R49

- **R49.1** (derived) caller -> prune: [prune intent](../../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->
- **R49.2** (derived) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `knows a merge commit, with the branch kept or deleted`.
  <!-- ail sdd.from: prune -->
- **R49.3** (derived) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `knows a squash merge by its content, with the branch deleted too`.
  <!-- ail sdd.from: prune -->
- **R49.4** (derived) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `asks GitHub, since git alone cannot tell`.
  <!-- ail sdd.from: prune -->
- **R49.5** (derived) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `lists completed and merged ones, never one for its age`.
  <!-- ail sdd.from: prune -->

## R50

- **R50.1** (derived) caller -> prune: [prune intent](../../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->
- **R50.2** (derived) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `says when there is nothing, and when the host could not be asked`.
  <!-- ail sdd.from: prune -->

## R51

- **R51.1** (derived) caller -> prune: [prune intent](../../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->

## R52

- **R52.1** (derived) caller -> delete: [delete intent](../../../../src/checkpoint/delete.spec.md#intent).
  <!-- ail sdd.from: delete -->
- **R52.2** (derived) caller -> command: [command intent](../../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R52.3** (derived) caller -> delete: integration test `src/checkpoint/delete.spec.ts` `removes every copy, and git rms the committed one`.
  <!-- ail sdd.from: delete -->
- **R52.4** (derived) caller -> delete: integration test `src/checkpoint/delete.spec.ts` `leaves the deletion of a committed copy unstaged with unstaged`.
  <!-- ail sdd.from: delete -->
- **R52.5** (derived) caller -> command: integration test `src/skills/checkpoint.spec.ts` `delete passes the slug, repo path and --unstaged, and prints each copy removed`.
  <!-- ail sdd.from: command -->

## R59

- **R59.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R59.2** (derived) caller -> prune: [prune intent](../../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->
- **R59.3** (derived) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `deletes only the slugs named`.
  <!-- ail sdd.from: prune -->

## R70

- **R70.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-goal-leftovers`.
  <!-- ail sdd.from: skill -->

## R71

- **R71.1** (derived) caller -> complete: [complete intent](../../../../src/checkpoint/complete.spec.md#intent).
  <!-- ail sdd.from: complete -->
- **R71.2** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R71.3** (derived) caller -> complete: integration test `src/checkpoint/complete.spec.ts` `refuses a checkpoint another session resumed, unless forced`.
  <!-- ail sdd.from: complete -->

## R72

- **R72.1** (derived) caller -> prune: [prune intent](../../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->
- **R72.2** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R72.3** (derived) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `says when there is nothing, and when the host could not be asked`.
  <!-- ail sdd.from: prune -->

## R73

- **R73.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `prune-dry-run`.
  <!-- ail sdd.from: skill -->
- **R73.2** (derived) caller -> prune: [prune intent](../../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->
- **R73.3** (derived) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `deletes nothing on a dry run, even with yes`.
  <!-- ail sdd.from: prune -->

## R79

- **R79.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R79.2** (derived) caller -> prune: [prune intent](../../../../src/checkpoint/prune.spec.md#intent). Tests: checkpoint cases `prune-confirm`.
  <!-- ail sdd.from: prune -->

## R137

- **R137.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-keep-finished`, `resume-goal-met`, `resume-goal-leftovers`.
  <!-- ail sdd.from: skill -->

## R138

- **R138.1** (derived) caller -> complete: [complete intent](../../../../src/checkpoint/complete.spec.md#intent).
  <!-- ail sdd.from: complete -->
- **R138.2** (derived) caller -> complete: integration test `src/checkpoint/complete.spec.ts` `marks the checkpoint completed in its front matter and keeps the file`.
  <!-- ail sdd.from: complete -->

## R139

- **R139.1** (derived) caller -> complete: [complete intent](../../../../src/checkpoint/complete.spec.md#intent).
  <!-- ail sdd.from: complete -->
- **R139.2** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R139.3** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R139.4** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R139.5** (derived) caller -> complete: integration test `src/checkpoint/complete.spec.ts` `is nothing to wait for`.
  <!-- ail sdd.from: complete -->

## R140

- **R140.1** (derived) caller -> complete: [complete intent](../../../../src/checkpoint/complete.spec.md#intent).
  <!-- ail sdd.from: complete -->
- **R140.2** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R140.3** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R140.4** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R140.5** (derived) caller -> complete: integration test `src/checkpoint/complete.spec.ts` `is reopened by a rewrite`.
  <!-- ail sdd.from: complete -->

## R142

- **R142.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `prune-dry-run`, `prune-confirm`.
  <!-- ail sdd.from: skill -->
- **R142.2** (derived) caller -> prune: [prune intent](../../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->
- **R142.3** (derived) caller -> command: [command intent](../../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R142.4** (derived) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `deletes nothing on a dry run, even with yes`.
  <!-- ail sdd.from: prune -->

## R143

- **R143.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `prune-dry-run`, `prune-confirm`.
  <!-- ail sdd.from: skill -->
- **R143.2** (derived) caller -> prune: [prune intent](../../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->
- **R143.3** (derived) caller -> command: [command intent](../../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R143.4** (derived) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `deletes nothing when a named slug is not completed`.
  <!-- ail sdd.from: prune -->

## R144

- **R144.1** (derived) caller -> prune: [prune intent](../../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->
- **R144.2** (derived) caller -> delete: [delete intent](../../../../src/checkpoint/delete.spec.md#intent).
  <!-- ail sdd.from: delete -->
- **R144.3** (derived) caller -> prune: integration test `src/checkpoint/prune.spec.ts` `leaves the deletion of a committed copy unstaged`.
  <!-- ail sdd.from: prune -->

## R145

- **R145.1** (derived) caller -> delete: [delete intent](../../../../src/checkpoint/delete.spec.md#intent).
  <!-- ail sdd.from: delete -->
- **R145.2** (derived) caller -> command: [command intent](../../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R145.3** (derived) caller -> delete: integration test `src/checkpoint/delete.spec.ts` `leaves the deletion of a committed copy unstaged with unstaged`.
  <!-- ail sdd.from: delete -->

## R146

- **R146.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `prune-dry-run`.
  <!-- ail sdd.from: skill -->
- **R146.2** (derived) caller -> prune: [prune intent](../../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->

## R147

- **R147.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R147.2** (derived) caller -> prune: [prune intent](../../../../src/checkpoint/prune.spec.md#intent). Tests: checkpoint cases `prune-confirm`.
  <!-- ail sdd.from: prune -->

## R148

- **R148.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R148.2** (derived) caller -> prune: [prune intent](../../../../src/checkpoint/prune.spec.md#intent). Tests: checkpoint cases `prune-confirm`.
  <!-- ail sdd.from: prune -->

## R155

- **R155.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R155.2** (derived) caller -> prune: [prune intent](../../../../src/checkpoint/prune.spec.md#intent). Tests: checkpoint cases `prune-confirm`.
  <!-- ail sdd.from: prune -->

## R159

- **R159.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `prune-dry-run`.
  <!-- ail sdd.from: skill -->
- **R159.2** (derived) caller -> prune: [prune intent](../../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->

## R195

- **R195.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R202

- **R202.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R203

- **R203.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R204

- **R204.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R205

- **R205.1** (derived) caller -> prune: [prune intent](../../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->

## R206

- **R206.1** (derived) caller -> prune: [prune intent](../../../../src/checkpoint/prune.spec.md#intent).
  <!-- ail sdd.from: prune -->

## R207

- **R207.1** (derived) caller -> complete: [complete intent](../../../../src/checkpoint/complete.spec.md#intent).
  <!-- ail sdd.from: complete -->

## R208

- **R208.1** (derived) caller -> complete: [complete intent](../../../../src/checkpoint/complete.spec.md#intent). Tests: none.
  <!-- ail sdd.from: complete -->

## R209

- **R209.1** (derived) caller -> delete: [delete intent](../../../../src/checkpoint/delete.spec.md#intent). Tests: none.
  <!-- ail sdd.from: delete -->

## R210

- **R210.1** (derived) caller -> delete: [delete intent](../../../../src/checkpoint/delete.spec.md#intent). Tests: see the code spec.
  <!-- ail sdd.from: delete -->

## R211

- **R211.1** (derived) caller -> delete: [delete intent](../../../../src/checkpoint/delete.spec.md#intent). Tests: see the code spec.
  <!-- ail sdd.from: delete -->
