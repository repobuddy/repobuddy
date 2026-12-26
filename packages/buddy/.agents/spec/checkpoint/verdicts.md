# Verdicts: checkpoint

| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- |

## Review rounds

| Spec | Findings | Left | Judge | Assumption | Showed | Council | Graded | Date | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| spec.md | 9, 8 | rule C6 F1 (main settles it): committing or continuing a name with no saved checkpoint is not covered; rule C3/C5/C7 F2 (main settles it): the published mark-resumed command is missing and breaks R26 and R117 to R120 as worded; rule C5/C7 F3 (main order settles it): R165 reopen offer contradicts the branch stop of R25 and R116; rule C6 F4 (main settles it): resuming a finished plan file by path is not covered; rule C6 F5 (main settles it): an unclear match to a plan file is not covered; wording C5/C7 F6: R201 should say an unfinished plan file; wording C7 F7: UC4.1 and the showAsk node refuse a finished plan by path, which R43 returns; wording F8: R156 is not met by main and is missing from the unmet list | claude-opus-5-6 |  |  | Cyberlegion thread repobuddy-checkpoint-spec, message 1798239327336-7889f0, 2026-12-25: "q40 ok q42 o23", o23 being run another full round after the edits | 2a0c28bcbc44 | 2026-12-25 | e2b3c632 |

## After the last round

The last round did not pass. Its eight findings, F1 to F8, were fixed after it, on 2026-12-25, and the fixes were not judged. The spec is not recorded as passed. Approved: cyberlegion thread repobuddy-checkpoint-spec, message 1798241404083-ae4d9c, relaying "ok" to "fix these eight. I check every edit and merge, with no further judge round."

## Split by capability

On 2026-12-25 the spec was split into this spec and the child specs [save](save/spec.md), [carry](carry/spec.md),
[resume](resume/spec.md), [list](list/spec.md) and [finish](finish/spec.md). The round above read the single spec, so
what is said under After the last round holds for all six: none of them is recorded as passed, and none was judged
after the split.
