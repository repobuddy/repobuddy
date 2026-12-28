---
metadata:
  ail: "0.1"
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
  ail.imports.pick: ../../../../src/checkpoint/pick.ts
---

# Realization: list

The realization of the [list](spec.md) project spec: for each criterion, the pieces that carry it out
and the tests and eval cases that stand on them. The skill follows its instructions and calls the command,
which calls one module.

## R36

- **R36.1** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R36.2** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `list-outside-repo`.
  <!-- ail sdd.from: skill -->
- **R36.3** (derived) caller -> list: integration test `src/checkpoint/list.spec.ts` `lists the common dir, the checkout and matching home checkpoints, newest updated first`.
  <!-- ail sdd.from: list -->
- **R36.4** (derived) caller -> list: integration test `src/checkpoint/list.spec.ts` `lists the unfinished plans in .cursor/plans and .agents/plans, and skips finished ones`.
  <!-- ail sdd.from: list -->

## R37

- **R37.1** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R37.2** (derived) caller -> list: integration test `src/checkpoint/list.spec.ts` `lists a slug once, from the newest copy, the common dir winning a tie`.
  <!-- ail sdd.from: list -->

## R38

- **R38.1** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R38.2** (derived) caller -> list: integration test `src/checkpoint/list.spec.ts` `renders each row`.
  <!-- ail sdd.from: list -->
- **R38.3** (derived) caller -> list: integration test `src/checkpoint/list.spec.ts` `names the worktree that holds the branch, and none when no checkout does`.
  <!-- ail sdd.from: list -->

## R39

- **R39.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R39.2** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R39.3** (derived) caller -> list: integration test `src/checkpoint/answer.spec.ts` `leaves out this repository, and says which nearby ones are completed`.
  <!-- ail sdd.from: list -->

## R40

- **R40.1** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R40.2** (derived) caller -> store: integration test `src/checkpoint/store.spec.ts` `lists this repo's checkpoints, and every repo's with --all`.
  <!-- ail sdd.from: store -->

## R41

- **R41.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `list-two`, `list-plan`.
  <!-- ail sdd.from: skill -->
- **R41.2** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->

## R42

- **R42.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R42.2** (derived) caller -> show: [show intent](../../../../src/checkpoint/show.spec.md#intent).
  <!-- ail sdd.from: show -->
- **R42.3** (derived) caller -> pick: [pick intent](../../../../src/checkpoint/pick.spec.md#intent).
  <!-- ail sdd.from: pick -->
- **R42.4** (derived) caller -> show: integration test `src/checkpoint/answer.spec.ts` `opens the plan when the checkpoint is completed`.
  <!-- ail sdd.from: show -->

## R43

- **R43.1** (derived) caller -> show: [show intent](../../../../src/checkpoint/show.spec.md#intent).
  <!-- ail sdd.from: show -->
- **R43.2** (derived) caller -> show: integration test `src/checkpoint/show.spec.ts` `rejects an unknown slug, a missing path, and a file that is no checkpoint`.
  <!-- ail sdd.from: show -->

## R66

- **R66.1** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R66.2** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R66.3** (derived) caller -> list: integration test `src/checkpoint/list.spec.ts` `says there are none and names the folders`.
  <!-- ail sdd.from: list -->

## R67

- **R67.1** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R67.2** (derived) caller -> command: [command intent](../../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R67.3** (derived) caller -> list: integration test `src/checkpoint/list.spec.ts` `throws NotARepoError for a repo path outside a repo`.
  <!-- ail sdd.from: list -->
- **R67.4** (derived) caller -> command: integration test `src/skills/checkpoint.spec.ts` `exits 1 when the repo path is not in a repo`.
  <!-- ail sdd.from: command -->

## R68

- **R68.1** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R68.2** (derived) caller -> list: integration test `src/checkpoint/list.spec.ts` `finds the repos under the folder that hold checkpoints outside a repo, once per common dir`.
  <!-- ail sdd.from: list -->
- **R68.3** (derived) caller -> list: integration test `src/checkpoint/list.spec.ts` `reads every home checkpoint outside a repo`.
  <!-- ail sdd.from: list -->

## R69

- **R69.1** (derived) caller -> show: [show intent](../../../../src/checkpoint/show.spec.md#intent).
  <!-- ail sdd.from: show -->
- **R69.2** (derived) caller -> command: [command intent](../../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R69.3** (derived) caller -> show: integration test `src/checkpoint/show.spec.ts` `rejects an unknown slug, a missing path, and a file that is no checkpoint`.
  <!-- ail sdd.from: show -->
- **R69.4** (derived) caller -> command: integration test `src/skills/checkpoint.spec.ts` `show of an unknown checkpoint exits non-zero with the reason`.
  <!-- ail sdd.from: command -->

## R129

- **R129.1** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R129.2** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `list-outside-repo`.
  <!-- ail sdd.from: skill -->
- **R129.3** (derived) caller -> list: integration test `src/checkpoint/list.spec.ts` `lists the unfinished plans in .cursor/plans and .agents/plans, and skips finished ones`.
  <!-- ail sdd.from: list -->

## R130

- **R130.1** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->

## R131

- **R131.1** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->

## R132

- **R132.1** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->

## R133

- **R133.1** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R133.2** (derived) caller -> list: integration test `src/checkpoint/list.spec.ts` `marks waits on only for a depends-on that still has a checkpoint`.
  <!-- ail sdd.from: list -->

## R134

- **R134.1** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R134.2** (derived) caller -> list: integration test `src/checkpoint/list.spec.ts` `is alive while the process runs the recorded session`.
  <!-- ail sdd.from: list -->
- **R134.3** (derived) caller -> list: integration test `src/checkpoint/list.spec.ts` `is unknown when it cannot be checked, never dead`.
  <!-- ail sdd.from: list -->
- **R134.4** (derived) caller -> list: integration test `src/checkpoint/list.spec.ts` `is dead when the pid is gone, runs something else, or restarted`.
  <!-- ail sdd.from: list -->

## R135

- **R135.1** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->

## R136

- **R136.1** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R136.2** (derived) caller -> list: integration test `src/checkpoint/list.spec.ts` `finds the repos under the folder that hold checkpoints outside a repo, once per common dir`.
  <!-- ail sdd.from: list -->

## R178

- **R178.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R178.2** (derived) caller -> show: [show intent](../../../../src/checkpoint/show.spec.md#intent).
  <!-- ail sdd.from: show -->
- **R178.3** (derived) caller -> pick: [pick intent](../../../../src/checkpoint/pick.spec.md#intent).
  <!-- ail sdd.from: pick -->
- **R178.4** (derived) caller -> show: integration test `src/checkpoint/answer.spec.ts` `shows both`.
  <!-- ail sdd.from: show -->

## R201

- **R201.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R202

- **R202.1** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->

## Untraced

- R39
- R178
- R42

## R203

- **R203.1** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent). Tests: none.
  <!-- ail sdd.from: list -->

## R204

- **R204.1** (derived) caller -> show: [show intent](../../../../src/checkpoint/show.spec.md#intent). Tests: see the code spec.
  <!-- ail sdd.from: show -->

## R205

- **R205.1** (derived) caller -> show: [show intent](../../../../src/checkpoint/show.spec.md#intent). Tests: see the code spec.
  <!-- ail sdd.from: show -->

## R206

- **R206.1** (derived) caller -> show: [show intent](../../../../src/checkpoint/show.spec.md#intent). Tests: none.
  <!-- ail sdd.from: show -->
