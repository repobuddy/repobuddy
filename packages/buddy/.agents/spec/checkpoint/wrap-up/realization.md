---
metadata:
  ail: "1.0"
  ail.implements.checkpoint: ./spec.md
  ail.imports.started: ../../../../src/checkpoint/started.ts
  ail.imports.command: ../../../../src/skills/checkpoint.ts
  ail.imports.skill: ../../../../skills/checkpoint/SKILL.md
---

# Realization: wrap-up

The realization of the [wrap-up](spec.md) project spec: for each criterion, the pieces that carry it out and
the tests and eval cases that stand on them. When last run, on 2026-12-27,
`wrap-up-believed-done` and `wrap-up-publish-failed` passed, and `wrap-up-returned` failed C40: one item left in
each reply did not name who acts. The report has since given each item a field for it, and no case has been
run again. The routing cases have not been run.

## R215

- **R215.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `wrap-up-believed-done`, `wrap-up-returned`, `wrap-up-publish-failed`.
  <!-- ail sdd.from: skill -->

## R216

- **R216.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `wrap-up-believed-done`, `wrap-up-returned`.
  <!-- ail sdd.from: skill -->

## R229

- **R229.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `wrap-up-believed-done`.
  <!-- ail sdd.from: skill -->

## R217

- **R217.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases none.
  <!-- ail sdd.from: skill -->
- **R217.2** (derived) caller -> started: [started intent](../../../../src/checkpoint/started.spec.md#intent). Test: `src/checkpoint/started.spec.ts`.
  <!-- ail sdd.from: started -->

## R218

- **R218.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases none.
  <!-- ail sdd.from: skill -->
- **R218.2** (derived) caller -> started: [started intent](../../../../src/checkpoint/started.spec.md#intent). Test: `src/checkpoint/started.spec.ts`.
  <!-- ail sdd.from: started -->

## R219

- **R219.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `wrap-up-returned`.
  <!-- ail sdd.from: skill -->

## R230

- **R230.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `wrap-up-returned`.
  <!-- ail sdd.from: skill -->

## R220

- **R220.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `wrap-up-publish-failed`.
  <!-- ail sdd.from: skill -->

## R221

- **R221.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `wrap-up-believed-done`.
  <!-- ail sdd.from: skill -->

## R222

- **R222.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `wrap-up-believed-done`.
  <!-- ail sdd.from: skill -->

## R223

- **R223.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `wrap-up-returned`.
  <!-- ail sdd.from: skill -->

## R224

- **R224.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `wrap-up-returned`, `wrap-up-publish-failed`.
  <!-- ail sdd.from: skill -->

## R225

- **R225.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `wrap-up-returned`, `wrap-up-publish-failed`.
  <!-- ail sdd.from: skill -->

## R226

- **R226.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases none.
  <!-- ail sdd.from: skill -->

## R227

- **R227.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `route-wrap-up`, `route-wrap-up-for-now`.
  <!-- ail sdd.from: skill -->

## R228

- **R228.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases none.
  <!-- ail sdd.from: skill -->
