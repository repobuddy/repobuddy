---
metadata:
  ail: "1.0"
  ail.imports.skill: ../../../skills/checkpoint/SKILL.md
  ail.imports.save: ../../../skills/checkpoint/references/save.md
  ail.imports.resume-ref: ../../../skills/checkpoint/references/resume.md
  ail.imports.list-ref: ../../../skills/checkpoint/references/list.md
  ail.imports.prune-ref: ../../../skills/checkpoint/references/prune.md
  ail.imports.complete-ref: ../../../skills/checkpoint/references/complete.md
  ail.imports.extensions: ../../../skills/checkpoint/references/checkpoint.extensions.default.md
  ail.imports.readme: ../../../skills/checkpoint/README.md
  ail.imports.cli: ../../../src/skills/checkpoint.ts
  ail.imports.store: ../../../src/checkpoint/store.ts
  ail.imports.list: ../../../src/checkpoint/list.ts
  ail.imports.write: ../../../src/checkpoint/write.ts
  ail.imports.resume: ../../../src/checkpoint/resume.ts
  ail.imports.show: ../../../src/checkpoint/show.ts
  ail.imports.complete: ../../../src/checkpoint/complete.ts
  ail.imports.prune: ../../../src/checkpoint/prune.ts
  ail.imports.merged: ../../../src/checkpoint/merged.ts
  ail.imports.delete: ../../../src/checkpoint/delete.ts
  ail.imports.commit: ../../../src/checkpoint/commit.ts
  ail.imports.repobuddy: https://github.com/repobuddy/repobuddy
---

# checkpoint: a developer stops unfinished work and a later session continues it

(induced) Unfinished work saved in one session is continued in a later one without going back over what was settled.
<!-- ail sdd.from: skill -->

The terms of the parent project spec, [repobuddy — project spec](../spec.md), hold here.

## What

A developer stops with work unfinished: the session ends, its context fills, or the work turns out to belong in another repository. What the session settled then lives only in its transcript, so the next session starts over and reopens decisions already made.

This capability writes each unfinished topic down as a checkpoint kept in the developer's home folder, and lets a later session, in any harness, clone or worktree, find it, check it against the repository, and go on from the next action. It also finishes and clears away checkpoints whose work is done. It is delivered as the `checkpoint` skill and the `buddy checkpoint` command.

The criteria describe what `main` does, except R14, R153, R162, R83, R84, R163, R165, R166, R167, R106, R161, R24, R39, R82, R46, R174, R175, R176, R177, R178, R179, R181, R182, R183, R184, R185, R186, R65, R81, R157, R189, R190, R191, R194, R42, R193 and R156, which the Council decided on 2026-12-24 and 2026-12-25 and `main` does not meet yet.

## Key terms

- **K1** (induced) **checkpoint**: a file that holds one topic's unfinished work: the next action, the goal, what is done and left, what was settled, and what is not in git.
  <!-- ail sdd.from: save -->
- **K2** (induced) **topic**: a thread of work with its own goal, next action, and files. Threads that share a goal or must change the same files are one topic.
  <!-- ail sdd.from: save -->
- **K3** (induced) **home repo**: the repository a topic's work changes. **This repo** is the one the session runs in, or the one a given path is in.
  <!-- ail sdd.from: save -->
- **K4** (induced) **store**: the folder in the user's home that holds every checkpoint, outside any repository.
  <!-- ail sdd.from: store -->
- **K5** (induced) **repository key**: the name of a repository's folder in the store.
  <!-- ail sdd.from: store -->
- **K6** (induced) **older places**: where earlier versions kept checkpoints, and where a committed copy sits: the repository's common git folder, the store's top level, and a folder inside the checkout.
  <!-- ail sdd.from: list, store -->
- **K7** (induced) **plan file**: a plan of the checkout written by another tool (Cursor's plan mode, an SDD mission), with a list of to-dos.
  <!-- ail sdd.from: list -->
- **K8** (induced) **resumed mark**: what a resume writes into a checkpoint to say which session holds it and since when.
  <!-- ail sdd.from: write -->
- **K9** (induced) **completed checkpoint**: one marked as finished. It stays on disk until it is pruned.
  <!-- ail sdd.from: complete -->
- **K10** (induced) **leftover**: anything a finished topic still owes, such as an unanswered question, work not landed, or a follow-up recorded nowhere.
  <!-- ail sdd.from: complete-ref -->

## Goals

- **G1** (approved) Purpose: a fresh agent session continues unfinished work from its next action without going back over what was settled.
  <!-- ail sdd.from: skill, save, resume-ref; sdd.decided-by: Council 2026-12-24; sdd.serves: A1 -->
- **G2** (approved) Saved work outlives the checkout it was saved in, and is found from every clone and worktree of its repository.
  <!-- ail sdd.from: store, repobuddy#1092; sdd.decided-by: Council 2026-12-24; sdd.serves: A1 -->
- **G3** (approved) The developer sees which work is unfinished, in one repository or in all of them, without opening any of it.
  <!-- ail sdd.from: list-ref, list; sdd.decided-by: Council 2026-12-24; sdd.serves: A1 -->
- **G4** (approved) Finished work stops showing as work to resume; finishing and pruning delete nothing unless it is marked finished and the developer agreed, and a tool can delete a checkpoint it names.
  <!-- ail sdd.from: complete-ref, prune-ref, repobuddy#1091; sdd.decided-by: Council 2026-12-24; sdd.serves: A1 -->
- **G5** (approved) Saving and resuming leave the developer's uncommitted work and commits as they were, apart from the plan file or checkpoint they record the work in, and a commit the developer asked for.
  <!-- ail sdd.from: save, resume-ref; sdd.decided-by: Council 2026-12-24; sdd.serves: A1 -->
- **G6** (approved) On request, a checkpoint travels with its branch to another machine or person without leaking this machine's paths or names.
  <!-- ail sdd.from: save, commit; sdd.decided-by: Council 2026-12-24; sdd.serves: A2 -->
- **G7** (approved) Another plugin adds its own steps to saving and resuming without replacing them or competing for the same request.
  <!-- ail sdd.from: extensions, readme; sdd.decided-by: Council 2026-12-24; sdd.serves: A3 -->

## Non-goals

- **N1** (approved) Restoring a harness's conversation transcript: a checkpoint records the state of the work, not the conversation.
  <!-- ail sdd.from: readme; sdd.decided-by: Council 2026-12-24 -->
- **N2** (approved) Switching a branch, making a worktree, or moving the session into another folder.
  <!-- ail sdd.from: resume-ref; sdd.decided-by: Council 2026-12-24 -->
- **N3** (approved) Carrying uncommitted changes with a checkpoint.
  <!-- ail sdd.from: save; sdd.decided-by: Council 2026-12-24 -->
- **N4** (approved) Deleting a checkpoint because of its age or because its branch was merged.
  <!-- ail sdd.from: prune, repobuddy#1091; sdd.decided-by: Council 2026-12-24 -->
- **N5** (approved) Carrying checkpoints over when a repository's key changes, as when its remote is renamed or transferred, an origin is added, or a repository without one is moved: nothing is moved for the developer.
  <!-- ail sdd.from: store, readme; sdd.decided-by: Council 2026-12-24 -->
- **N6** (approved) Saving without being asked: the capability does not wake itself. Running it on a schedule is the harness's.
  <!-- ail sdd.from: readme; sdd.decided-by: Council 2026-12-24 -->
- **N7** (approved) Finding every merged branch: one merged by fast-forward, or by rebase and then deleted, may go unnoticed, and its checkpoint is kept.
  <!-- ail sdd.from: readme; sdd.decided-by: Council 2026-12-24 -->
- **N8** (directed) Splitting this spec by capability now: its size is a departure from C9, accepted until a later pull request splits it.
  <!-- ail sdd.from: UC1; sdd.decided-by: Council 2026-12-24 -->

## Actors

- **A1** (approved) A developer who stops a piece of work and wants it continued later, by themselves or another agent session.
  <!-- ail sdd.decided-by: Council 2026-12-24 -->
- **A2** (induced) A developer or colleague who continues the work from another machine that has the branch but not this home folder.
  <!-- ail sdd.from: save, commit -->
- **A3** (induced) The author of another plugin or tool that builds on checkpoint: it adds steps to saving and resuming, or reads what checkpoint prints.
  <!-- ail sdd.from: extensions, readme -->

## Use cases

### **UC1** (induced) — Save unfinished work (A1, A3)

<!-- ail sdd.from: save, write; sdd.serves: G1, G2, G5, G7 -->

- Trigger (induced) the developer asks to pause, stop, save, or hand off the session's work.
  <!-- ail sdd.from: save, write -->
- Entry node (induced) `saveAsk`
  <!-- ail sdd.from: save -->
- Entry points (induced) the checkpoint skill's `save` (primary); the `buddy checkpoint write` command.
  <!-- ail sdd.from: save, write -->
- Inputs (induced) the session's requests and work, and optionally what the next session should focus on.
  <!-- ail sdd.from: save, write -->
- Success (induced) each unfinished topic is held in one checkpoint in the store, and the developer is told how to resume it.
  <!-- ail sdd.from: save, write -->
- Extensions:
  - **UC1.1** (induced) No topic has work left: nothing is written, and the developer is told so.
    <!-- ail sdd.from: save -->
  - **UC1.2** (induced) Several topics have work left: the developer chooses one checkpoint each or one for all, and with no one to ask the recommendation is taken and reported.
    <!-- ail sdd.from: save -->
  - **UC1.3** (induced) The home repo of a topic is not on disk and no one can say where, or there is none: the checkpoint is written outside any repository's folder, and the developer is told.
    <!-- ail sdd.from: save -->
  - **UC1.4** (induced) Another session resumed the checkpoint since: it is not overwritten until the developer agrees, and with no one to ask the two are merged and the developer is told.
    <!-- ail sdd.from: write, save -->

### **UC2** (induced) — Continue saved work (A1, A2, A3)

<!-- ail sdd.from: resume-ref, resume; sdd.serves: G1, G7, G5 -->

- Trigger (induced) the developer asks to pick up saved work.
  <!-- ail sdd.from: resume-ref, resume -->
- Entry node (induced) `resumeAsk`
  <!-- ail sdd.from: resume-ref -->
- Entry points (induced) the checkpoint skill's `resume` (primary); the `buddy checkpoint resume` and `mark-resumed` commands, the second for a tool (A3).
  <!-- ail sdd.from: resume-ref, resume -->
- Inputs (induced) a checkpoint's name or file, another repository's path, or nothing.
  <!-- ail sdd.from: resume-ref, resume -->
- Success (induced) the session sums up the work, takes the recorded next action, and keeps what was settled.
  <!-- ail sdd.from: resume-ref, resume -->
- Extensions:
  - **UC2.1** (induced) There is no checkpoint to open: the developer is told, and nothing is reconstructed.
    <!-- ail sdd.from: resume-ref -->
  - **UC2.2** (directed) Several checkpoints could be meant: the developer picks one, and with no one to ask none is opened and all are listed.
    <!-- ail sdd.from: resume-ref; sdd.decided-by: Council 2026-12-25 -->
  - **UC2.3** (directed) The work belongs to another repository on this machine, another worktree, or a branch that no checkout holds: the session stops and says where to go.
    <!-- ail sdd.from: resume-ref, resume; sdd.decided-by: Council 2026-12-25 -->
  - **UC2.4** (induced) The checkpoint may be open in another session, is completed, waits on another topic, or no longer matches the checkout: the developer agrees before the work goes on.
    <!-- ail sdd.from: resume-ref, resume -->
  - **UC2.5** (directed) The work found is finished, or only completed checkpoints are left: the developer is asked whether to delete.
    <!-- ail sdd.from: resume-ref; sdd.decided-by: Council 2026-12-24 -->
  - **UC2.6** (directed) The session cannot tell whether the repository of the checkpoint is on this machine: it asks where it is, and with no one to answer resumes where the session is, with a note.
    <!-- ail sdd.from: resume-ref; sdd.decided-by: Council 2026-12-25 -->

### **UC3** (induced) — See the saved work (A1, A3)

<!-- ail sdd.from: list-ref, list; sdd.serves: G3 -->

- Trigger (induced) the developer asks which checkpoints there are.
  <!-- ail sdd.from: list-ref, list -->
- Entry node (induced) `listAsk`
  <!-- ail sdd.from: list-ref -->
- Entry points (induced) the checkpoint skill's `list` (primary); the `buddy checkpoint list` command.
  <!-- ail sdd.from: list-ref, list -->
- Inputs (induced) optionally a repository's path, and whether to include every repository.
  <!-- ail sdd.from: list-ref, list -->
- Success (induced) every checkpoint in scope is shown with its next action, and nothing changes.
  <!-- ail sdd.from: list-ref, list -->
- Extensions:
  - **UC3.1** (induced) There is none: the developer is told so.
    <!-- ail sdd.from: list-ref -->
  - **UC3.2** (induced) The path given is in no repository: it is refused.
    <!-- ail sdd.from: list, cli -->
  - **UC3.3** (induced) The session is outside every repository: the checkpoints that belong to none are shown, with the repositories below the current folder that have some.
    <!-- ail sdd.from: list -->

### **UC4** (induced) — Read one checkpoint (A1, A3)

<!-- ail sdd.from: show, readme; sdd.serves: G1 -->

- Trigger (induced) a session or a tool needs the whole text of a checkpoint.
  <!-- ail sdd.from: show, readme -->
- Entry node (induced) `showAsk`
  <!-- ail sdd.from: show -->
- Entry points (induced) the `buddy checkpoint show` command (primary), which the skill uses to read.
  <!-- ail sdd.from: show, readme -->
- Inputs (induced) a checkpoint's name or file.
  <!-- ail sdd.from: show, readme -->
- Success (induced) the whole text is returned with where it was read from, and nothing changes.
  <!-- ail sdd.from: show, readme -->
- Extensions:
  - **UC4.1** (induced) No checkpoint or unfinished plan file has the name, or the file given is neither a checkpoint nor a plan file: it is refused.
    <!-- ail sdd.from: show -->

### **UC5** (induced) — Finish saved work (A1)

<!-- ail sdd.from: complete-ref, complete; sdd.serves: G4 -->

- Trigger (induced) a topic with a checkpoint is found finished while saving, resuming, or pruning.
  <!-- ail sdd.from: complete-ref, complete -->
- Entry node (induced) `finishAsk`
  <!-- ail sdd.from: complete-ref -->
- Entry points (induced) the checkpoint skill (primary); the `buddy checkpoint complete` command.
  <!-- ail sdd.from: complete-ref, complete -->
- Inputs (induced) the checkpoint.
  <!-- ail sdd.from: complete-ref, complete -->
- Success (induced) the checkpoint is marked completed and kept.
  <!-- ail sdd.from: complete-ref, complete -->
- Extensions:
  - **UC5.1** (induced) Something is left over: the developer is told what, asked what to do, and the checkpoint stays unfinished.
    <!-- ail sdd.from: complete-ref -->
  - **UC5.2** (induced) Another session resumed the checkpoint since: it is not marked until the developer agrees.
    <!-- ail sdd.from: complete, complete-ref -->

### **UC6** (induced) — Clear finished checkpoints away (A1, A3)

<!-- ail sdd.from: prune-ref, prune; sdd.serves: G4 -->

- Trigger (induced) the developer asks to prune or clean up checkpoints.
  <!-- ail sdd.from: prune-ref, prune -->
- Entry node (induced) `pruneAsk`
  <!-- ail sdd.from: prune-ref -->
- Entry points (induced) the checkpoint skill's `prune` (primary); the `buddy checkpoint prune` and `delete` commands.
  <!-- ail sdd.from: prune-ref, prune -->
- Inputs (induced) optionally a repository's path, and whether only to look.
  <!-- ail sdd.from: prune-ref, prune -->
- Success (induced) the completed checkpoints the developer agreed to are deleted.
  <!-- ail sdd.from: prune-ref, prune -->
- Extensions:
  - **UC6.1** (induced) Nothing is completed: the developer is told, and nothing is deleted.
    <!-- ail sdd.from: prune-ref, prune -->
  - **UC6.2** (induced) The developer only wants to look, or there is no one to ask: nothing is deleted.
    <!-- ail sdd.from: prune-ref -->
  - **UC6.3** (induced) A branch is merged but its checkpoint is not marked: the checkpoint is finished first, and kept when something is left over.
    <!-- ail sdd.from: prune-ref -->

### **UC7** (induced) — Carry a checkpoint with the branch (A2, A1, A3)

<!-- ail sdd.from: save, commit; sdd.serves: G6 -->

- Trigger (induced) the developer asks for a save to be committed.
  <!-- ail sdd.from: save, commit -->
- Entry node (induced) `commitAsk`
  <!-- ail sdd.from: commit -->
- Entry points (induced) the checkpoint skill's `save --commit` (primary); the `buddy checkpoint commit` command.
  <!-- ail sdd.from: save, commit -->
- Inputs (induced) the checkpoints written to this repo.
  <!-- ail sdd.from: save, commit -->
- Success (induced) one commit holds copies of them and nothing else.
  <!-- ail sdd.from: save, commit -->
- Extensions:
  - **UC7.1** (induced) A copy would leak a path or a name of this machine: nothing is committed, and each line at fault is named.
    <!-- ail sdd.from: commit -->
  - **UC7.2** (induced) A checkpoint was written to another repository or outside any: it stays uncommitted, and the developer is told.
    <!-- ail sdd.from: save -->
  - **UC7.3** (induced) A tool removes committed copies: they are removed by a commit of their own, or with the copies being added.
    <!-- ail sdd.from: commit -->

### **UC8** (induced) — Ask what checkpoint does (A1)

<!-- ail sdd.from: skill; sdd.serves: G1 -->

- Trigger (induced) the developer asks for help, or invokes the skill with nothing to tell which action is meant.
  <!-- ail sdd.from: skill -->
- Entry node (induced) `named`
  <!-- ail sdd.from: skill -->
- Entry points (induced) the checkpoint skill's `help` (primary).
  <!-- ail sdd.from: skill -->
- Inputs (induced) none.
  <!-- ail sdd.from: skill -->
- Success (induced) the actions are listed and the developer is asked which one.
  <!-- ail sdd.from: skill -->
- Extensions:
  - **UC8.1** (directed) The session is outside every repository with nothing to save: the help comes with an offer to show the checkpoints elsewhere, when someone can answer.
    <!-- ail sdd.from: skill; sdd.decided-by: Council 2026-12-25 -->
  - **UC8.2** (directed) The help is shown in a session that has done work and no one can answer: nothing is asked.
    <!-- ail sdd.from: skill; sdd.decided-by: Council 2026-12-25 -->

## Decision graph

A bare or help invocation of the skill:

```mermaid
flowchart TD
  named{What was asked?}
  named -->|E1: help| helpOut{Actions listed. Someone to answer?}
  helpOut -->|E111: yes| asked1[developer asked which]
  helpOut -->|E112: no| shownOnly[nothing asked]
  named -->|E2: nothing else| worked{Any earlier request or tool use in this session?}
  worked -->|E3: none| toResume[resume]
  worked -->|E4: some| tosave{Work to save?}
  tosave -->|E5: yes| toSave[saved, the same topic's checkpoint updated]
  tosave -->|E6: no| own{Stayed on the goal of its one unfinished checkpoint?}
  onlyDone{In a repository with only completed checkpoints and no unfinished plan file?}
  onlyDone -->|E80: yes| bareDelete[developer asked which to delete]
  onlyDone -->|E84: no| left{Any checkpoint or plan file left unfinished?}
  own -->|E76: yes| toFinish[that checkpoint saved, and finished when nothing is left]
  own -->|E77: no, and it holds no unfinished one| onlyDone
  own -->|E114: no, and it holds others unfinished| others{Anything unfinished in this repository, or outside every repository?}
  others -->|E115: yes| helpOut
  others -->|E116: no| asSave[saved as save does]
  left -->|E7: some, in a repository| helpOut
  left -->|E8: none, in a repository, finished plan files aside| outsideAsk{Told nothing to save: see checkpoints outside this repository?}
  outsideAsk -->|E87: yes| outsideShown[those checkpoints shown]
  outsideAsk -->|E88: no| toEmptySave[nothing more]
  outsideAsk -->|E100: no one to answer| toEmptySave
  left -->|E69: not in a repository| helpOutside{Someone to answer?}
  helpOutside -->|E98: yes| helpOffer{Help shown: see the checkpoints outside this folder?}
  helpOffer -->|E101: yes| outsideShown
  helpOffer -->|E102: no| helpOut
  helpOutside -->|E99: no| shownOnly
```

Saving:

```mermaid
flowchart TD
  saveAsk{Any topic with work left?}
  saveAsk -->|E9: none| nothingSaved[said so, nothing written]
  saveAsk -->|E10: a focus given, the others named| place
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

Resuming:

```mermaid
flowchart TD
  resumeAsk{Another repository's path given?}
  resumeAsk -->|E24: yes| listThere[its checkpoints listed, none opened]
  resumeAsk -->|E25: no| found{What can be opened?}
  found -->|E26: nothing| noneToOpen[said so, nothing reconstructed]
  found -->|E27: several| pick[developer picks one]
  found -->|E28: one| whose{Of this repository?}
  found -->|E113: an unfinished plan file and a completed checkpoint of one name| whose
  found -->|E89: an unfinished plan file and an unfinished checkpoint of one name| clash{Which does the developer want?}
  clash -->|E90: picks one| whose
  clash -->|E95: no one to ask| neither[neither opened, both named]
  clash -->|E91: accepts consolidating| consolidated{The plan file holds both. Delete the checkpoint?}
  consolidated -->|E96: yes| oneLeft[checkpoint deleted]
  oneLeft -->|E108: then| warned
  consolidated -->|E97: no| bothKept[checkpoint kept]
  bothKept -->|E109: then| warned
  found -->|E39: only completed ones| askDelete[developer asked whether to delete]
  pick -->|E65: picked| whose
  pick -->|E110: no one to ask| listedNone[none opened, all listed]
  whose -->|E29: another, on this machine| linesOut[lines to continue there]
  whose -->|E92: another, not on this machine| noted[told which repository it belongs to]
  noted -->|E93: then| warned
  whose -->|E30: this one| branch{Its branch checked out here?}
  whose -->|E103: of no repository| warned
  whose -->|E104: cannot tell where| where{Where does the developer say it is?}
  where -->|E105: on this machine| linesOut
  where -->|E106: not on it| noted
  where -->|E107: no one to answer| noted
  branch -->|E31: elsewhere or nowhere| stopped[stopped, the branch named]
  branch -->|E32: here| warned{Anything that needs agreement?}
  warned -->|E33: nothing| done{Goal found met during this resume?}
  warned -->|E72: commits already met the goal| done
  warned -->|E34: something else| agrees{Developer agrees?}
  warned -->|E70: it is completed and was opened by name| reopen{Developer reopens it?}
  reopen -->|E82: yes| others{Anything else that needs agreement?}
  others -->|E85: no| done
  others -->|E86: yes| agrees
  reopen -->|E83: no| askDelete
  agrees -->|E35: no| notResumed[not marked resumed]
  agrees -->|E36: yes| done
  done -->|E37: yes, with nothing left over| markDone[marked completed]
  markDone -->|E81: then| askDelete
  done -->|E71: yes, with something left over| owed[told what is left over and asked]
  done -->|E38: no| goOn[marked resumed and continued]
```

Listing:

```mermaid
flowchart TD
  listAsk{Where is the listing for?}
  listAsk -->|E40: a path in no repository| listRefused[refused]
  listAsk -->|E41: outside every repository| outsideList[checkpoints saved outside every folder, and nearby repositories]
  listAsk -->|E42: a repository with none| saysNone[said so]
  listAsk -->|E43: a repository with some| rows[one row each]
```

Reading one checkpoint:

```mermaid
flowchart TD
  showAsk{A name of a checkpoint or unfinished plan file, or a path of a checkpoint or plan file?}
  showAsk -->|E44: no| showRefused[refused]
  showAsk -->|E45: yes| shown[whole text returned]
  showAsk -->|E94: an unfinished plan file and an unfinished checkpoint of one name| bothShown[both returned with their paths]
```

Finishing:

```mermaid
flowchart TD
  finishAsk{Goal and to-dos met and nothing left over?}
  finishAsk -->|E46: no| stillOpen[developer told and asked, not marked]
  finishAsk -->|E121: no checkpoint of the name| notMarked[refused]
  finishAsk -->|E47: yes| heldBy{Resumed by another session?}
  heldBy -->|E48: no| marked[marked completed and kept]
  heldBy -->|E49: yes, developer agrees| marked
  heldBy -->|E50: yes, no agreement| unmarked[not marked]
```

Clearing away:

```mermaid
flowchart TD
  pruneAsk{What is asked, and what is there?}
  pruneAsk -->|E51: nothing completed or merged| noneDone[developer told]
  pruneAsk -->|E73: only looking| nothingMarked[nothing marked or deleted]
  pruneAsk -->|E52: a merged one not marked| mergedCheck{Anything left over?}
  pruneAsk -->|E55: completed ones| candidates{Developer agrees to delete?}
  pruneAsk -->|E122: no checkpoint of the name| notDeleted[refused]
  pruneAsk -->|E58: a tool names one| deletedOne[that one deleted]
  mergedCheck -->|E53: nothing| candidates
  mergedCheck -->|E54: something| keptMerged[kept]
  candidates -->|E56: no one to ask| nothingDeleted[nothing deleted]
  candidates -->|E74: declines| nothingDeleted
  candidates -->|E75: a named one is not completed| refusedPrune[refused, nothing deleted]
  candidates -->|E57: agrees| deleted[deleted]
```

Committing:

```mermaid
flowchart TD
  commitAsk{What is committed?}
  commitAsk -->|E123: a name with no checkpoint| noSuch[refused, nothing committed]
  commitAsk -->|E60: a checkpoint of another repository or none| staysOut[stays uncommitted, developer told]
  commitAsk -->|E61: this repository's| leak{Would a copy leak a path or name?}
  commitAsk -->|E64: a removal asked by a tool| isThere{Any named copy committed?}
  isThere -->|E78: yes| removed[committed copies removed]
  isThere -->|E79: none| refusedDrop[refused]
  leak -->|E62: yes| notCommitted[nothing committed, lines named]
  leak -->|E63: no| committed[commit holding only the copies]
```

## Criteria

### UC1

- **R1** (induced) Every request the developer made in the session, one not yet started included, belongs to a topic that the reply to a save names as saved, skipped as finished, or left out.
  <!-- ail sdd.from: UC1, save -->
- **R2** (induced) After a save, each unfinished topic of this repo that is being saved and has no unfinished plan file is held in exactly one checkpoint in the store, alone or with the topics kept together with it, unless the developer declines to overwrite a checkpoint another session resumed.
  <!-- ail sdd.from: UC1, save, E12, E13, E23 -->
- **R3** (induced) A written checkpoint states a concrete next action.
  <!-- ail sdd.from: UC1, save, write, E23 -->
- **R4** (induced) A checkpoint holds, for a reader who never saw the session, the goal and the developer's latest instruction for the topic in their own words, what is done, what is left, what was settled, approaches that failed, and open questions.
  <!-- ail sdd.from: UC1, save -->
- **R5** (induced) A topic that already has an unfinished checkpoint keeps its settled decisions and dead ends when it is saved again.
  <!-- ail sdd.from: UC1, save -->
- **R6** (directed) A topic that carries on from a finished checkpoint gets a new one.
  <!-- ail sdd.from: UC1, save, write; sdd.decided-by: Council 2026-12-25 -->
- **R7** (induced) A topic held in an unfinished plan file is saved into that plan and gets no checkpoint.
  <!-- ail sdd.from: UC1, save, E16 -->
- **R8** (induced) With a focus given, only that topic is saved.
  <!-- ail sdd.from: UC1, save, E10 -->
- **R9** (induced) A topic whose work changes another repository on disk is saved under that repository.
  <!-- ail sdd.from: UC1, save, write, E15 -->
- **R10** (induced) A saved checkpoint records the repository, branch and commit of its home repo, whatever the text given says.
  <!-- ail sdd.from: UC1, write -->
- **R11** (induced) A checkpoint holds no secret or personal data.
  <!-- ail sdd.from: UC1, save -->
- **R12** (induced) A save makes no commit unless asked.
  <!-- ail sdd.from: UC1, save -->
- **R13** (induced) The developer is told each checkpoint written and its next action.
  <!-- ail sdd.from: UC1, save -->
- **R14** (directed) With the skill named and nothing else asked, in a session with work to save, that work is saved.
  <!-- ail sdd.from: UC1, skill, E2, E4, E5; sdd.decided-by: Council 2026-12-24 -->
- **R15** (induced) Every clone and worktree of a repository whose origin is on a server reads and writes the same folder of the store.
  <!-- ail sdd.from: UC1, store -->
- **R16** (induced) Repositories whose origins differ in host or path, such as a fork and its upstream or the same owner and name on two hosts, keep separate folders.
  <!-- ail sdd.from: UC1, store -->
- **R17** (induced) A repository with no origin on a server has a folder of its own, shared by its worktrees.
  <!-- ail sdd.from: UC1, store -->
- **R18** (induced) A repository key never carries a user name or password from the origin address.
  <!-- ail sdd.from: UC1, store -->
- **R19** (induced) A checkpoint saved outside any repository belongs to none and is kept apart from every repository's.
  <!-- ail sdd.from: UC1, write, store, E14 -->
- **R20** (induced) Saving a checkpoint that sits in the common git folder or the store's top level moves it into its repository's folder.
  <!-- ail sdd.from: UC1, write, save -->
- **R57** (induced) A step another plugin adds to saving runs only for a topic it owns.
  <!-- ail sdd.from: UC1, extensions, save -->
- **R60** (induced) A topic that waits on another stays its own topic.
  <!-- ail sdd.from: UC1, save -->
- **R61** (induced) When several topics have work left and no focus is given, the developer chooses between one checkpoint each and one for all.
  <!-- ail sdd.from: UC1, save, E11, E13 -->
- **R62** (induced) When the repository of a topic is not on disk, the developer is asked where it is.
  <!-- ail sdd.from: UC1, save, E66, E67 -->
- **R63** (induced) A save does not overwrite a checkpoint another session resumed until the developer agrees, when there is someone to ask.
  <!-- ail sdd.from: UC1, save, write, E18, E19, E20 -->
- **R80** (directed) With the skill named and nothing else asked, a session that is new or just cleared, with no earlier request and no tool use, resumes.
  <!-- ail sdd.from: UC1, skill, E3; sdd.decided-by: Council 2026-12-25 -->
- **R81** (directed) With the skill named and nothing else asked, a session in a repository that has done work, with no work left to save and no unfinished checkpoint that it resumed or wrote, shows the help while a checkpoint or plan file of this repository is unfinished.
  <!-- ail sdd.from: UC1, skill, E6, E77, E7, E84; sdd.decided-by: Council 2026-12-24, Council 2026-12-25 -->
- **R82** (directed) With the skill named and nothing else asked, a session in a repository that has done work, with no work left to save, no unfinished checkpoint that it resumed or wrote, and no checkpoint and no unfinished plan file of this repository, is told there is nothing to save and, when there is someone to answer, asked whether to see the checkpoints outside this repository.
  <!-- ail sdd.from: UC1, skill, save, E6, E8, E77, E84, E87, E88, E100; sdd.decided-by: Council 2026-12-25 -->
- **R85** (induced) A save writes no new checkpoint for a finished topic.
  <!-- ail sdd.from: UC1, save, E9 -->
- **R86** (induced) A written checkpoint states what is not in git.
  <!-- ail sdd.from: UC1, save, write, E23 -->
- **R87** (induced) A text without the block of facts the capability reads, or without a place for the next action or for what is not in git, is refused and nothing is written.
  <!-- ail sdd.from: UC1, save, write, E22 -->
- **R88** (induced) A checkpoint leaves out a part that has no content, apart from the next action and what is not in git.
  <!-- ail sdd.from: UC1, save -->
- **R89** (directed) Saving a topic known to match an unfinished checkpoint makes no second file.
  <!-- ail sdd.from: UC1, save; sdd.decided-by: Council 2026-12-24 -->
- **R90** (induced) Saving into a plan file changes only its to-do states, newly found to-dos, the next action and the resumed mark.
  <!-- ail sdd.from: UC1, save, E16 -->
- **R91** (induced) With a focus given, the reply names the topics left out.
  <!-- ail sdd.from: UC1, save, E10 -->
- **R92** (induced) A saved checkpoint records when it was first saved and when it was last saved.
  <!-- ail sdd.from: UC1, write -->
- **R93** (induced) Writing onto a completed checkpoint removes its completed mark.
  <!-- ail sdd.from: UC1, write -->
- **R94** (induced) A save removes the resumed mark, except that a session still working on the checkpoint may keep its own.
  <!-- ail sdd.from: UC1, write -->
- **R95** (induced) A save changes none of the developer's uncommitted work, apart from a plan file it saves a topic into.
  <!-- ail sdd.from: UC1, save -->
- **R96** (induced) For each checkpoint written, the developer is given a line that resumes it from where the next session starts.
  <!-- ail sdd.from: UC1, save -->
- **R97** (induced) When a resume line is for somewhere other than the current folder's repository, the reply names the move.
  <!-- ail sdd.from: UC1, save -->
- **R98** (induced) An origin given as a URL and the same origin given as user@host:path name one folder.
  <!-- ail sdd.from: UC1, store -->
- **R99** (induced) An SSH host alias in an origin is taken as written.
  <!-- ail sdd.from: UC1, store -->
- **R100** (induced) The folder of a repository with no origin on a server is used again when the repository is deleted and made again at the same place.
  <!-- ail sdd.from: UC1, store -->
- **R101** (induced) A save removes a copy inside the checkout that git does not track.
  <!-- ail sdd.from: UC1, save -->
- **R102** (induced) A save leaves a committed copy inside the checkout in place.
  <!-- ail sdd.from: UC1, save -->
- **R103** (induced) What an owned saving step adds to the checkpoint is written into it.
  <!-- ail sdd.from: UC1, extensions, save -->
- **R104** (induced) What a saving step offers is shown to the developer and never taken.
  <!-- ail sdd.from: UC1, extensions, save -->
- **R105** (induced) A checkpoint saved separately for a topic that waits on another records the one it waits on.
  <!-- ail sdd.from: UC1, save -->
- **R106** (directed) With no one to ask which grouping, topics that can be resumed separately get one checkpoint each, however short.
  <!-- ail sdd.from: UC1, save, E11, E13; sdd.decided-by: Council 2026-12-24 -->
- **R107** (induced) When the grouping is chosen with no one to ask, the reply gives the choice and its reason.
  <!-- ail sdd.from: UC1, save, E11 -->
- **R108** (induced) With no repository for a topic, or with one not on disk whose place nobody can say, its checkpoint is written outside every repository's folder.
  <!-- ail sdd.from: UC1, save, E14, E68 -->
- **R109** (induced) A checkpoint written outside every repository's folder is reported to the developer.
  <!-- ail sdd.from: UC1, save, E14, E68 -->
- **R110** (induced) With no one to ask, a save onto a checkpoint another session resumed merges the two and writes the result.
  <!-- ail sdd.from: UC1, save, write, E21 -->
- **R111** (induced) A merge made with no one to ask is reported to the developer.
  <!-- ail sdd.from: UC1, save, write, E21 -->
- **R153** (directed) When a bare invocation saves a topic that an unfinished checkpoint holds, that checkpoint is updated.
  <!-- ail sdd.from: UC1, E5; sdd.decided-by: Council 2026-12-24, Council 2026-12-25 -->
- **R154** (induced) With no one to ask which grouping, topics that form one chain are kept in one checkpoint.
  <!-- ail sdd.from: UC1, save, E13 -->
- **R156** (directed) With the skill named and nothing else asked, a session with no work left to save that stayed on the goal of the one unfinished checkpoint it resumed or wrote saves that checkpoint first, one filed for another repository too, which finishes it when nothing is left.
  <!-- ail sdd.from: UC1, skill, E76; sdd.decided-by: Council 2026-12-25 -->
- **R157** (directed) With the skill named and nothing else asked, a session outside every repository that has done work, with no work to save and no unfinished checkpoint that it resumed or wrote, is shown the help.
  <!-- ail sdd.from: UC1, skill, E69, E77, E84, E98, E99, E102; sdd.decided-by: Council 2026-12-24, Council 2026-12-25 -->
- **R161** (directed) An SDD mission's plan is saved by checkpoint itself and handed to no other command.
  <!-- ail sdd.from: UC1, E16; sdd.decided-by: Council 2026-12-24 -->
- **R162** (directed) With the skill named and nothing else asked, a session in a repository that has done work, with no work left to save, no unfinished checkpoint that it resumed or wrote, and only completed checkpoints and no unfinished plan file of this repository left, asks the developer whether to delete them.
  <!-- ail sdd.from: UC1, skill, E80, E77; sdd.decided-by: Council 2026-12-24, Council 2026-12-25 -->
- **R169** (induced) A saved checkpoint of a repository whose origin is on a server records the repository by the origin's host and path.
  <!-- ail sdd.from: UC1, write -->
- **R170** (induced) Outside a repository's folder of the store, a checkpoint that records its repository with a host is matched only to a repository on that host.
  <!-- ail sdd.from: UC1, list -->
- **R171** (induced) Outside a repository's folder of the store, a checkpoint that records only owner and name is matched to a repository of that name on any host.
  <!-- ail sdd.from: UC1, list -->
- **R172** (induced) Saving a checkpoint that records only owner and name adds the host of the repository it is saved in.
  <!-- ail sdd.from: UC1, write -->
- **R173** (induced) A checkpoint written for a repository that is not on disk records its host when the developer's words or a URL give it, and otherwise its owner and name.
  <!-- ail sdd.from: UC1, save, E14, E68 -->
- **R196** (induced) With the skill named and nothing else asked, a session with no work left to save that holds two or more unfinished checkpoints it resumed or wrote, or one whose goal its work strayed from, is shown the help while a checkpoint or plan file of this repository is unfinished, and outside every repository.
  <!-- ail sdd.from: UC1, skill, E77, E7, E114, E115 -->
- **R197** (induced) The new checkpoint of a topic that carries on from a finished one holds the finished one's settled decisions and dead ends.
  <!-- ail sdd.from: UC1, save, write -->
- **R198** (induced) With the skill named and nothing else asked, a session with no work left to save that holds two or more unfinished checkpoints it resumed or wrote, or one whose goal its work strayed from, saves as `save` does in a repository with no unfinished checkpoint or plan file.
  <!-- ail sdd.from: UC1, skill, E114, E116 -->
- **R199** (induced) When it is unclear whether a topic matches an existing checkpoint or unfinished plan file, save asks the developer, when someone can answer.
  <!-- ail sdd.from: UC1, save, E118, E119, E125, E126 -->
- **R200** (induced) With no one to answer an unclear match, save writes a new checkpoint and says so.
  <!-- ail sdd.from: UC1, save, E118, E120, E125 -->
- **R206** (induced) Writing a checkpoint that continues from a name no checkpoint has is refused, and nothing is written.
  <!-- ail sdd.from: UC1, write, E124 -->

### UC2

- **R21** (induced) Resume given a name or a file opens that checkpoint.
  <!-- ail sdd.from: UC2, resume-ref, E25, E28 -->
- **R22** (induced) Given another repository's path, resume lists its checkpoints.
  <!-- ail sdd.from: UC2, resume-ref, E24 -->
- **R23** (induced) Outside a repository, a name held by a repository below the current folder is reported with that repository.
  <!-- ail sdd.from: UC2, resume, resume-ref -->
- **R24** (directed) A checkpoint of another repository that is on this machine is not resumed here, by a session outside every repository included.
  <!-- ail sdd.from: UC2, resume, E29; sdd.decided-by: Council 2026-12-25 -->
- **R25** (induced) When the branch of a checkpoint of this repository is checked out in another worktree, or in no checkout, the resume stops and names the branch, and the path that has it when one does.
  <!-- ail sdd.from: UC2, resume, readme, E31 -->
- **R26** (induced) A resume does not mark a checkpoint whose resumed mark may belong to a live session resumed until the developer agrees.
  <!-- ail sdd.from: UC2, resume, E34, E35, E36, E86 -->
- **R27** (induced) A recorded item the capability cannot check, such as a running process, is named for the session to check.
  <!-- ail sdd.from: UC2, resume -->
- **R28** (induced) A resumed mark is read as ended only when the capability can tell that its session is gone.
  <!-- ail sdd.from: UC2, list -->
- **R29** (induced) A resume that goes on marks the checkpoint with the session, the harness and the time.
  <!-- ail sdd.from: UC2, resume, write, E33, E36, E38, E85 -->
- **R30** (induced) A resume that opens a checkpoint replies first with a summary of at most six lines.
  <!-- ail sdd.from: UC2, resume-ref -->
- **R31** (induced) A resumed session takes the recorded next action.
  <!-- ail sdd.from: UC2, resume-ref, E38 -->
- **R32** (induced) A command in a checkpoint that reaches outside the repository is shown to the developer before it runs.
  <!-- ail sdd.from: UC2, resume-ref -->
- **R33** (induced) No command a resume runs moves into another repository to continue there.
  <!-- ail sdd.from: UC2, resume-ref -->
- **R34** (induced) An unfinished plan file is resumed like a checkpoint.
  <!-- ail sdd.from: UC2, resume-ref, resume -->
- **R35** (induced) A committed checkpoint in the checkout can be resumed like one in the store.
  <!-- ail sdd.from: UC2, list, resume -->
- **R58** (induced) A step another plugin adds to resuming runs only for a topic it owns.
  <!-- ail sdd.from: UC2, extensions, resume-ref -->
- **R64** (induced) With no checkpoint to open, the developer is told so and no work is reconstructed.
  <!-- ail sdd.from: UC2, resume-ref, E26 -->
- **R65** (directed) For a checkpoint of another repository that is on this machine, however it was found, the reply gives the lines to continue it there.
  <!-- ail sdd.from: UC2, resume-ref, E29; sdd.decided-by: Council 2026-12-25 -->
- **R78** (induced) A resume loads what an extension for the topic returns as context.
  <!-- ail sdd.from: UC2, extensions -->
- **R83** (directed) When resume finds a checkpoint whose work is finished with nothing left over, the developer is asked whether to delete it.
  <!-- ail sdd.from: UC2, E37, E81; sdd.decided-by: Council 2026-12-24 -->
- **R84** (directed) When resume finds only completed checkpoints and no unfinished plan file, the developer is asked whether to delete them.
  <!-- ail sdd.from: UC2, E39; sdd.decided-by: Council 2026-12-24 -->
- **R112** (induced) Resume given nothing opens the only unfinished checkpoint.
  <!-- ail sdd.from: UC2, resume-ref, E28 -->
- **R113** (directed) Resume given nothing asks which one when several are unfinished and someone can answer.
  <!-- ail sdd.from: UC2, resume-ref, E27, E65; sdd.decided-by: Council 2026-12-25 -->
- **R114** (induced) Given another repository's path, resume opens none of its checkpoints.
  <!-- ail sdd.from: UC2, resume-ref, E24 -->
- **R115** (induced) The reply that stops on a branch is worded distinctly for another worktree and for no checkout, and stably enough for a tool to read.
  <!-- ail sdd.from: UC2, resume, readme, E31 -->
- **R116** (induced) A stop on a branch cannot be overridden.
  <!-- ail sdd.from: UC2, resume, readme, E31 -->
- **R117** (induced) A resume does not mark a completed checkpoint resumed until the developer agrees.
  <!-- ail sdd.from: UC2, resume, E70, E82, E83 -->
- **R118** (induced) A resume does not mark a checkpoint that depends on an unfinished one resumed until the developer agrees.
  <!-- ail sdd.from: UC2, resume, E34, E35, E86 -->
- **R119** (induced) A resume does not mark a checkpoint whose branch has new or rewritten history resumed until the developer agrees.
  <!-- ail sdd.from: UC2, resume, E34, E35, E86 -->
- **R120** (induced) A resume does not mark a checkpoint missing a recorded uncommitted change resumed until the developer agrees.
  <!-- ail sdd.from: UC2, resume, E34, E35, E86 -->
- **R121** (induced) The opening summary of a resume gives the work and its goal, what is done, what is left, and the next step with any open question that blocks it.
  <!-- ail sdd.from: UC2, resume-ref -->
- **R122** (induced) A resumed session does not reopen a settled decision without new evidence.
  <!-- ail sdd.from: UC2, resume-ref -->
- **R123** (induced) A resumed session does not retry a dead end without the condition it names.
  <!-- ail sdd.from: UC2, resume-ref -->
- **R124** (induced) A command in a checkpoint that came from git is shown to the developer before it runs.
  <!-- ail sdd.from: UC2, resume-ref -->
- **R125** (induced) A resumed plan file stays the only record of its work.
  <!-- ail sdd.from: UC2, resume-ref, resume -->
- **R126** (induced) A blocking problem a resuming step reports stops the next action until the developer answers.
  <!-- ail sdd.from: UC2, extensions, resume-ref -->
- **R127** (induced) What a resuming step offers is shown to the developer and never taken.
  <!-- ail sdd.from: UC2, extensions, resume-ref -->
- **R128** (induced) A problem an extension marks as a note is reported without stopping the resume.
  <!-- ail sdd.from: UC2, extensions -->
- **R158** (induced) A resume that finds commits already met the goal goes on to finishing without taking the next action.
  <!-- ail sdd.from: UC2, resume-ref, E72 -->
- **R163** (directed) Resume marks a finished checkpoint completed before asking whether to delete it, waiting for the developer to agree when another session resumed it.
  <!-- ail sdd.from: UC2, resume-ref, E37, E81; sdd.decided-by: Council 2026-12-24 -->
- **R164** (directed) With something left over, resume does not ask whether to delete the checkpoint.
  <!-- ail sdd.from: UC2, resume-ref, E71; sdd.decided-by: Council 2026-12-24 -->
- **R165** (directed) A completed checkpoint opened by name, one that no unfinished plan file shares and no stop applies to, is offered for reopening before its deletion is asked about.
  <!-- ail sdd.from: UC2, resume-ref, E70, E82, E83; sdd.decided-by: Council 2026-12-24, Council 2026-12-25 -->
- **R166** (directed) The question whether to delete completed checkpoints offers to delete all of them at once.
  <!-- ail sdd.from: UC2, resume-ref, E39, E80; sdd.decided-by: Council 2026-12-24 -->
- **R167** (directed) The question whether to delete completed checkpoints names each one and lets the developer delete only those picked.
  <!-- ail sdd.from: UC2, resume-ref, E39, E80; sdd.decided-by: Council 2026-12-24 -->
- **R168** (directed) With no one to ask, the question whether to delete completed checkpoints deletes nothing.
  <!-- ail sdd.from: UC2, resume-ref, E37, E39, E80; sdd.decided-by: Council 2026-12-24 -->
- **R174** (directed) Resuming a name that both an unfinished plan file and an unfinished checkpoint have asks the developer which to open.
  <!-- ail sdd.from: UC2, resume-ref, E89, E90; sdd.decided-by: Council 2026-12-25 -->
- **R175** (directed) When an unfinished plan file and an unfinished checkpoint share a name, resume offers to consolidate the two into one.
  <!-- ail sdd.from: UC2, resume-ref, E89, E91; sdd.decided-by: Council 2026-12-25 -->
- **R176** (directed) A checkpoint of a repository that is not on this machine can be resumed where the session is.
  <!-- ail sdd.from: UC2, resume-ref, E92, E93; sdd.decided-by: Council 2026-12-25 -->
- **R177** (directed) Resuming a checkpoint of a repository that is not on this machine says which repository it belongs to.
  <!-- ail sdd.from: UC2, resume-ref, E92; sdd.decided-by: Council 2026-12-25 -->
- **R179** (directed) With no one to ask, resuming a name that both an unfinished plan file and an unfinished checkpoint have opens neither and names both.
  <!-- ail sdd.from: UC2, resume-ref, E95; sdd.decided-by: Council 2026-12-25 -->
- **R180** (directed) With no one to ask, a shared name consolidates nothing.
  <!-- ail sdd.from: UC2, resume-ref, E95; sdd.decided-by: Council 2026-12-25 -->
- **R181** (directed) Consolidating a plan file and a checkpoint keeps the plan file as the one record.
  <!-- ail sdd.from: UC2, resume-ref, E91; sdd.decided-by: Council 2026-12-25 -->
- **R182** (directed) Consolidating adds the checkpoint's settled decisions and dead ends to the plan file.
  <!-- ail sdd.from: UC2, resume-ref, E91; sdd.decided-by: Council 2026-12-25 -->
- **R183** (directed) The consolidated next action is that of whichever of the two was saved later.
  <!-- ail sdd.from: UC2, resume-ref, E91; sdd.decided-by: Council 2026-12-25 -->
- **R184** (directed) A consolidated checkpoint is deleted only after the developer agrees.
  <!-- ail sdd.from: UC2, resume-ref, E96, E97; sdd.decided-by: Council 2026-12-25 -->
- **R188** (induced) A checkpoint that belongs to no repository can be resumed where the session is.
  <!-- ail sdd.from: UC2, resume, E103 -->
- **R189** (directed) When resume cannot tell whether a checkpoint's repository is on this machine, it asks the developer where it is.
  <!-- ail sdd.from: UC2, resume-ref, E104, E105, E106; sdd.decided-by: Council 2026-12-25 -->
- **R190** (directed) When resume cannot tell whether a checkpoint's repository is on this machine and no one can answer, the checkpoint is resumed where the session is, with a note of its repository.
  <!-- ail sdd.from: UC2, resume-ref, E104, E107; sdd.decided-by: Council 2026-12-25 -->
- **R191** (directed) After a plan file and a checkpoint are consolidated, resume goes on with the plan.
  <!-- ail sdd.from: UC2, resume-ref, E108, E109; sdd.decided-by: Council 2026-12-25 -->
- **R192** (directed) With no one to ask, resume given nothing with several unfinished checkpoints opens none and lists them.
  <!-- ail sdd.from: UC2, resume-ref, E110; sdd.decided-by: Council 2026-12-25 -->
- **R194** (directed) Resuming a name that an unfinished plan file and a completed checkpoint share opens the plan.
  <!-- ail sdd.from: UC2, resume-ref, E113; sdd.decided-by: Council 2026-12-25 -->
- **R207** (induced) A tool can mark a named checkpoint or plan file resumed without the checks a resume runs.
  <!-- ail sdd.from: UC2, cli -->
- **R208** (induced) Resuming a finished plan file by its path opens it.
  <!-- ail sdd.from: UC2, resume, E25 -->

### UC3

- **R36** (induced) The list of a repository shows the checkpoints of its folder in the store and of the older places that name it.
  <!-- ail sdd.from: UC3, list, E43 -->
- **R37** (induced) A checkpoint with copies in more than one place of a repository is shown once, from its most recently saved copy.
  <!-- ail sdd.from: UC3, list -->
- **R38** (induced) Each checkpoint is listed with its name, title and next action.
  <!-- ail sdd.from: UC3, list, E43 -->
- **R39** (directed) A listed checkpoint says when it is completed, in the listing of nearby repositories too.
  <!-- ail sdd.from: UC3, list, E41; sdd.decided-by: Council 2026-12-25 -->
- **R40** (induced) With every repository asked for, each other repository's checkpoints in the store are shown.
  <!-- ail sdd.from: UC3, list -->
- **R41** (induced) Listing changes no file.
  <!-- ail sdd.from: UC3, list, list-ref -->
- **R66** (induced) With no checkpoint in scope, the developer is told so.
  <!-- ail sdd.from: UC3, list-ref, list, E42 -->
- **R67** (induced) Listing a path that is in no repository is refused.
  <!-- ail sdd.from: UC3, list, cli, E40 -->
- **R68** (induced) Outside every repository, the checkpoints saved outside every repository's folder are listed.
  <!-- ail sdd.from: UC3, list, E41 -->
- **R129** (induced) The list of a repository shows the unfinished plan files of the checkout.
  <!-- ail sdd.from: UC3, list, E43 -->
- **R130** (induced) A row shown for a checkpoint found in several places names its other copies.
  <!-- ail sdd.from: UC3, list -->
- **R131** (induced) Checkpoints are listed newest first.
  <!-- ail sdd.from: UC3, list, E43 -->
- **R132** (induced) A listed checkpoint shows, where known, its branch and where that is checked out.
  <!-- ail sdd.from: UC3, list -->
- **R133** (induced) A listed checkpoint says which unfinished topic it waits on.
  <!-- ail sdd.from: UC3, list -->
- **R134** (induced) A listed checkpoint that is resumed says whether its session is running, has ended, or cannot be told.
  <!-- ail sdd.from: UC3, list -->
- **R135** (induced) A checkpoint shown from another repository says whose it is.
  <!-- ail sdd.from: UC3, list -->
- **R136** (induced) Outside every repository, the list names the repositories a bounded depth below the current folder that have checkpoints, unless every repository is asked for.
  <!-- ail sdd.from: UC3, list, E41 -->
- **R201** (induced) An unfinished plan file and a checkpoint of one name are listed as two rows.
  <!-- ail sdd.from: UC3, list -->

### UC4

- **R42** (directed) A name that no unfinished plan file shares with an unfinished checkpoint is read as the copy a resume of that name would open.
  <!-- ail sdd.from: UC4, show, E45; sdd.decided-by: Council 2026-12-25 -->
- **R43** (induced) Reading a file by path returns it only when it is a checkpoint or a plan file.
  <!-- ail sdd.from: UC4, show -->
- **R69** (induced) Reading a name that no checkpoint or unfinished plan file has is refused.
  <!-- ail sdd.from: UC4, show, E44 -->
- **R178** (directed) Reading a name that both an unfinished plan file and an unfinished checkpoint have returns both, each with its path.
  <!-- ail sdd.from: UC4, show, E94; sdd.decided-by: Council 2026-12-25 -->

### UC5

- **R44** (induced) A checkpoint is marked completed only after each recorded goal and to-do is checked against the repository.
  <!-- ail sdd.from: UC5, complete-ref, E47, E48 -->
- **R45** (induced) Marking a checkpoint completed keeps its content.
  <!-- ail sdd.from: UC5, complete, E48 -->
- **R46** (directed) A resume given no name never offers a completed checkpoint's work to continue.
  <!-- ail sdd.from: UC5, resume-ref, list, write, E26, E27, E28, E39; sdd.decided-by: Council 2026-12-25 -->
- **R70** (induced) When anything is left over, the developer is told what and asked what to do.
  <!-- ail sdd.from: UC5, complete-ref, E46, E71 -->
- **R71** (induced) A checkpoint another session resumed is not marked completed until the developer agrees.
  <!-- ail sdd.from: UC5, complete, complete-ref, E49, E50 -->
- **R137** (induced) A checkpoint is marked completed only after one pass for leftovers finds none.
  <!-- ail sdd.from: UC5, complete-ref, E46, E48 -->
- **R138** (induced) Marking a checkpoint completed removes its resumed mark.
  <!-- ail sdd.from: UC5, complete, E48 -->
- **R139** (induced) A completed checkpoint holds nothing up that depends on it.
  <!-- ail sdd.from: UC5, resume-ref, list, write -->
- **R140** (induced) Resuming a completed checkpoint reopens it.
  <!-- ail sdd.from: UC5, resume-ref, list, write -->
- **R141** (induced) A checkpoint with something left over is not marked completed.
  <!-- ail sdd.from: UC5, complete-ref, E46, E71 -->
- **R195** (induced) A save that finds a checkpoint's topic finished, with nothing left over, marks the checkpoint completed, waiting for the developer to agree when another session resumed it.
  <!-- ail sdd.from: UC5, save, E47, E48 -->
- **R202** (induced) Marking a name completed is refused when no checkpoint has it, one that only a plan file has included.
  <!-- ail sdd.from: UC5, complete, E121 -->
- **R204** (induced) Marking completed or deleting a name that a plan file and a checkpoint share leaves the plan file as it was.
  <!-- ail sdd.from: UC5, UC6, complete, delete, E47, E58 -->

### UC6

- **R47** (induced) Pruning deletes only checkpoints marked completed.
  <!-- ail sdd.from: UC6, prune, prune-ref, E55, E57 -->
- **R48** (induced) Pruning deletes a checkpoint's copies in the store, the older places and this checkout.
  <!-- ail sdd.from: UC6, prune, delete, E57 -->
- **R49** (induced) A checkpoint never marked whose branch is found merged, by a merge, by its content, or by a merged pull request, is reported.
  <!-- ail sdd.from: UC6, prune, merged, E52 -->
- **R50** (induced) When GitHub cannot be asked about pull requests, the developer is told that a merged branch may be missing.
  <!-- ail sdd.from: UC6, prune, merged -->
- **R51** (induced) A plan file is never pruned.
  <!-- ail sdd.from: UC6, prune -->
- **R52** (directed) A tool can delete one named checkpoint, completed or not, from the store, the older places and this checkout.
  <!-- ail sdd.from: UC6, delete, cli, E58; sdd.decided-by: Council 2026-12-24 -->
- **R59** (induced) The skill deletes only the checkpoints the developer agreed to by name.
  <!-- ail sdd.from: UC6, prune-ref, E74, E57 -->
- **R72** (induced) With nothing completed, the developer is told so.
  <!-- ail sdd.from: UC6, prune, prune-ref, E51 -->
- **R73** (induced) When the developer asks only to look, a prune deletes nothing.
  <!-- ail sdd.from: UC6, prune-ref, E73 -->
- **R79** (induced) A prune not asked only to look checks a merged, unmarked checkpoint for leftovers before anything is deleted.
  <!-- ail sdd.from: UC6, prune-ref, E52 -->
- **R142** (induced) The prune command deletes nothing unless told to.
  <!-- ail sdd.from: UC6, prune, prune-ref, E56 -->
- **R143** (induced) When a checkpoint named to the prune command is not completed, nothing is deleted.
  <!-- ail sdd.from: UC6, prune, prune-ref, E75 -->
- **R144** (induced) Pruning leaves the removal of a committed copy unstaged.
  <!-- ail sdd.from: UC6, prune, delete, E57 -->
- **R145** (induced) Deleting one checkpoint stages the removal of a committed copy unless asked otherwise.
  <!-- ail sdd.from: UC6, delete, cli, E58 -->
- **R146** (induced) With no one to ask, the skill deletes nothing.
  <!-- ail sdd.from: UC6, prune-ref, E56 -->
- **R147** (induced) A prune not asked only to look marks a merged checkpoint with nothing left over as completed, waiting for the developer to agree when another session resumed it.
  <!-- ail sdd.from: UC6, prune-ref, E53 -->
- **R148** (induced) During a prune, a merged checkpoint with something left over is kept.
  <!-- ail sdd.from: UC6, prune-ref, E54 -->
- **R155** (induced) A merged checkpoint a prune has just marked completed is offered for deletion with the completed ones.
  <!-- ail sdd.from: UC6, prune-ref, E53 -->
- **R159** (induced) When the developer asks only to look, a prune marks nothing completed.
  <!-- ail sdd.from: UC6, prune-ref, E73 -->
- **R203** (induced) Deleting a name is refused when no checkpoint has it, one that only a plan file has included.
  <!-- ail sdd.from: UC6, delete, E122 -->

### UC7

- **R53** (induced) A commit of checkpoints holds only the copies it adds and removes in the checkout, and no other staged or unstaged change.
  <!-- ail sdd.from: UC7, commit, E61, E63 -->
- **R54** (induced) No committed copy holds a path under a home folder or a drive letter, the user name or the machine name, unless the developer said a matching word is harmless.
  <!-- ail sdd.from: UC7, commit -->
- **R55** (induced) The commit message follows the repository's convention when it has one.
  <!-- ail sdd.from: UC7, save, commit -->
- **R74** (induced) When a copy would leak, nothing is committed.
  <!-- ail sdd.from: UC7, commit, E62 -->
- **R75** (induced) A checkpoint written to another repository, or outside any, stays uncommitted.
  <!-- ail sdd.from: UC7, save, E60 -->
- **R76** (induced) A tool can remove committed copies in the same commit as copies being added.
  <!-- ail sdd.from: UC7, commit, E64, E78 -->
- **R149** (induced) When a copy would leak, each line at fault is named.
  <!-- ail sdd.from: UC7, commit, E62 -->
- **R150** (induced) The developer is told of a checkpoint that stays uncommitted.
  <!-- ail sdd.from: UC7, save, E60 -->
- **R151** (induced) A tool can commit the removal of committed copies alone.
  <!-- ail sdd.from: UC7, commit, E64, E78 -->
- **R160** (induced) A commit of removals alone is refused when none of the named checkpoints is committed.
  <!-- ail sdd.from: UC7, commit, E79 -->
- **R205** (induced) Committing a name that has no checkpoint is refused, and nothing is committed.
  <!-- ail sdd.from: UC7, commit, E123 -->

### UC8

- **R56** (induced) Help names each action: save, resume, list, prune and help.
  <!-- ail sdd.from: UC8, skill, E1 -->
- **R77** (directed) After the help, the developer is asked which action to take, when someone can answer.
  <!-- ail sdd.from: UC8, skill, E1, E111; sdd.decided-by: Council 2026-12-25 -->
- **R152** (induced) Help changes no file.
  <!-- ail sdd.from: UC8, skill, E1 -->
- **R185** (directed) With the skill named and nothing else asked, a session outside every repository that has done work, with no work to save and no unfinished checkpoint that it resumed or wrote, is offered the checkpoints outside the folder along with the help, when there is someone to answer.
  <!-- ail sdd.from: UC8, skill, E98; sdd.decided-by: Council 2026-12-25 -->
- **R186** (directed) The checkpoints offered as outside this repository or folder are every other repository's and those that belong to none.
  <!-- ail sdd.from: UC8, skill, E87, UC1, E101; sdd.decided-by: Council 2026-12-25 -->
- **R187** (directed) With no one to answer, the checkpoints outside are not offered.
  <!-- ail sdd.from: UC8, skill, E99, E100, UC1; sdd.decided-by: Council 2026-12-25 -->
- **R193** (directed) When the help is shown in a session that has done work and no one can answer, nothing is asked.
  <!-- ail sdd.from: UC8, skill, E112, E99; sdd.decided-by: Council 2026-12-25 -->

## Open questions

- Q25: (kept open by Council's choice, "q41: not sure. We can leave the current behavior as is and file an issue to track. Maybe we should switch over to resume.") What should a bare call do when nothing is left to save and the session's own unfinished checkpoints give no single action? Recommended: keep main's behavior until [repobuddy#1099](https://github.com/repobuddy/repobuddy/issues/1099) is decided.

## References

Research: skipped, this spec starts an existing feature from its code and changes neither what it is nor who it is for.

- [Checkpoint skill](../../../skills/checkpoint/README.md) and its [eval cases](../../../skills/checkpoint/evals/evals.yaml).
- [Skill page](../../../../../website/src/content/docs/skills/checkpoint.md) and [command page](../../../../../website/src/content/docs/cli/skill-scripts/checkpoint.md).
- Issues [repobuddy#1091](https://github.com/repobuddy/repobuddy/issues/1091) and [repobuddy#1092](https://github.com/repobuddy/repobuddy/issues/1092); pull requests [repobuddy#1093](https://github.com/repobuddy/repobuddy/pull/1093) and [repobuddy#1094](https://github.com/repobuddy/repobuddy/pull/1094).
