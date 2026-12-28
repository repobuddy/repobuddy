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
the three `wrap-up-*` cases and `route-wrap-up-for-now` passed 3 of 3, and `route-wrap-up` 2 of 3: one run took
"Wrap up." as a request to finish the work and never loaded the skill.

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

## R231

- **R231.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R231.2** (derived) caller -> started: [started intent](../../../../src/checkpoint/started.spec.md#intent).
  <!-- ail sdd.from: started -->

## R232

- **R232.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R233

- **R233.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: none, a run cannot start in a linked worktree.
  <!-- ail sdd.from: skill -->

## R234

- **R234.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint case `wrap-up-believed-done`, for a worktree the session made.
  <!-- ail sdd.from: skill -->

## R235

- **R235.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: none, a run cannot start in a linked worktree.
  <!-- ail sdd.from: skill -->

## R236

- **R236.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: none, no case leaves the session on a merged branch.
  <!-- ail sdd.from: skill -->

## R237

- **R237.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint case `wrap-up-believed-done`.
  <!-- ail sdd.from: skill -->

## R238

- **R238.1** (derived) caller -> started: [started intent](../../../../src/checkpoint/started.spec.md#intent). Tests: see the code spec.
  <!-- ail sdd.from: started -->
