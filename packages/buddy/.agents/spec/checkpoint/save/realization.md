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
  ail.imports.handoff: ../../../../src/checkpoint/handoff.ts
---

# Realization: save

The realization of the [save](spec.md) project spec: for each criterion, the pieces that carry it out
and the tests and eval cases that stand on them. The skill follows its instructions and calls the command,
which calls one module.

## R1

- **R1.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R2

- **R2.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-one-topic`, `save-commit`.
  <!-- ail sdd.from: skill -->
- **R2.2** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R2.3** (derived) caller -> write: integration test `src/checkpoint/write.spec.ts` `replaces an existing checkpoint and ends the file with a newline`.
  <!-- ail sdd.from: write -->

## R3

- **R3.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-one-topic`, `save-commit`.
  <!-- ail sdd.from: skill -->
- **R3.2** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R3.3** (derived) caller -> command: [command intent](../../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R3.4** (derived) caller -> write: integration test `src/checkpoint/write.spec.ts` `accepts a checkpoint with front matter, NEXT and Not in git`.
  <!-- ail sdd.from: write -->
- **R3.5** (derived) caller -> command: integration test `src/skills/checkpoint.spec.ts` `write exits 2 on a checkpoint the format does not allow`.
  <!-- ail sdd.from: command -->

## R4

- **R4.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R5

- **R5.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R5.2** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->

## R6

- **R6.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-continues`.
  <!-- ail sdd.from: skill -->
- **R6.2** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R6.3** (derived) caller -> write: integration test `src/checkpoint/write.spec.ts` `merges the old checkpoint's dead ends into the new one`.
  <!-- ail sdd.from: write -->

## R7

- **R7.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-plan`.
  <!-- ail sdd.from: skill -->

## R8

- **R8.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R9

- **R9.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-outside-repo`.
  <!-- ail sdd.from: skill -->
- **R9.2** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R9.3** (derived) caller -> write: integration test `src/checkpoint/write.spec.ts` `is the repo the path is in`.
  <!-- ail sdd.from: write -->

## R10

- **R10.1** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R10.2** (derived) caller -> write: integration test `src/checkpoint/write.spec.ts` `derives repo, branch and commit from the checkout, keeps created, and removes a resumed block`.
  <!-- ail sdd.from: write -->
- **R10.3** (derived) caller -> write: integration test `src/checkpoint/write.spec.ts` `keeps this session's resumed block with keepResumed`.
  <!-- ail sdd.from: write -->

## R11

- **R11.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R12

- **R12.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-one-topic`.
  <!-- ail sdd.from: skill -->

## R13

- **R13.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-one-topic`, `save-commit`, `save-outside-repo`.
  <!-- ail sdd.from: skill -->

## R19

- **R19.1** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R19.2** (derived) caller -> store: [store intent](../../../../src/checkpoint/store.spec.md#intent).
  <!-- ail sdd.from: store -->
- **R19.3** (derived) caller -> write: integration test `src/checkpoint/write.spec.ts` `keeps the given fields in the home folder, with none for a missing branch and commit`.
  <!-- ail sdd.from: write -->
- **R19.4** (derived) caller -> write: integration test `src/checkpoint/write.spec.ts` `is the home folder with toHome, or outside a repo`.
  <!-- ail sdd.from: write -->

## R20

- **R20.1** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R20.2** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R20.3** (derived) caller -> store: integration test `src/checkpoint/store.spec.ts` `moves to the store on save, from the common git dir and the store root`.
  <!-- ail sdd.from: store -->

## R57

- **R57.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R60

- **R60.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R61

- **R61.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R62

- **R62.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R62.2** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R62.3** (derived) caller -> write: integration test `src/checkpoint/write.spec.ts` `keeps the given fields in the home folder, with none for a missing branch and commit`.
  <!-- ail sdd.from: write -->

## R63

- **R63.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R63.2** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R63.3** (derived) caller -> write: integration test `src/checkpoint/write.spec.ts` `refuses to overwrite a checkpoint another session resumed since, unless forced`.
  <!-- ail sdd.from: write -->
- **R63.4** (derived) caller -> store: integration test `src/checkpoint/store.spec.ts` `is not overwritten on save when another session resumed it`.
  <!-- ail sdd.from: store -->

## R85

- **R85.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-one-topic`, `save-commit`.
  <!-- ail sdd.from: skill -->
- **R85.2** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->

## R86

- **R86.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-one-topic`, `save-commit`.
  <!-- ail sdd.from: skill -->
- **R86.2** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R86.3** (derived) caller -> command: [command intent](../../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->

## R87

- **R87.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-one-topic`, `save-commit`.
  <!-- ail sdd.from: skill -->
- **R87.2** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R87.3** (derived) caller -> command: [command intent](../../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R87.4** (derived) caller -> write: integration test `src/checkpoint/write.spec.ts` `accepts a checkpoint with front matter, NEXT and Not in git`.
  <!-- ail sdd.from: write -->
- **R87.5** (derived) caller -> command: integration test `src/skills/checkpoint.spec.ts` `write exits 2 on a checkpoint the format does not allow`.
  <!-- ail sdd.from: command -->

## R88

- **R88.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R89

- **R89.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R89.2** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->

## R90

- **R90.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-plan`.
  <!-- ail sdd.from: skill -->

## R91

- **R91.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R92

- **R92.1** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R92.2** (derived) caller -> write: integration test `src/checkpoint/write.spec.ts` `derives repo, branch and commit from the checkout, keeps created, and removes a resumed block`.
  <!-- ail sdd.from: write -->

## R93

- **R93.1** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->

## R94

- **R94.1** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R94.2** (derived) caller -> write: integration test `src/checkpoint/write.spec.ts` `keeps this session's resumed block with keepResumed`.
  <!-- ail sdd.from: write -->

## R95

- **R95.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-one-topic`.
  <!-- ail sdd.from: skill -->

## R96

- **R96.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-one-topic`, `save-commit`, `save-outside-repo`.
  <!-- ail sdd.from: skill -->
- **R96.2** (derived) caller -> handoff: [handoff intent](../../../../src/checkpoint/handoff.spec.md#intent).
  <!-- ail sdd.from: handoff -->

## R97

- **R97.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-one-topic`, `save-commit`, `save-outside-repo`.
  <!-- ail sdd.from: skill -->
- **R97.2** (derived) caller -> handoff: [handoff intent](../../../../src/checkpoint/handoff.spec.md#intent).
  <!-- ail sdd.from: handoff -->

## R101

- **R101.1** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R101.2** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R102

- **R102.1** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R102.2** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R103

- **R103.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R104

- **R104.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R105

- **R105.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R106

- **R106.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-unattended-two`.
  <!-- ail sdd.from: skill -->

## R107

- **R107.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R108

- **R108.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R108.2** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->

## R109

- **R109.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R109.2** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->

## R110

- **R110.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R110.2** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->

## R111

- **R111.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R111.2** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->

## R154

- **R154.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R161

- **R161.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-mission`.
  <!-- ail sdd.from: skill -->

## R169

- **R169.1** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R169.2** (derived) caller -> write: integration test `src/checkpoint/repo-host.spec.ts` `is added to an owner/name checkpoint when it is next written`.
  <!-- ail sdd.from: write -->

## R172

- **R172.1** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R172.2** (derived) caller -> write: integration test `src/checkpoint/repo-host.spec.ts` `is added to an owner/name checkpoint when it is next written`.
  <!-- ail sdd.from: write -->

## R173

- **R173.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R197

- **R197.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R199

- **R199.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R200

- **R200.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R206

- **R206.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R207

- **R207.1** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->

## R208

- **R208.1** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->

## R209

- **R209.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## Untraced

- R161
- R106

## R210

- **R210.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint case `save-new-direction`.
  <!-- ail sdd.from: skill -->

## R211

- **R211.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint case `save-new-work`.
  <!-- ail sdd.from: skill -->

## R212

- **R212.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: none, no case makes two readings.
  <!-- ail sdd.from: skill -->

## R214

- **R214.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint case `save-held-work`.
  <!-- ail sdd.from: skill -->

## R215

- **R215.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: none.
  <!-- ail sdd.from: skill -->
