# Verdicts: finish

| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- |

## Review rounds

| Spec | Findings | Left | Judge | Assumption | Showed | Found | Sorted | Council | Graded | Date | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| spec.md | 7, 3, 1, 1 | [outcome] reader: no criterion says what a completed mark that cannot be written does | claude-sonnet-5-6 | An edit to the one sentence a finding names settles that finding. | It is false: R205 and R207 were added after round 1 and then disagreed with save R108 and edge E46. Each reworded statement is now read against every statement and edge on the same case before the next round. | C5/C7 F1: R44, R137 and R141 fail for the complete command; C5/C7 F2: R79, R147, R148 and R155 fail for the prune command; C6/C3 F3: no criterion says which checkpoints a prune covers; C7 F4: R140 lacks the agreement resume R117 asks for; C1/C7 F5: the outcome contradicts UC6; record F6: R52 wider than q9; C5 F7: R49 and R72 name no trigger; C1/C7 F5: the outcome contradicts UC6; C7/C5 G1: outside every repository R205 leaves out a checkpoint of a repository not on disk; C7 G2: the finishing graph has no path for the command that marks without looking; [outcome] C7 H1: the outcome leaves out a tool's delete; [outcome] reader: no criterion says what a completed mark that cannot be written does | outcome, outcome, outcome, outcome, outcome, outcome, outcome, outcome, outcome, outcome |  | fc3ac9164c94 | 2026-12-27 | 5098ad13 |

## Reader runs

| Spec | Reader | Intent | Date | Commit |
| --- | --- | --- | --- | --- |
| spec.md | claude-sonnet-5-6 | a058929e0ac0 | 2026-12-27 | 5098ad13 |
