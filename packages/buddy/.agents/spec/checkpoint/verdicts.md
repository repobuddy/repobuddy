# Verdicts: checkpoint

| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- |

## Review rounds

| Spec | Findings | Left | Judge | Assumption | Showed | Council | Graded | Date | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| spec.md | 7, 4, 9 | rule C6/C7 N1 (partly standing): no graph edge or criterion for resuming a checkpoint that belongs to none, and R68 no longer lists one saved for a repository not on this machine; rule C6 P1: no criterion for a repository with no checkpoint and only finished plan files (R82 against R81 and R162); rule C5/C6 P2: R24, R65, R176 and R177 do not say what happens when the session cannot tell whether a repository is on this machine; rule C5 P3: R42, R174, R175, R178 and R179 do not say whether a finished plan file counts as sharing a name; wording W1: R65, R81 and R157 are not met by main and are missing from the unmet list and Untraced; wording C7 W2: R81 lacks that has done work; wording C7 W3: graph E98 never reaches the help that R157 and R185 require; wording W4: R82 cites E98 where it needs E100; wording C6/C7 W5: UC8 lacks the offer as an extension, and R186 and R187 cite only UC8 | claude-opus-5-6 | Tracing the graph branches an edit touches is enough to catch the conflicts the edit causes. | The last round's three rule findings (on R24, R156 and R46) were all in text the previous fixes had written and traced; each failed in a situation the edit did not mention, so this time each new criterion was also checked outside a repository, with no one to ask, and with the repository absent. | cyberlegion thread repobuddy-checkpoint-spec, message 1798185149323-cc4264 (q12: fix both and run one more round, yes) | b861acab1eb2 | 2026-12-25 | d07d0b12 |
