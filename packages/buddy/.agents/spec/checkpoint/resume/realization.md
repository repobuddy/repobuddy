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

# Realization: resume

The realization of the [resume](spec.md) project spec: for each criterion, the pieces that carry it out
and the tests and eval cases that stand on them. The skill follows its instructions and calls the command,
which calls one module.

## R21

- **R21.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R21.2** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R21.3** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->

## R22

- **R22.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R22.2** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R22.3** (derived) caller -> list: integration test `src/checkpoint/list.spec.ts` `lists another repo given its path, with here meaning the current checkout only`.
  <!-- ail sdd.from: list -->

## R23

- **R23.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-outside-repo`.
  <!-- ail sdd.from: skill -->
- **R23.2** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R23.3** (derived) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `is not found, and names the repo under the current folder that holds it`.
  <!-- ail sdd.from: resume -->

## R25

- **R25.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-other-worktree`.
  <!-- ail sdd.from: skill -->
- **R25.2** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R25.3** (derived) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `stops with the exact line when another checkout holds the branch, and writes nothing`.
  <!-- ail sdd.from: resume -->
- **R25.4** (derived) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `stops when no checkout holds the branch`.
  <!-- ail sdd.from: resume -->

## R26

- **R26.1** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R26.2** (derived) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `reports the commits since the checkpoint with their range, and asks`.
  <!-- ail sdd.from: resume -->
- **R26.3** (derived) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `reports a commit that is not in the history`.
  <!-- ail sdd.from: resume -->
- **R26.4** (derived) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `reports a dependency that still has a checkpoint`.
  <!-- ail sdd.from: resume -->
- **R26.5** (derived) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `names a missing ## Not in git change, and leaves prose items to check by hand`.
  <!-- ail sdd.from: resume -->
- **R26.6** (derived) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `asks before opening a checkpoint whose session may still run`.
  <!-- ail sdd.from: resume -->
- **R26.7** (derived) caller -> complete: integration test `src/checkpoint/complete.spec.ts` `resumes only on a yes, which reopens it`.
  <!-- ail sdd.from: complete -->

## R27

- **R27.1** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R27.2** (derived) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `names a missing ## Not in git change, and leaves prose items to check by hand`.
  <!-- ail sdd.from: resume -->

## R28

- **R28.1** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R28.2** (derived) caller -> list: integration test `src/checkpoint/list.spec.ts` `is unknown when it cannot be checked, never dead`.
  <!-- ail sdd.from: list -->
- **R28.3** (derived) caller -> list: integration test `src/checkpoint/list.spec.ts` `is dead when the pid is gone, runs something else, or restarted`.
  <!-- ail sdd.from: list -->
- **R28.4** (derived) caller -> list: integration test `src/checkpoint/list.spec.ts` `is dead when the process runs a different session now, as after /clear`.
  <!-- ail sdd.from: list -->

## R29

- **R29.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-next`.
  <!-- ail sdd.from: skill -->
- **R29.2** (derived) caller -> command: [command intent](../../../../src/skills/checkpoint.spec.md#intent).
  <!-- ail sdd.from: command -->
- **R29.3** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R29.4** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R29.5** (derived) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `continues here and writes the marker when every check passes`.
  <!-- ail sdd.from: resume -->

## R30

- **R30.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-summary`.
  <!-- ail sdd.from: skill -->

## R31

- **R31.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-next`.
  <!-- ail sdd.from: skill -->

## R32

- **R32.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R33

- **R33.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-moved-by-shell`.
  <!-- ail sdd.from: skill -->

## R34

- **R34.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R34.2** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R34.3** (derived) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `opens an unfinished plan by its slug and marks the plan file itself`.
  <!-- ail sdd.from: resume -->

## R35

- **R35.1** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R35.2** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R35.3** (derived) caller -> list: integration test `src/checkpoint/list.spec.ts` `lists the common dir, the checkout and matching home checkpoints, newest updated first`.
  <!-- ail sdd.from: list -->
- **R35.4** (derived) caller -> list: integration test `src/checkpoint/list.spec.ts` `reads a committed marker as unknown without probing`.
  <!-- ail sdd.from: list -->

## R58

- **R58.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R64

- **R64.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R78

- **R78.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R112

- **R112.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R112.2** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R112.3** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->

## R113

- **R113.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R113.2** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R113.3** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->

## R114

- **R114.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R114.2** (derived) caller -> list: [list intent](../../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->

## R115

- **R115.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-other-worktree`.
  <!-- ail sdd.from: skill -->
- **R115.2** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->

## R116

- **R116.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-other-worktree`.
  <!-- ail sdd.from: skill -->
- **R116.2** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->

## R117

- **R117.1** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R117.2** (derived) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `asks before opening a checkpoint whose session may still run`.
  <!-- ail sdd.from: resume -->
- **R117.3** (derived) caller -> complete: integration test `src/checkpoint/complete.spec.ts` `resumes only on a yes, which reopens it`.
  <!-- ail sdd.from: complete -->

## R118

- **R118.1** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R118.2** (derived) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `reports a dependency that still has a checkpoint`.
  <!-- ail sdd.from: resume -->

## R119

- **R119.1** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R119.2** (derived) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `reports the commits since the checkpoint with their range, and asks`.
  <!-- ail sdd.from: resume -->
- **R119.3** (derived) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `reports a commit that is not in the history`.
  <!-- ail sdd.from: resume -->

## R120

- **R120.1** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R120.2** (derived) caller -> resume: integration test `src/checkpoint/resume.spec.ts` `names a missing ## Not in git change, and leaves prose items to check by hand`.
  <!-- ail sdd.from: resume -->

## R121

- **R121.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-summary`.
  <!-- ail sdd.from: skill -->

## R122

- **R122.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-next`.
  <!-- ail sdd.from: skill -->

## R123

- **R123.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-next`.
  <!-- ail sdd.from: skill -->

## R124

- **R124.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R125

- **R125.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R125.2** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->

## R126

- **R126.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R127

- **R127.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R128

- **R128.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R158

- **R158.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R164

- **R164.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R168

- **R168.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R180

- **R180.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R188

- **R188.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R192

- **R192.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R207

- **R207.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R208

- **R208.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## Untraced

- R83
- R84
- R163
- R165
- R166
- R167
- R24
- R46
- R174
- R175
- R176
- R177
- R179
- R181
- R182
- R183
- R184
- R65
- R189
- R190
- R191
- R194
