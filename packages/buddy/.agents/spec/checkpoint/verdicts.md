# Verdicts: checkpoint

| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- |

## Review rounds

| Spec | Findings | Left | Judge | Assumption | Showed | Council | Graded | Date | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| spec.md | 31, 17 | C6 F1: UC6.3 has no criterion; C6 F2: no decision graph or table; C3 F5: R76 removal is paid for by no use case; C7 F12: the version 1 parent spec does not list checkpoint; C5 F25: several criteria hold more than one behavior; V7 F26: R25 pins two messages; C9 F31: 78 criteria in one spec, not split; C5 N1: N7 limit on unnoticed merges too narrow; C7 N2: R60 conflicts with R61; C7 N4: R73 has no subject; C5 N5: R61 recommendation has no referent; C5 N6: R14 omits plan files; V7 N7: R3 pins a format and claims more than is refused; C6 N8: R62 omits the ask; C5 N9: R68 unbounded; C5 N10: R69 false for a plan file; C7 N11: R65 restates R22 and R23 | claude-opus-5-6 | Writing or rewording a criterion from the judge's finding, without tracing each branch of the behavior, converges. | All 11 new findings of round two were in text the round-one fixes wrote, none in text they left alone; so the approach changed: draw every use case's decision graph, cite each outcome from a criterion, and split criteria to one rule each. |  | ea0c47e3755f | 2026-12-24 | 88fd6b0a |
