# Verdicts: list

| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- |

## Review rounds

| Spec | Findings | Left | Judge | Assumption | Showed | Found | Sorted | Council | Graded | Date | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| spec.md | 6, 2, 1 | [outcome] C6 H1: R136 does not say whether the cut-off is told | claude-sonnet-5-6 | An edit to the one sentence a finding names settles that finding. | It is false: R39 and R136 were reworded after round 1, and one lost its condition while the other promised more than the code looks at. Each reworded statement is now read alone and against the code before the next round. | C5 F1: R36 name filter applies to one older place only; C6 F2: R40 leaves out checkpoints of no repository; C5/C6 F3: R43 requires refusals only; C5 F4: R136 bounded depth is unmeasured; C5 F5: R39 reads two ways; reader: a damaged checkpoint and one with no next action have no criterion; C5 G1: R39 lost its condition; C6 G2: R136 does not say which folders are not looked in; [outcome] C6 H1: R136 does not say whether the cut-off is told | outcome, outcome, outcome, outcome, outcome, outcome, outcome, outcome |  | 146fad492f6c | 2026-12-27 | ba18e443 |

## Reader runs

| Spec | Reader | Intent | Date | Commit |
| --- | --- | --- | --- | --- |
| spec.md | claude-sonnet-5-6 | df38dc763c2d | 2026-12-27 | 1cacd6eb |
