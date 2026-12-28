---
metadata:
  ail: "1.0"
  ail.implements.spec: ./spec.md
  ail.imports.checkpoint: ../../../../skills/checkpoint/SKILL.md
  ail.imports.bare: ../../../../src/checkpoint/bare.ts
  ail.imports.pick: ../../../../src/checkpoint/pick.ts
---

# Realization: bare

## R1

- **R1.2** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `bare-save`.
  <!-- ail sdd.from: checkpoint -->
- **R1.3** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->
- **R1.4** (derived) caller -> bare: integration test `src/checkpoint/bare.spec.ts` `resumes in a fresh session and saves work that is not saved`.
  <!-- ail sdd.from: bare -->

## R2

- **R2.1** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: checkpoint -->

## R3

- **R3.1** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `bare-list-unattended`, `bare-list-own`, `bare-list-strayed`.
  <!-- ail sdd.from: checkpoint -->
- **R3.2** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->
- **R3.3** (derived) caller -> bare: integration test `src/checkpoint/bare.spec.ts` `lists the unfinished ones, its own first, for two of its own or strayed work`.
  <!-- ail sdd.from: bare -->

## R4

- **R4.1** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `bare-list-unattended`, `bare-list-own`, `bare-list-strayed`.
  <!-- ail sdd.from: checkpoint -->
- **R4.2** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->
- **R4.3** (derived) caller -> bare: integration test `src/checkpoint/bare.spec.ts` `lists the unfinished ones, its own first, for two of its own or strayed work`.
  <!-- ail sdd.from: bare -->

## R5

- **R5.1** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `bare-list-unattended`, `bare-list-own`, `bare-list-strayed`.
  <!-- ail sdd.from: checkpoint -->
- **R5.2** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->
- **R5.3** (derived) caller -> bare: integration test `src/checkpoint/bare.spec.ts` `lists the unfinished ones, its own first, for two of its own or strayed work`.
  <!-- ail sdd.from: bare -->

## R6

- **R6.2** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: checkpoint -->
- **R6.3** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->
- **R6.4** (derived) caller -> bare: integration test `src/checkpoint/bare.spec.ts` `offers the checkpoints outside an empty repository, and nothing when nobody answers`.
  <!-- ail sdd.from: bare -->

## R7

- **R7.1** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `bare-save-updates`.
  <!-- ail sdd.from: checkpoint -->
- **R7.2** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->

## R8

- **R8.2** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: checkpoint -->
- **R8.3** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->
- **R8.4** (derived) caller -> bare: integration test `src/checkpoint/bare.spec.ts` `saves the one unfinished checkpoint of a session that stayed on it, in another repository too`.
  <!-- ail sdd.from: bare -->

## R9

- **R9.2** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: checkpoint -->
- **R9.3** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->
- **R9.4** (derived) caller -> bare: integration test `src/checkpoint/bare.spec.ts` `shows the help outside a repository, offering the checkpoints outside the folder`.
  <!-- ail sdd.from: bare -->

## R10

- **R10.1** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `bare-only-completed`.
  <!-- ail sdd.from: checkpoint -->
- **R10.2** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->
- **R10.3** (derived) caller -> pick: [pick intent](../../../src/checkpoint/pick.spec.md#intent).
  <!-- ail sdd.from: pick -->
- **R10.4** (derived) caller -> bare: integration test `src/checkpoint/bare.spec.ts` `asks whether to delete when only completed checkpoints are left`.
  <!-- ail sdd.from: bare -->

## R11

- **R11.1** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: checkpoint -->
- **R11.2** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->
