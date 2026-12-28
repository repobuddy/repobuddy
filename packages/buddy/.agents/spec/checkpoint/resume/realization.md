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
  ail.imports.pick: ../../../../src/checkpoint/pick.ts
  ail.imports.handoff: ../../../../src/checkpoint/handoff.ts
  ail.imports.consolidate: ../../../../src/checkpoint/consolidate.ts
  ail.imports.extensions: ../../../../skills/checkpoint/references/checkpoint.extensions.default.md
  ail.imports.bare: ../../../../src/checkpoint/bare.ts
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

## R24

- **R24.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R24.2** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R24.3** (derived) caller -> resume: integration test `src/checkpoint/answer.spec.ts` `is not resumed by a session outside every repository either`.
  <!-- ail sdd.from: resume -->
- **R24.4** (derived) caller -> resume: integration test `src/checkpoint/answer.spec.ts` `gives the move lines when the repository is beside this one, and opens nothing`.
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

## R46

- **R46.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R46.2** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R46.3** (derived) caller -> pick: [pick intent](../../../../src/checkpoint/pick.spec.md#intent).
  <!-- ail sdd.from: pick -->
- **R46.4** (derived) caller -> resume: integration test `src/checkpoint/answer.spec.ts` `opens the only unfinished checkpoint, and no completed one`.
  <!-- ail sdd.from: resume -->
- **R46.5** (derived) caller -> resume: integration test `src/checkpoint/answer.spec.ts` `asks whether to delete when only completed ones are left, and opens none`.
  <!-- ail sdd.from: resume -->

## R58

- **R58.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R64

- **R64.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R65

- **R65.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-outside-repo`.
  <!-- ail sdd.from: skill -->
- **R65.2** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R65.3** (derived) caller -> handoff: [handoff intent](../../../../src/checkpoint/handoff.spec.md#intent).
  <!-- ail sdd.from: handoff -->
- **R65.4** (derived) caller -> resume: integration test `src/checkpoint/answer.spec.ts` `gives the move lines when the repository is beside this one, and opens nothing`.
  <!-- ail sdd.from: resume -->
- **R65.5** (derived) caller -> resume: integration test `src/checkpoint/answer.spec.ts` `is found by name from another repository when it sits in the root of the store`.
  <!-- ail sdd.from: resume -->

## R78

- **R78.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R83

- **R83.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-goal-met`.
  <!-- ail sdd.from: skill -->
- **R83.2** (derived) caller -> complete: [complete intent](../../../../src/checkpoint/complete.spec.md#intent).
  <!-- ail sdd.from: complete -->

## R84

- **R84.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R84.2** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R84.3** (derived) caller -> pick: [pick intent](../../../../src/checkpoint/pick.spec.md#intent).
  <!-- ail sdd.from: pick -->
- **R84.4** (derived) caller -> resume: integration test `src/checkpoint/answer.spec.ts` `asks whether to delete when only completed ones are left, and opens none`.
  <!-- ail sdd.from: resume -->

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

## R163

- **R163.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-goal-met`.
  <!-- ail sdd.from: skill -->
- **R163.2** (derived) caller -> complete: [complete intent](../../../../src/checkpoint/complete.spec.md#intent).
  <!-- ail sdd.from: complete -->

## R164

- **R164.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R165

- **R165.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R165.2** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R165.3** (derived) caller -> resume: integration test `src/checkpoint/answer.spec.ts` `offers to reopen a completed checkpoint before deletion`.
  <!-- ail sdd.from: resume -->

## R166

- **R166.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R166.2** (derived) caller -> pick: [pick intent](../../../../src/checkpoint/pick.spec.md#intent).
  <!-- ail sdd.from: pick -->
- **R166.3** (derived) caller -> pick: integration test `src/checkpoint/answer.spec.ts` `asks whether to delete when only completed ones are left, and opens none`.
  <!-- ail sdd.from: pick -->

## R167

- **R167.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R167.2** (derived) caller -> pick: [pick intent](../../../../src/checkpoint/pick.spec.md#intent).
  <!-- ail sdd.from: pick -->
- **R167.3** (derived) caller -> pick: integration test `src/checkpoint/bare.spec.ts` `asks whether to delete when only completed checkpoints are left`.
  <!-- ail sdd.from: pick -->

## R168

- **R168.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R174

- **R174.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R174.2** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R174.3** (derived) caller -> pick: [pick intent](../../../../src/checkpoint/pick.spec.md#intent).
  <!-- ail sdd.from: pick -->
- **R174.4** (derived) caller -> resume: integration test `src/checkpoint/answer.spec.ts` `opens neither, names both and offers to consolidate`.
  <!-- ail sdd.from: resume -->

## R175

- **R175.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R175.2** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R175.3** (derived) caller -> consolidate: [consolidate intent](../../../../src/checkpoint/consolidate.spec.md#intent).
  <!-- ail sdd.from: consolidate -->
- **R175.4** (derived) caller -> resume: integration test `src/checkpoint/answer.spec.ts` `opens neither, names both and offers to consolidate`.
  <!-- ail sdd.from: resume -->

## R176

- **R176.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R176.2** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R176.3** (derived) caller -> resume: integration test `src/checkpoint/answer.spec.ts` `resumes here, naming the repository, when it is not on this machine`.
  <!-- ail sdd.from: resume -->

## R177

- **R177.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R177.2** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R177.3** (derived) caller -> resume: integration test `src/checkpoint/answer.spec.ts` `resumes here, naming the repository, when it is not on this machine`.
  <!-- ail sdd.from: resume -->

## R179

- **R179.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R179.2** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R179.3** (derived) caller -> pick: [pick intent](../../../../src/checkpoint/pick.spec.md#intent).
  <!-- ail sdd.from: pick -->
- **R179.4** (derived) caller -> resume: integration test `src/checkpoint/answer.spec.ts` `opens neither, names both and offers to consolidate`.
  <!-- ail sdd.from: resume -->

## R180

- **R180.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R181

- **R181.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R181.2** (derived) caller -> consolidate: [consolidate intent](../../../../src/checkpoint/consolidate.spec.md#intent).
  <!-- ail sdd.from: consolidate -->
- **R181.3** (derived) caller -> consolidate: integration test `src/checkpoint/answer.spec.ts` `consolidates into the plan, with the decisions and the later next action, and keeps the checkpoint`.
  <!-- ail sdd.from: consolidate -->

## R182

- **R182.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R182.2** (derived) caller -> consolidate: [consolidate intent](../../../../src/checkpoint/consolidate.spec.md#intent).
  <!-- ail sdd.from: consolidate -->
- **R182.3** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->
- **R182.4** (derived) caller -> consolidate: integration test `src/checkpoint/answer.spec.ts` `consolidates into the plan, with the decisions and the later next action, and keeps the checkpoint`.
  <!-- ail sdd.from: consolidate -->

## R183

- **R183.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R183.2** (derived) caller -> consolidate: [consolidate intent](../../../../src/checkpoint/consolidate.spec.md#intent).
  <!-- ail sdd.from: consolidate -->
- **R183.3** (derived) caller -> consolidate: integration test `src/checkpoint/answer.spec.ts` `keeps the next action of the plan when it was saved later`.
  <!-- ail sdd.from: consolidate -->
- **R183.4** (derived) caller -> consolidate: integration test `src/checkpoint/answer.spec.ts` `consolidates into the plan, with the decisions and the later next action, and keeps the checkpoint`.
  <!-- ail sdd.from: consolidate -->

## R184

- **R184.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R184.2** (derived) caller -> consolidate: [consolidate intent](../../../../src/checkpoint/consolidate.spec.md#intent).
  <!-- ail sdd.from: consolidate -->
- **R184.3** (derived) caller -> consolidate: integration test `src/checkpoint/answer.spec.ts` `consolidates into the plan, with the decisions and the later next action, and keeps the checkpoint`.
  <!-- ail sdd.from: consolidate -->

## R188

- **R188.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R189

- **R189.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R189.2** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R189.3** (derived) caller -> resume: integration test `src/checkpoint/answer.spec.ts` `takes the path the developer gives, and asks again when it is not that repository`.
  <!-- ail sdd.from: resume -->

## R190

- **R190.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R190.2** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R190.3** (derived) caller -> resume: integration test `src/checkpoint/answer.spec.ts` `takes the path the developer gives, and asks again when it is not that repository`.
  <!-- ail sdd.from: resume -->
- **R190.4** (derived) caller -> resume: integration test `src/checkpoint/answer.spec.ts` `resumes here, naming the repository, when it is not on this machine`.
  <!-- ail sdd.from: resume -->

## R191

- **R191.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R191.2** (derived) caller -> consolidate: [consolidate intent](../../../../src/checkpoint/consolidate.spec.md#intent).
  <!-- ail sdd.from: consolidate -->

- **R191.3** (derived) caller -> consolidate: integration test `src/checkpoint/answer.spec.ts` `consolidates into the plan, with the decisions and the later next action, and keeps the checkpoint`.
  <!-- ail sdd.from: consolidate -->

## R192

- **R192.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R194

- **R194.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R194.2** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R194.3** (derived) caller -> pick: [pick intent](../../../../src/checkpoint/pick.spec.md#intent).
  <!-- ail sdd.from: pick -->
- **R194.4** (derived) caller -> resume: integration test `src/checkpoint/answer.spec.ts` `opens the plan when the checkpoint is completed`.
  <!-- ail sdd.from: resume -->

## R207

- **R207.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R208

- **R208.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R215

- **R215.1** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->

## R216

- **R216.1** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->

## R217

- **R217.1** (derived) caller -> write: [write intent](../../../../src/checkpoint/write.spec.md#intent).
  <!-- ail sdd.from: write -->

## R218

- **R218.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->

## R219

- **R219.1** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R219.2** (derived) caller -> bare: [bare intent](../../../src/checkpoint/bare.spec.md#intent).
  <!-- ail sdd.from: bare -->
- **R219.3** (derived) caller -> list: [list intent](../../../src/checkpoint/list.spec.md#intent).
  <!-- ail sdd.from: list -->
- **R219.4** (derived) caller -> list: integration test `src/checkpoint/answer.spec.ts` `leaves out this repository, and says which nearby ones are completed`.
  <!-- ail sdd.from: list -->

## R220

- **R220.1** (derived) caller -> skill: [skill intent](../../../skills/checkpoint/checkpoint.spec.md#intent).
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

## R209

- **R209.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-move-worktree`.
  <!-- ail sdd.from: skill -->
- **R209.2** (derived) caller -> resume: [resume intent](../../../../src/checkpoint/resume.spec.md#intent).
  <!-- ail sdd.from: resume -->
- **R209.3** (derived) caller -> handoff: [handoff intent](../../../../src/checkpoint/handoff.spec.md#intent).
  <!-- ail sdd.from: handoff -->
- **R209.4** (derived) caller -> handoff: integration test `src/checkpoint/handoff.spec.ts` `leaves the approval to Claude Code for a worktree outside .claude/worktrees`.
  <!-- ail sdd.from: handoff -->
- **R209.5** (derived) caller -> resume: integration test `src/checkpoint/answer.spec.ts` `moves into the worktree that has the branch`.
  <!-- ail sdd.from: resume -->

## R210

- **R210.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-other-worktree`.
  <!-- ail sdd.from: skill -->
- **R210.2** (derived) caller -> handoff: [handoff intent](../../../../src/checkpoint/handoff.spec.md#intent).
  <!-- ail sdd.from: handoff -->
- **R210.3** (derived) caller -> resume: integration test `src/checkpoint/answer.spec.ts` `moves into the worktree that has the branch`.
  <!-- ail sdd.from: resume -->

## R211

- **R211.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R211.2** (derived) caller -> handoff: [handoff intent](../../../../src/checkpoint/handoff.spec.md#intent).
  <!-- ail sdd.from: handoff -->
- **R211.3** (derived) caller -> handoff: integration test `src/checkpoint/handoff.spec.ts` `gives %s one command and asks nothing`.
  <!-- ail sdd.from: handoff -->

## R212

- **R212.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: checkpoint cases `resume-elsewhere`.
  <!-- ail sdd.from: skill -->
- **R212.2** (derived) caller -> extensions: [extension points](../../../../skills/checkpoint/references/checkpoint.extensions.default.md).
  <!-- ail sdd.from: extensions -->

## R213

- **R213.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R213.2** (derived) caller -> handoff: [handoff intent](../../../../src/checkpoint/handoff.spec.md#intent).
  <!-- ail sdd.from: handoff -->
- **R213.3** (derived) caller -> handoff: integration test `src/checkpoint/handoff.spec.ts` `gives %s the fresh session first, then its in-session move`.
  <!-- ail sdd.from: handoff -->

## R214

- **R214.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent).
  <!-- ail sdd.from: skill -->
- **R214.2** (derived) caller -> handoff: [handoff intent](../../../../src/checkpoint/handoff.spec.md#intent).
  <!-- ail sdd.from: handoff -->
- **R214.3** (derived) caller -> handoff: integration test `src/checkpoint/handoff.spec.ts` `gives %s the fresh session first, then its in-session move`.
  <!-- ail sdd.from: handoff -->

## R221

- **R221.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: answer.spec.ts.
  <!-- ail sdd.from: skill -->

## R223

- **R223.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: none.
  <!-- ail sdd.from: skill -->

## R224

- **R224.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: none.
  <!-- ail sdd.from: skill -->

## R225

- **R225.1** (derived) caller -> consolidate: [consolidate intent](../../../../src/checkpoint/consolidate.spec.md#intent). Tests: see the code spec.
  <!-- ail sdd.from: consolidate -->

## R226

- **R226.1** (derived) caller -> skill: [skill intent](../../../../skills/checkpoint/checkpoint.spec.md#intent). Tests: none.
  <!-- ail sdd.from: skill -->
