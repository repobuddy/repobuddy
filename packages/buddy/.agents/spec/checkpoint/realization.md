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
  ail.imports.bare: ../../../src/checkpoint/bare.ts
  ail.imports.pick: ../../../src/checkpoint/pick.ts
---

# Realization: checkpoint

The realization of the [checkpoint](spec.md) project spec: for each criterion, the pieces that carry it out
and the tests and eval cases that stand on them. The skill follows its instructions and calls the command,
which calls one module.

## R14

- **R14.2** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `bare-save`.
  <!-- ail sdd.from: skill -->
- **R14.3** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->
- **R14.4** (derived) caller -> bare: integration test `src/checkpoint/bare.spec.ts` `resumes in a fresh session and saves work that is not saved`.
  <!-- ail sdd.from: bare -->

## R15

- **R15.1** (derived) caller -> store: [store intent](../../../src/checkpoint/store.spec.md#intent).
  <!-- ail sdd.from: store -->
- **R15.2** (derived) caller -> store: integration test `src/checkpoint/store.spec.ts` `survives a re-clone, with repo, branch and commit in the front matter`.
  <!-- ail sdd.from: store -->
- **R15.3** (derived) caller -> store: integration test `src/checkpoint/store.spec.ts` `shares one key across its worktrees, and keeps it when deleted and made again in place`.
  <!-- ail sdd.from: store -->

## R16

- **R16.1** (derived) caller -> store: [store intent](../../../src/checkpoint/store.spec.md#intent).
  <!-- ail sdd.from: store -->
- **R16.2** (derived) caller -> store: integration test `src/checkpoint/store.spec.ts` `keeps apart the same owner/name on two hosts, and a fork from its upstream`.
  <!-- ail sdd.from: store -->

## R17

- **R17.1** (derived) caller -> store: [store intent](../../../src/checkpoint/store.spec.md#intent).
  <!-- ail sdd.from: store -->
- **R17.2** (derived) caller -> store: integration test `src/checkpoint/store.spec.ts` `gives two folders of one name with no remote their own keys`.
  <!-- ail sdd.from: store -->
- **R17.3** (derived) caller -> store: integration test `src/checkpoint/store.spec.ts` `shares one key across its worktrees, and keeps it when deleted and made again in place`.
  <!-- ail sdd.from: store -->

## R18

- **R18.1** (derived) caller -> store: [store intent](../../../src/checkpoint/store.spec.md#intent).
  <!-- ail sdd.from: store -->

## R56

- **R56.1** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `help`.
  <!-- ail sdd.from: skill -->

## R77

- **R77.1** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R80

- **R80.1** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R82

- **R82.2** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R82.3** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->
- **R82.4** (derived) caller -> bare: integration test `src/checkpoint/bare.spec.ts` `offers the checkpoints outside an empty repository, and nothing when nobody answers`.
  <!-- ail sdd.from: bare -->

## R98

- **R98.1** (derived) caller -> store: [store intent](../../../src/checkpoint/store.spec.md#intent).
  <!-- ail sdd.from: store -->
- **R98.2** (derived) caller -> store: integration test `src/checkpoint/store.spec.ts` `shares one key across its worktrees, and keeps it when deleted and made again in place`.
  <!-- ail sdd.from: store -->

## R99

- **R99.1** (derived) caller -> store: [store intent](../../../src/checkpoint/store.spec.md#intent).
  <!-- ail sdd.from: store -->

## R100

- **R100.1** (derived) caller -> store: [store intent](../../../src/checkpoint/store.spec.md#intent).
  <!-- ail sdd.from: store -->
- **R100.2** (derived) caller -> store: integration test `src/checkpoint/store.spec.ts` `shares one key across its worktrees, and keeps it when deleted and made again in place`.
  <!-- ail sdd.from: store -->

## R152

- **R152.1** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `help`.
  <!-- ail sdd.from: skill -->

## R153

- **R153.1** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `bare-save-updates`.
  <!-- ail sdd.from: skill -->
- **R153.2** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->

## R156

- **R156.2** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R156.3** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->
- **R156.4** (derived) caller -> bare: integration test `src/checkpoint/bare.spec.ts` `saves the one unfinished checkpoint of a session that stayed on it, in another repository too`.
  <!-- ail sdd.from: bare -->

## R157

- **R157.2** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R157.3** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->
- **R157.4** (derived) caller -> bare: integration test `src/checkpoint/bare.spec.ts` `shows the help outside a repository, offering the checkpoints outside the folder`.
  <!-- ail sdd.from: bare -->

## R162

- **R162.1** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `bare-only-completed`.
  <!-- ail sdd.from: skill -->
- **R162.2** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->
- **R162.3** (derived) caller -> pick: [pick intent](../../../src/checkpoint/pick.spec.md#intent).
  <!-- ail sdd.from: pick -->
- **R162.4** (derived) caller -> bare: integration test `src/checkpoint/bare.spec.ts` `asks whether to delete when only completed checkpoints are left`.
  <!-- ail sdd.from: bare -->

## R170

- **R170.1** (derived) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R170.2** (derived) caller -> resume: [resume intent](../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R170.3** (derived) caller -> write: [write intent](../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R170.4** (derived) caller -> list: integration test `src/checkpoint/repo-host.spec.ts` `is not listed, shown, resumed, moved, pruned or deleted by the same name on another host`.
  <!-- ail sdd.from: list -->
- **R170.5** (derived) caller -> list: integration test `src/checkpoint/repo-host.spec.ts` `is listed, resumed and moved in its own repo`.
  <!-- ail sdd.from: list -->

## R171

- **R171.1** (derived) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->

## R185

- **R185.1** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R185.2** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->
- **R185.3** (derived) caller -> bare: integration test `src/checkpoint/bare.spec.ts` `shows the help outside a repository, offering the checkpoints outside the folder`.
  <!-- ail sdd.from: bare -->

## R186

- **R186.1** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R186.2** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->
- **R186.3** (derived) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R186.4** (derived) caller -> list: integration test `src/checkpoint/answer.spec.ts` `leaves out this repository, and says which nearby ones are completed`.
  <!-- ail sdd.from: list -->

## R187

- **R187.1** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R193

- **R193.2** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). 
  <!-- ail sdd.from: skill -->
- **R193.3** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->

## R231

- **R231.1** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `bare-list-unattended`, `bare-list-own`, `bare-list-strayed`.
  <!-- ail sdd.from: skill -->
- **R231.2** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->
- **R231.3** (derived) caller -> bare: integration test `src/checkpoint/bare.spec.ts` `lists the unfinished ones, its own first, for two of its own or strayed work`.
  <!-- ail sdd.from: bare -->

## R232

- **R232.1** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `bare-list-unattended`, `bare-list-own`, `bare-list-strayed`.
  <!-- ail sdd.from: skill -->
- **R232.2** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->
- **R232.3** (derived) caller -> bare: integration test `src/checkpoint/bare.spec.ts` `lists the unfinished ones, its own first, for two of its own or strayed work`.
  <!-- ail sdd.from: bare -->

## R233

- **R233.1** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `bare-list-unattended`, `bare-list-own`, `bare-list-strayed`.
  <!-- ail sdd.from: skill -->
- **R233.2** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->
- **R233.3** (derived) caller -> bare: integration test `src/checkpoint/bare.spec.ts` `lists the unfinished ones, its own first, for two of its own or strayed work`.
  <!-- ail sdd.from: bare -->

## R234

- **R234.1** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R234.2** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->
