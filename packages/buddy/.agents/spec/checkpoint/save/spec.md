---
metadata:
  ail: "1.0"
  ail.imports.save: ../../../../skills/checkpoint/references/save.md
  ail.imports.extensions: ../../../../skills/checkpoint/references/checkpoint.extensions.default.md
  ail.imports.store: ../../../../src/checkpoint/store.ts
  ail.imports.write: ../../../../src/checkpoint/write.ts
  ail.imports.checkpoint: ../spec.md
---

# save: save unfinished work

(derived) Each unfinished topic is held in one checkpoint in the store, and the developer is told how to resume it.
<!-- ail sdd.from: e856b89a -->

The terms of the parent project spec, [checkpoint: a developer stops unfinished work and a later session continues it](../spec.md), hold here.

## Use cases

### **UC1** — Save unfinished work (A1, A3)

<!-- ail sdd.from: save, write; sdd.serves: checkpoint#{G1, G2, G5, G7} -->
(derived)

- Trigger (derived) the developer asks to pause, stop, save, or hand off the session's work.
  <!-- ail sdd.from: save, write -->
- Entry node (derived) `saveAsk`
  <!-- ail sdd.from: save -->
- Entry points (derived) the checkpoint skill's `save` (primary); the `buddy checkpoint write` command.
  <!-- ail sdd.from: save, write -->
- Inputs (derived) the session's requests and work, and optionally what the next session should focus on.
  <!-- ail sdd.from: save, write -->
- Success (derived) each unfinished topic is held in one checkpoint in the store, and the developer is told how to resume it.
  <!-- ail sdd.from: save, write -->
- Extensions:
  - **UC1.1** (derived) No topic has work left and no focus gives any, as new work or a new direction: no new checkpoint is written, and the developer is told so.
    <!-- ail sdd.from: save -->
  - **UC1.2** (derived) Several topics have work left: the developer chooses one checkpoint each or one for all, and with no one to ask the recommendation is taken and reported.
    <!-- ail sdd.from: save -->
  - **UC1.3** (derived) The home repo of a topic is not on disk and no one can say where, or there is none: the checkpoint is written outside any repository's folder, and the developer is told.
    <!-- ail sdd.from: save -->
  - **UC1.4** (derived) Another session resumed the checkpoint since: it is not overwritten until the developer agrees, and with no one to ask the two are merged and the developer is told.
    <!-- ail sdd.from: write, save -->

## Decision graph

Saving:

```mermaid
flowchart TD
  saveAsk{Any topic with work left?}
  saveAsk -->|E9: none, and no focus gives any| nothingSaved[said so, no new checkpoint written]
  saveAsk -->|E10: a focus given, the others named| focus{What does the focus name?}
  focus -->|E127: a topic of the session| place
  focus -->|E128: a new direction for one| redirected[that direction is its next action]
  redirected -->|E129: then| place
  focus -->|E130: work nothing holds yet| fresh[a new topic, with what the session knows of it]
  fresh -->|E131: then| place
  focus -->|E135: work an earlier unfinished checkpoint or plan file holds| place
  saveAsk -->|E11: several, no focus| grouping{One checkpoint each or one for all}
  saveAsk -->|E12: one| place{Home repository on disk?}
  grouping -->|E13: chosen| place
  place -->|E14: it has none| outside[written outside every repository]
  place -->|E66: not on disk| asked{Developer says where it is?}
  asked -->|E67: yes| planned
  asked -->|E68: no one to ask| outside
  place -->|E15: yes| planned{Held in an unfinished plan file?}
  planned -->|E16: yes| inPlan[saved into the plan]
  planned -->|E17: no| match{Does it match an existing checkpoint?}
  planned -->|E125: unclear| someone
  match -->|E117: clearly or clearly not| claimed{Resumed by another session since?}
  match -->|E118: unclear| someone{Someone to answer?}
  someone -->|E119: a checkpoint, or a new one| claimed
  someone -->|E126: the plan file| inPlan
  someone -->|E120: no one to ask| asNew[written as a new checkpoint, and said so]
  claimed -->|E18: no| complete{Text holds what is required?}
  claimed -->|E19: yes, developer agrees| complete
  claimed -->|E20: yes, developer declines| notOverwritten[not overwritten]
  claimed -->|E21: yes, no one to ask| merged[the two merged and written]
  complete -->|E22: no| refusedWrite[refused, nothing written]
  complete -->|E124: it continues from a name with no checkpoint| refusedWrite
  complete -->|E23: yes| written[checkpoint written]
```

## Criteria

### UC1

- **R1** (derived) Every request the developer made in the session, one not yet started included, belongs to a topic that the reply to a save names as saved, skipped as finished, left out, or not saved and why.
  <!-- ail sdd.from: UC1, save -->
- **R2** (derived) After a save, each unfinished topic of this repo that is being saved and has no unfinished plan file is held in exactly one checkpoint in the store, alone or with the topics kept together with it, unless the save cannot be written or the developer declines to overwrite a checkpoint another session resumed.
  <!-- ail sdd.from: UC1, save, E12, E13, E23 -->
- **R3** (derived) A written checkpoint states a concrete next action.
  <!-- ail sdd.from: UC1, save, write, E23 -->
- **R4** (derived) A checkpoint holds, for a reader who never saw the session, the goal and the developer's latest instruction for the topic in their own words, what is done, what is left, what was settled, approaches that failed, and open questions.
  <!-- ail sdd.from: UC1, save -->
- **R5** (derived) A topic that already has an unfinished checkpoint keeps its settled decisions and dead ends when it is saved again, except one the session reopened on new evidence.
  <!-- ail sdd.from: UC1, save -->
- **R6** (decided) A topic that carries on from a finished checkpoint gets a new one.
  <!-- ail sdd.from: UC1, save, write; sdd.decided-by: Council 2026-12-25, Council 2026-12-27 -->
- **R7** (derived) A topic held in an unfinished plan file is saved into that plan and gets no checkpoint.
  <!-- ail sdd.from: UC1, save, E16 -->
- **R8** (accepted) With a focus given, only the work it names is saved.
  <!-- ail sdd.from: UC1, save, E10, E127; sdd.decided-by: Council 2026-12-27 -->
- **R9** (derived) A topic whose work changes another repository on disk is saved under that repository.
  <!-- ail sdd.from: UC1, save, write, E15 -->
- **R10** (derived) A checkpoint saved for a repository on disk records the repository, branch and commit of that repository, whatever the text given says; one the session updates without having worked on its branch keeps its branch and commit.
  <!-- ail sdd.from: UC1, write -->
- **R11** (derived) A checkpoint holds no secret or personal data.
  <!-- ail sdd.from: UC1, save -->
- **R12** (derived) A save makes no commit unless asked.
  <!-- ail sdd.from: UC1, save -->
- **R13** (derived) The developer is told each checkpoint written and its next action.
  <!-- ail sdd.from: UC1, save -->
- **R19** (derived) A checkpoint of a topic with no repository belongs to none and is kept apart from every repository's.
  <!-- ail sdd.from: UC1, write, store, E14 -->
- **R20** (derived) Saving a checkpoint of a repository on disk that sits in the common git folder or the store's top level moves it into the repository's folder.
  <!-- ail sdd.from: UC1, write, save -->
- **R57** (derived) A step another plugin adds to saving runs only for a topic it owns.
  <!-- ail sdd.from: UC1, extensions, save -->
- **R60** (derived) A topic that waits on another stays its own topic.
  <!-- ail sdd.from: UC1, save -->
- **R61** (derived) When several topics have work left, no focus is given and someone can answer, the developer chooses between one checkpoint each and one for all.
  <!-- ail sdd.from: UC1, save, E11, E13 -->
- **R62** (derived) When the repository of a topic is not on disk and someone can answer, the developer is asked where it is.
  <!-- ail sdd.from: UC1, save, E66, E67 -->
- **R63** (derived) A save does not overwrite a checkpoint another session resumed until the developer agrees, when there is someone to ask.
  <!-- ail sdd.from: UC1, save, write, E18, E19, E20 -->
- **R85** (derived) A save writes no new checkpoint for a finished topic.
  <!-- ail sdd.from: UC1, save, E9 -->
- **R86** (derived) A written checkpoint states what is not in git.
  <!-- ail sdd.from: UC1, save, write, E23 -->
- **R87** (derived) A text without the block of facts the capability reads, or without a place for the next action or for what is not in git, is refused and nothing is written.
  <!-- ail sdd.from: UC1, save, write, E22 -->
- **R88** (derived) A checkpoint leaves out a part that has no content, apart from the next action and what is not in git.
  <!-- ail sdd.from: UC1, save -->
- **R89** (decided) Saving a topic known to match an unfinished checkpoint makes no second file.
  <!-- ail sdd.from: UC1, save; sdd.decided-by: Council 2026-12-24 -->
- **R90** (derived) Saving into a plan file changes only its to-do states, newly found to-dos, the next action and the resumed mark.
  <!-- ail sdd.from: UC1, save, E16 -->
- **R91** (derived) With a focus given, the reply names the topics left out.
  <!-- ail sdd.from: UC1, save, E10 -->
- **R92** (derived) A saved checkpoint records when it was first saved and when it was last saved.
  <!-- ail sdd.from: UC1, write -->
- **R93** (derived) Writing onto a completed checkpoint removes its completed mark.
  <!-- ail sdd.from: UC1, write -->
- **R94** (derived) A save removes the resumed mark, except when the session that resumed the checkpoint saves it to go on working on it.
  <!-- ail sdd.from: UC1, write -->
- **R95** (derived) A save changes none of the developer's uncommitted work, apart from a plan file it saves a topic into and an untracked copy of a checkpoint it saves.
  <!-- ail sdd.from: UC1, save -->
- **R96** (derived) For each checkpoint written, the developer is given a line that resumes it from where the next session starts.
  <!-- ail sdd.from: UC1, save -->
- **R97** (derived) When a resume line is for somewhere other than the current folder's repository, the reply names the move.
  <!-- ail sdd.from: UC1, save -->
- **R101** (derived) Saving a topic removes the copy of its checkpoint inside the checkout when git does not track that copy.
  <!-- ail sdd.from: UC1, save -->
- **R102** (derived) Saving a topic leaves the copy of its checkpoint inside the checkout in place when git tracks that copy.
  <!-- ail sdd.from: UC1, save -->
- **R103** (derived) What an owned saving step adds to the checkpoint is written into it.
  <!-- ail sdd.from: UC1, extensions, save -->
- **R104** (derived) What a saving step offers is shown to the developer and never taken.
  <!-- ail sdd.from: UC1, extensions, save -->
- **R105** (derived) A checkpoint saved separately for a topic that waits on another records the one it waits on.
  <!-- ail sdd.from: UC1, save -->
- **R106** (decided) With no one to ask which grouping, topics that can be resumed separately get one checkpoint each, however short.
  <!-- ail sdd.from: UC1, save, E11, E13; sdd.decided-by: Council 2026-12-24 -->
- **R107** (derived) When the grouping is chosen with no one to ask, the reply gives the choice and its reason.
  <!-- ail sdd.from: UC1, save, E11 -->
- **R108** (derived) With no repository for a topic, or with one not on disk whose place nobody can say, its checkpoint is written outside every repository's folder.
  <!-- ail sdd.from: UC1, save, E14, E68 -->
- **R109** (derived) A checkpoint written outside every repository's folder is reported to the developer.
  <!-- ail sdd.from: UC1, save, E14, E68 -->
- **R110** (derived) With no one to ask, a save onto a checkpoint another session resumed merges the two and writes the result.
  <!-- ail sdd.from: UC1, save, write, E21 -->
- **R111** (derived) A merge made with no one to ask is reported to the developer.
  <!-- ail sdd.from: UC1, save, write, E21 -->
- **R154** (derived) With no one to ask which grouping, topics that form one chain are kept in one checkpoint.
  <!-- ail sdd.from: UC1, save, E13 -->
- **R161** (decided) Checkpoint saves an SDD mission's plan itself, and hands it to no command SDD 2 no longer has.
  <!-- ail sdd.from: UC1, E16; sdd.decided-by: Council 2026-12-24, Council 2026-12-27 -->
- **R169** (derived) A checkpoint saved for a repository on disk whose origin is on a server records the repository by the origin's host and path.
  <!-- ail sdd.from: UC1, write -->
- **R172** (derived) Saving a checkpoint that records only owner and name adds the host of the repository it is saved in.
  <!-- ail sdd.from: UC1, write -->
- **R173** (derived) A checkpoint written for a repository that is not on disk records its host when the developer's words or a URL give it, and otherwise its owner and name.
  <!-- ail sdd.from: UC1, save, E14, E68 -->
- **R197** (derived) The new checkpoint of a topic that carries on from a finished one holds the finished one's settled decisions and dead ends.
  <!-- ail sdd.from: UC1, save, write -->
- **R199** (derived) When it is unclear whether a topic matches an existing checkpoint or unfinished plan file, save asks the developer, when someone can answer.
  <!-- ail sdd.from: UC1, save, E118, E119, E125, E126 -->
- **R200** (derived) With no one to answer an unclear match, save writes a new checkpoint and says so.
  <!-- ail sdd.from: UC1, save, E118, E120, E125 -->
- **R206** (derived) Writing a checkpoint that continues from a name no checkpoint has is refused, and nothing is written.
  <!-- ail sdd.from: UC1, write, E124 -->
- **R207** (derived) A save that cannot be written ends in an error and is not reported as saved.
  <!-- ail sdd.from: UC1, write -->
- **R208** (derived) A save reads all the text it is given before it writes, however late the text arrives.
  <!-- ail sdd.from: UC1, write -->
- **R209** (accepted) When a step another plugin adds to a save fails, the save goes on without it and the developer is told.
  <!-- ail sdd.from: UC1, extensions; sdd.decided-by: Council 2026-12-27 -->
- **R210** (accepted) A focus that gives a topic of the session a new direction saves that topic with the new direction as its next action.
  <!-- ail sdd.from: UC1, save, E128, E129; sdd.decided-by: Council 2026-12-27 -->
- **R211** (accepted) A focus on work that neither the session nor an unfinished checkpoint or plan file holds saves a new checkpoint for that work, holding what the session knows that helps it.
  <!-- ail sdd.from: UC1, save, E130, E131; sdd.decided-by: Council 2026-12-27 -->
- **R212** (accepted) When two readings of a focus would save different checkpoints and someone can answer, the developer is asked which is meant, and otherwise is not asked.
  <!-- ail sdd.from: UC1, save, E10; sdd.decided-by: Council 2026-12-27 -->
- **R213** (accepted) With no one to ask what a focus means, the likelier reading is saved, and the reply says which was taken.
  <!-- ail sdd.from: UC1.2, save, E10; sdd.decided-by: Council 2026-12-27 -->
- **R214** (accepted) A focus on work that the session does not hold and an unfinished checkpoint or plan file does is saved into that one, as any save of its topic is.
  <!-- ail sdd.from: UC1, save, E135; sdd.decided-by: Council 2026-12-27 -->
- **R215** (derived) A save into a plan file that another session resumed does not ask first.
  <!-- ail sdd.from: UC1, save, E16 -->

## Open questions

None yet.
