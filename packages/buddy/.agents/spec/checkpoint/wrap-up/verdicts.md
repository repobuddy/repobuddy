# Verdicts: wrap-up

| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- |

## Review rounds

| Spec | Findings | Left | Judge | Assumption | Showed | Found | Sorted | Council | Graded | Date | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| spec.md | 6, 3, 2 | [outcome] C7/C5 M1: R237 reaches a worktree whose work has not landed; [outcome] C5 M2: R216 may leave out work asked for on what another person made | claude-sonnet-5-6 | A rule added for one case leaves the general rules beside it as they are. | It is false: seven of the ten new findings are a new or widened rule overlapping an older, broader one. Each added rule was now read against every rule of its use case and its extensions, and the broader one scoped where they met. | C5 K1: R221 limits removal and nothing requires it; C5 K2: R216 does not say whose work; C5 K3: R236 reads as a condition to wait for; C7/C5 K4: R232 and finish R71 differ once the developer agrees; C6 K5: R231 leaves out git and the host; C6 K6: R217 leaves out schedules, monitors and subagents; C7/C5 L1: R237 requires removing a merged remote branch; C7 L2: R216 leaves out what the session turned up; C6 L3: R236 has no condition on uncommitted work; [outcome] C7/C5 M1: R237 reaches a worktree whose work has not landed; [outcome] C5 M2: R216 may leave out work asked for on what another person made | outcome, outcome, outcome, outcome, outcome, outcome, outcome, outcome, outcome | The user's "q80 q81 agree. o76. q82 yes", 2026-12-27, chooses O76: keep going | a36dc8941a29 | 2026-12-27 | d5669bb9 |

## Reader runs

| Spec | Reader | Intent | Date | Commit |
| --- | --- | --- | --- | --- |
| spec.md | claude-sonnet-5-6 | 68a7a23a8891 | 2026-12-27 | 1cacd6eb |
