# Verdicts: checkpoint

| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- |

## Review rounds

| Spec | Findings | Left | Judge | Assumption | Showed | Council | Graded | Date | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| spec.md | 31, 17, 12 | C9 F31: 152 criteria in one spec, not split; C5 F25: R14, R106 and R147 each hold two rules; C6 P1: a session with nothing to save and its own checkpoint has no criterion; C6 P2: the save graph gives a focused topic and the ask-where case no path; C5 P3: R80 fresh session does not match main; C5 P4: R82 false outside a repository; C7 P5: R88 contradicts R86 and R87; C5 P6: R106 misstates the keep-as-one rule; C5 P7: finished work has two readings at R83 and in the resume graph; C6 P8: the prune graph omits only-looking marking nothing, declining, and the not-completed refusal; C7 P9: R53 contradicts R76 and the removal refusal has no path; C7 P10: R93 and R140 overlap on reopening by a save | claude-opus-5-6 | Writing or rewording a criterion from the judge's finding, without tracing each branch of the behavior, converges. | All 11 new findings of round two were in text the round-one fixes wrote, none in text they left alone; so the approach changed: draw every use case's decision graph, cite each outcome from a criterion, and split criteria to one rule each. |  | a666c0d1a2c9 | 2026-12-24 | 8198a3ad |
