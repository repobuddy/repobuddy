# Changes

The record of the statements of `spec.md`.

## Section: bare: call checkpoint and get the one action that fits the session

Created through the command (derived), from a8436872.

## UC1

Cold judge round of 2026-12-27: the criteria of a call with nothing asked had no use case of their own.

Reworded 2026-12-27 for the map agreed under Q77.

## R1.2

Derived 2026-12-25 from skill.

## R1.3

Derived 2026-12-25 from bare.

## R1.4

Derived 2026-12-25 from bare.

## R1

Induced 2026-12-24 from skill at 4383ce92. Read out of what is on main; the Council has not stated or approved it. Cold judge F19, 2026-12-24. Updated through the command: text. Cold judge N6, 2026-12-24. Updated through the command: text. Cyberlegion thread repobuddy-checkpoint-spec, message 1798183611711-604af3, relaying the words typed in the session on 2026-12-24: "q7: it save when there are work to save. It should update existing checkpoint if its the same topic." Replaces the induced routing rule, whose fresh-session and nothing-to-save cases are now their own criteria. main does not meet this: it saves only when the session stayed on one checkpoint's goal or no checkpoint is left unfinished, and otherwise shows help. Updated through the command: state induced to directed; text; added sdd.from E2; added sdd.from E4; added sdd.from E5; added sdd.decided-by Council 2026-12-24. Cyberlegion thread repobuddy-checkpoint-spec, message 1798183611711-604af3: "q7: it save when there are work to save. It should update existing checkpoint if its the same topic." Split from R14 on cold judge finding F25. Updated through the command: text.

## R2.1

Induced 2026-12-24 from skill at 4383ce92: how the code is split.

## R2

Split 2026-12-24 so each criterion passes or fails on one rule. Taken from R14; this is what main does. Cold judge round three, 2026-12-24, checked against the skill text and code. P3. Updated through the command: text. Cyberlegion thread repobuddy-checkpoint-spec, message 1798238471447-211f73, relaying the words typed in the session on 2026-12-25: "q39 applies to dirty/on-going session? new/newly-cleared session should trigger `resume`" and then "copilot updated. agree to the rest". The words on a new or cleared session decide this. main meets this. Updated through the command: state induced to directed; text; added sdd.decided-by Council 2026-12-25.

## R3.1

Derived from skill at d4581e14.

## R3.2

Derived from bare at d4581e14.

## R3.3

Derived from bare at d4581e14.

## R3

Decision comment on https://github.com/repobuddy/repobuddy/issues/1099, 2026-12-27: "in a session that is not fresh, a bare `/checkpoint` with nothing left to save lists the unfinished checkpoints and asks the user to clear the session first, before resuming one. It does not resume in the current session." Replaces R81, R196 and R198, and closes Q25. The Council's "agree", 2026-12-27, answers Q69, recommended as yes: make the wording of decided statements exact without changing what the capability does. The Council's "agree", 2026-12-27, answers Q71, recommended as yes: the parts that go beyond the words quoted before stand, since the skill already works this way. The Council's "Yes, completely agree.", 2026-12-27, answers Q77: the map of the bare call: a fresh session resumes; a session with work saves what is not saved, marks its met checkpoints completed, lists what is unfinished with a line pointing to wrap-up, or wraps up when nothing is unfinished, outside a repository too.

## R4.1

Derived from skill at d4581e14.

## R4.2

Derived from bare at d4581e14.

## R4.3

Derived from bare at d4581e14.

## R4

Decision comment on https://github.com/repobuddy/repobuddy/issues/1099, 2026-12-27: "in a session that is not fresh, a bare `/checkpoint` with nothing left to save lists the unfinished checkpoints and asks the user to clear the session first, before resuming one. It does not resume in the current session." The clear command is `/clear`, which every harness of the skill takes. The Council's "agree", 2026-12-27, answers Q69, recommended as yes: make the wording of decided statements exact without changing what the capability does.

## R5.1

Derived from skill at d4581e14.

## R5.2

Derived from bare at d4581e14.

## R5.3

Derived from bare at d4581e14.

## R5

Decision comment on https://github.com/repobuddy/repobuddy/issues/1099, 2026-12-27: "in a session that is not fresh, a bare `/checkpoint` with nothing left to save lists the unfinished checkpoints and asks the user to clear the session first, before resuming one. It does not resume in the current session."

## R6.2

Derived 2026-12-25 from skill.

## R6.3

Derived 2026-12-25 from bare.

## R6.4

Derived 2026-12-25 from bare.

## R6

Taken from R14, what main does; whether it stays is Q6. Follows the redrawn decision graph, cold judge round three, 2026-12-24. Updated through the command: added sdd.from E77. Cold judge round three, 2026-12-24, checked against the skill text and code. P4, P1. Updated through the command: text. Cyberlegion thread repobuddy-checkpoint-spec, message 1798185149323-cc4264, relaying the words typed in the session on 2026-12-24: "q13 yes, and I assume you are referring to dirty session. q15 allow both. most likely user would like to delete all completed checkpoints. yse to others". Its q13 asked: "Keep today's help; if only completed checkpoints are left, ask to delete them." Narrowed: the only-completed case is its own directed criterion. Updated through the command: text. Cold judge findings of 2026-12-24, fixed 2026-12-25: F1: follows the redrawn graph. Updated through the command: added sdd.from E84. Cyberlegion thread repobuddy-checkpoint-spec, message 1798234655729-9f41ea, relaying the words typed in the session on 2026-12-25: "q22 in what case this could happen? q23 and if no completed checkpoints to delete, ask if user want to see checkpoints outside the repo/folder. q24 yes. q25 ask and offer to consolidate. q26 o13". Its q23 asked whether the session's own checkpoint counts when already completed, on a bare call with nothing to save; recommended: no, outside a repository show help, inside one ask to delete if only completed are left. The answer adds to that. The relayer reads it as applying when there is also no completed checkpoint to delete. main does not meet this: it only reports there is nothing to save. Updated through the command: state induced to directed; text; added sdd.from E87; added sdd.from E88; added sdd.decided-by Council 2026-12-25. Cyberlegion thread repobuddy-checkpoint-spec, message 1798236087564-eeceae, relaying the words typed in the session on 2026-12-25: "q22, q28..q31: ok". Its q31 accepts: "Every other repository's checkpoints, plus those that belong to none. It's offered both inside and outside a repository, but not when nobody is there to answer." Outside a repository the help is shown and the offer comes with it, fitting q19 and q23. Updated through the command: text; added sdd.from E98. Cyberlegion thread repobuddy-checkpoint-spec, message 1798236861350-0ada6e, 2026-12-25: P1: follows from the answers to q13 and q23, the relayer's reading and not the Council's words: finished plan files leave nothing to do. Updated through the command: text; added sdd.from E100; removed sdd.from E98. Cyberlegion thread repobuddy-checkpoint-spec, message 1798238471447-211f73, relaying the words typed in the session on 2026-12-25: "q39 applies to dirty/on-going session? new/newly-cleared session should trigger `resume`" and then "copilot updated. agree to the rest". Its q36 recommended: the session's own unfinished checkpoint is saved first, even if it is filed elsewhere. Updated through the command: text. Cyberlegion thread repobuddy-checkpoint-spec, message 1798239295808-d614c4, 2026-12-25: W7. Updated through the command: text. Cyberlegion thread repobuddy-checkpoint-spec, message 1798240296323-26f5f1, 2026-12-25: N2: sessions that hold some are R156 and R196. Updated through the command: text. The Council's "agree", 2026-12-27, answers Q71, recommended as yes: the parts that go beyond the words quoted before stand, since the skill already works this way. The Council's "Yes, completely agree.", 2026-12-27, answers Q77: the map of the bare call: a fresh session resumes; a session with work saves what is not saved, marks its met checkpoints completed, lists what is unfinished with a line pointing to wrap-up, or wraps up when nothing is unfinished, outside a repository too. The Council's "Yes, completely agree.", 2026-12-27, answers Q77: the map of the bare call: a fresh session resumes; a session with work saves what is not saved, marks its met checkpoints completed, lists what is unfinished with a line pointing to wrap-up, or wraps up when nothing is unfinished, outside a repository too. Removing R9 (.agents/spec/checkpoint/bare/spec.md#R9), replaced by this statement, dropped the realization key R9 in .agents/spec/checkpoint/bare/realization.md. The Council's "Yes, completely agree.", 2026-12-27, answers Q77: the map of the bare call: a fresh session resumes; a session with work saves what is not saved, marks its met checkpoints completed, lists what is unfinished with a line pointing to wrap-up, or wraps up when nothing is unfinished, outside a repository too. Removing R10 (.agents/spec/checkpoint/bare/spec.md#R10), replaced by this statement, dropped the realization key R10 in .agents/spec/checkpoint/bare/realization.md. The Council's "Yes, completely agree.", 2026-12-27, answers Q77: the map of the bare call: a fresh session resumes; a session with work saves what is not saved, marks its met checkpoints completed, lists what is unfinished with a line pointing to wrap-up, or wraps up when nothing is unfinished, outside a repository too. Removing R11 (.agents/spec/checkpoint/bare/spec.md#R11), replaced by this statement, dropped the realization key R11 in .agents/spec/checkpoint/bare/realization.md. The Council's "Yes, completely agree.", 2026-12-27, answers Q77: the map of the bare call: a fresh session resumes; a session with work saves what is not saved, marks its met checkpoints completed, lists what is unfinished with a line pointing to wrap-up, or wraps up when nothing is unfinished, outside a repository too. Removing R185 (.agents/spec/checkpoint/spec.md#R185), replaced by this statement, dropped the realization key R185 in .agents/spec/checkpoint/realization.md. The Council's "Yes, completely agree.", 2026-12-27, answers Q77: the map of the bare call: a fresh session resumes; a session with work saves what is not saved, marks its met checkpoints completed, lists what is unfinished with a line pointing to wrap-up, or wraps up when nothing is unfinished, outside a repository too. UC8.1 (.agents/spec/checkpoint/spec.md#UC8.1) was removed through the command and replaced by this statement.

## R7.1

Derived 2026-12-25 from skill.

## R7.2

Derived 2026-12-25 from bare.

## R7

Cyberlegion thread repobuddy-checkpoint-spec, message 1798183611711-604af3: "q7: it save when there are work to save. It should update existing checkpoint if its the same topic." Split from R14 on cold judge finding F25. Cyberlegion thread repobuddy-checkpoint-spec, message 1798238471447-211f73, relaying the words typed in the session on 2026-12-25: "q39 applies to dirty/on-going session? new/newly-cleared session should trigger `resume`" and then "copilot updated. agree to the rest". Its q37 recommended: new work that continues a completed checkpoint starts a new one. Updated through the command: text; added sdd.decided-by Council 2026-12-25.

## R8.2

Derived 2026-12-25 from skill.

## R8.3

Derived 2026-12-25 from bare.

## R8

Cold judge round three, 2026-12-24, checked against the skill text and code. P1. Cold judge findings of 2026-12-24, fixed 2026-12-25: F1: the only-completed case in a repository is R162. Updated through the command: text; added sdd.from E84. Cyberlegion thread repobuddy-checkpoint-spec, message 1798234655729-9f41ea, relaying the words typed in the session on 2026-12-25: "q22 in what case this could happen? q23 and if no completed checkpoints to delete, ask if user want to see checkpoints outside the repo/folder. q24 yes. q25 ask and offer to consolidate. q26 o13". Its q23 asked whether the session's own checkpoint counts when already completed, on a bare call with nothing to save; recommended: no, outside a repository show help, inside one ask to delete if only completed are left. The answer adds to that. main meets this only for an unfinished one. Updated through the command: state induced to directed; text; removed sdd.from E84; added sdd.decided-by Council 2026-12-25. Cyberlegion thread repobuddy-checkpoint-spec, message 1798238471447-211f73, relaying the words typed in the session on 2026-12-25: "q39 applies to dirty/on-going session? new/newly-cleared session should trigger `resume`" and then "copilot updated. agree to the rest". Its q36 recommended: the session's own unfinished checkpoint is saved first, even if it is filed elsewhere. main meets this. Updated through the command: text. The Council's "agree", 2026-12-27, answers Q69, recommended as yes: make the wording of decided statements exact without changing what the capability does. The Council's "agree", 2026-12-27, answers Q71, recommended as yes: the parts that go beyond the words quoted before stand, since the skill already works this way. The Council's "Yes, completely agree.", 2026-12-27, answers Q77: the map of the bare call: a fresh session resumes; a session with work saves what is not saved, marks its met checkpoints completed, lists what is unfinished with a line pointing to wrap-up, or wraps up when nothing is unfinished, outside a repository too.

## R12

The Council's "Yes, completely agree.", 2026-12-27, answers Q77: the map of the bare call: a fresh session resumes; a session with work saves what is not saved, marks its met checkpoints completed, lists what is unfinished with a line pointing to wrap-up, or wraps up when nothing is unfinished, outside a repository too.

## R13

The Council's "Yes, completely agree.", 2026-12-27, answers Q77: with the one checkpoint of the session saved and nothing changed since, the list is shown, not a second save. Judged 2026-12-27: finished work is not left to save, as the map agreed under Q77 has a session with nothing unfinished wrap up. Judged 2026-12-27: finished work is never left to save.

## R12.1

Derived 2026-12-27 from the skill and command as this change writes them.

## R13.1

Derived 2026-12-27 from the skill and command as this change writes them.
