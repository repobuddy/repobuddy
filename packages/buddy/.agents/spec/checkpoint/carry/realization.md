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
---

# Realization: carry

The realization of the [carry](spec.md) project spec: for each criterion, the pieces that carry it out
and the tests and eval cases that stand on them. The skill follows its instructions and calls the command,
which calls one module.

## R53

- **R53.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-commit`.
  <!-- ail sdd.from: skill -->
- **R53.2** (derived) caller -> commit: [commit intent](../../../../src/checkpoint/commit.spec.md#intent).
  <!-- ail sdd.from: commit -->
- **R53.3** (derived) caller -> commit: integration test `src/checkpoint/commit.spec.ts` `copies the checkpoints into the checkout and commits only them`.
  <!-- ail sdd.from: commit -->
- **R53.4** (derived) caller -> commit: integration test `src/checkpoint/commit.spec.ts` `commits under the message given, for the repo convention`.
  <!-- ail sdd.from: commit -->

## R54

- **R54.1** (derived) caller -> commit: [commit intent](../../../../src/checkpoint/commit.spec.md#intent).
  <!-- ail sdd.from: commit -->
- **R54.2** (derived) caller -> commit: integration test `src/checkpoint/commit.spec.ts` `commits nothing when a copy would leak a path`.
  <!-- ail sdd.from: commit -->

## R55

- **R55.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `save-commit-convention`.
  <!-- ail sdd.from: skill -->
- **R55.2** (derived) caller -> commit: [commit intent](../../../../src/checkpoint/commit.spec.md#intent).
  <!-- ail sdd.from: commit -->
- **R55.3** (derived) caller -> commit: integration test `src/checkpoint/commit.spec.ts` `commits under the message given, for the repo convention`.
  <!-- ail sdd.from: commit -->

## R74

- **R74.1** (derived) caller -> commit: [commit intent](../../../../src/checkpoint/commit.spec.md#intent).
  <!-- ail sdd.from: commit -->
- **R74.2** (derived) caller -> commit: integration test `src/checkpoint/commit.spec.ts` `commits nothing when a copy would leak a path`.
  <!-- ail sdd.from: commit -->

## R75

- **R75.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R76

- **R76.1** (derived) caller -> commit: [commit intent](../../../../src/checkpoint/commit.spec.md#intent).
  <!-- ail sdd.from: commit -->
- **R76.2** (derived) caller -> command: [command intent](../../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R76.3** (derived) caller -> commit: integration test `src/checkpoint/commit.spec.ts` `drops a committed copy in the same commit, or alone`.
  <!-- ail sdd.from: commit -->

## R149

- **R149.1** (derived) caller -> commit: [commit intent](../../../../src/checkpoint/commit.spec.md#intent).
  <!-- ail sdd.from: commit -->
- **R149.2** (derived) caller -> commit: integration test `src/checkpoint/commit.spec.ts` `commits nothing when a copy would leak a path`.
  <!-- ail sdd.from: commit -->

## R150

- **R150.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R151

- **R151.1** (derived) caller -> commit: [commit intent](../../../../src/checkpoint/commit.spec.md#intent).
  <!-- ail sdd.from: commit -->
- **R151.2** (derived) caller -> command: [command intent](../../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R151.3** (derived) caller -> commit: integration test `src/checkpoint/commit.spec.ts` `drops a committed copy in the same commit, or alone`.
  <!-- ail sdd.from: commit -->

## R160

- **R160.1** (derived) caller -> commit: [commit intent](../../../../src/checkpoint/commit.spec.md#intent).
  <!-- ail sdd.from: commit -->
- **R160.2** (derived) caller -> command: [command intent](../../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->

## R205

- **R205.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R206

- **R206.1** (derived) caller -> commit: [commit intent](../../../../src/checkpoint/commit.spec.md#intent).
  <!-- ail sdd.from: commit -->
