# Verdicts: checkpoint

| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- |

## Review rounds

| Spec | Findings | Left | Judge | Assumption | Showed | Found | Sorted | Council | Graded | Date | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| spec.md | 9, 8 | rule C6 F1 (main settles it): committing or continuing a name with no saved checkpoint is not covered; rule C3/C5/C7 F2 (main settles it): the published mark-resumed command is missing and breaks R26 and R117 to R120 as worded; rule C5/C7 F3 (main order settles it): R165 reopen offer contradicts the branch stop of R25 and R116; rule C6 F4 (main settles it): resuming a finished plan file by path is not covered; rule C6 F5 (main settles it): an unclear match to a plan file is not covered; wording C5/C7 F6: R201 should say an unfinished plan file; wording C7 F7: UC4.1 and the showAsk node refuse a finished plan by path, which R43 returns; wording F8: R156 is not met by main and is missing from the unmet list | claude-opus-5-6 | Fixing each finding where it stands in one large spec makes the rounds converge. | It is false: the rounds of the single spec left 7, 4, 9, 7, 9 and 8 findings, with no downward trend, so on 2026-12-25 the spec was split by capability and each child is now judged on its own. |  | outcome, outcome, outcome, outcome, outcome, outcome, mechanics, mechanics, outcome, outcome, outcome, outcome, outcome, outcome, outcome, outcome, mechanics | Cyberlegion thread repobuddy-checkpoint-spec, message 1798239327336-7889f0, 2026-12-25: "q40 ok q42 o23", o23 being run another full round after the edits | 2a0c28bcbc44 | 2026-12-25 | e2b3c632 |
