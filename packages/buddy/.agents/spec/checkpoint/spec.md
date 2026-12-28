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
  ail.imports.store: ../../../src/checkpoint/store.ts
  ail.imports.list: ../../../src/checkpoint/list.ts
  ail.imports.write: ../../../src/checkpoint/write.ts
  ail.imports.complete: ../../../src/checkpoint/complete.ts
  ail.imports.wrap-up-spec: ./wrap-up/spec.md
  ail.imports.prune: ../../../src/checkpoint/prune.ts
  ail.imports.commit: ../../../src/checkpoint/commit.ts
  ail.imports.repobuddy: https://github.com/repobuddy/repobuddy
  ail.imports.save-spec: ./save/spec.md
---

# checkpoint: a developer stops unfinished work and a later session continues it

(derived) Unfinished work saved in one session is continued in a later one without going back over what was settled.
<!-- ail sdd.from: skill -->

The terms of the parent project spec, [repobuddy — project spec](../spec.md), hold here.

## What

A developer stops with work unfinished: the session ends, its context fills, or the work turns out to belong in another repository. What the session settled then lives only in its transcript, so the next session starts over and reopens decisions already made.

This capability writes each unfinished topic down as a checkpoint kept in the developer's home folder, and lets a later session, in any harness, clone or worktree, find it, check it against the repository, and go on from the next action. It also finishes and clears away checkpoints whose work is done, and tells the developer whether a session can be closed. It is delivered as the `checkpoint` skill and the `buddy checkpoint` command.

The criteria describe what `main` does.

## Key terms

- **K1** (derived) **checkpoint**: a file that holds one topic's unfinished work: the next action, the goal, what is done and left, what was settled, and what is not in git.
  <!-- ail sdd.from: save -->
- **K2** (derived) **topic**: a thread of work with its own goal, next action, and files. Threads that share a goal or must change the same files are one topic.
  <!-- ail sdd.from: save -->
- **K3** (derived) **home repo**: the repository a topic's work changes. **This repo** is the one the session runs in, or the one a given path is in.
  <!-- ail sdd.from: save -->
- **K4** (derived) **store**: the folder in the user's home that holds every checkpoint, outside any repository.
  <!-- ail sdd.from: store -->
- **K5** (derived) **repository key**: the name of a repository's folder in the store.
  <!-- ail sdd.from: store -->
- **K6** (derived) **older places**: where earlier versions kept checkpoints, and where a committed copy sits: the repository's common git folder, the store's top level, and a folder inside the checkout.
  <!-- ail sdd.from: list, store -->
- **K7** (derived) **plan file**: a plan of the checkout written by another tool (Cursor's plan mode, an SDD mission), with a list of to-dos.
  <!-- ail sdd.from: list -->
- **K8** (derived) **resumed mark**: what a resume writes into a checkpoint to say which session holds it and since when.
  <!-- ail sdd.from: write -->
- **K9** (derived) **completed checkpoint**: one marked as finished. It stays on disk until it is pruned.
  <!-- ail sdd.from: complete -->
- **K10** (derived) **leftover**: anything a finished topic still owes, such as an unanswered question, work not landed, or a follow-up recorded nowhere.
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
- **G8** (approved) The developer learns from what is true now whether a session can be closed, what is left, and who has to act.
  <!-- ail sdd.from: repobuddy#1104; sdd.decided-by: Council 2026-12-26; sdd.serves: A1 -->

## Non-goals

- **N1** (approved) Restoring a harness's conversation transcript: a checkpoint records the state of the work, not the conversation.
  <!-- ail sdd.from: readme; sdd.decided-by: Council 2026-12-24 -->
- **N2** (decided) Switching a branch, making a worktree, or moving the session into any folder but a worktree of its own repository that has the checkpoint's branch checked out.
  <!-- ail sdd.from: resume-ref; sdd.decided-by: Council 2026-12-24, Council 2026-12-25 -->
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

## Actors

- **A1** (approved) A developer who stops a piece of work and wants it continued later, by themselves or another agent session.
  <!-- ail sdd.decided-by: Council 2026-12-24 -->
- **A2** (derived) A developer or colleague who continues the work from another machine that has the branch but not this home folder.
  <!-- ail sdd.from: save, commit -->
- **A3** (derived) The author of another plugin or tool that builds on checkpoint: it adds steps to saving and resuming, or reads what checkpoint prints.
  <!-- ail sdd.from: extensions, readme -->

## Use cases

| Child | Skill | Loop |
| --- | --- | --- |
| [save](save/spec.md) |  | Each unfinished topic is held in one checkpoint in the store, and the developer is told how to resume it. |
| [carry](carry/spec.md) |  | One commit holds copies of them and nothing else. |
| [resume](resume/spec.md) |  | The session sums up the work, takes the recorded next action, and keeps what was settled. |
| [list](list/spec.md) |  | Every checkpoint in scope is shown with its next action, and nothing changes. |
| [finish](finish/spec.md) |  | The checkpoint is marked completed and kept. |
| [wrap-up](wrap-up/spec.md) |  | The developer is told whether the session can be closed. |

### **UC8** — Ask what checkpoint does (A1)

<!-- ail sdd.from: skill; sdd.serves: G1 -->
(derived)

- Trigger (derived) the developer asks for help, or invokes the skill with nothing to tell which action is meant.
  <!-- ail sdd.from: skill -->
- Entry node (derived) `named`
  <!-- ail sdd.from: skill -->
- Entry points (derived) the checkpoint skill's `help` (primary).
  <!-- ail sdd.from: skill -->
- Inputs (derived) none.
  <!-- ail sdd.from: skill -->
- Success (derived) the actions are listed and the developer is asked which one.
  <!-- ail sdd.from: skill -->
- Extensions:
  - **UC8.1** (decided) The session is outside every repository with nothing to save: the help comes with an offer to show the checkpoints elsewhere, when someone can answer.
    <!-- ail sdd.from: skill; sdd.decided-by: Council 2026-12-25 -->
  - **UC8.2** (decided) The help is shown in a session that has done work and no one can answer: nothing is asked.
    <!-- ail sdd.from: skill; sdd.decided-by: Council 2026-12-25 -->

### **UC9** — Call checkpoint with nothing else asked (A1)

<!-- ail sdd.from: skill; sdd.serves: G1, G3 -->

(derived)

- Trigger (derived) the developer names the checkpoint skill and asks for nothing.
  <!-- ail sdd.from: skill -->
- Entry node (derived) `worked`
  <!-- ail sdd.from: skill -->
- Entry points (derived) the checkpoint skill with no action (primary).
  <!-- ail sdd.from: skill -->
- Inputs (derived) the session itself, and the checkpoints there are.
  <!-- ail sdd.from: skill -->
- Success (derived) the one action that fits the session is taken or offered: resume, save, finish, list, delete completed checkpoints, or help.
  <!-- ail sdd.from: skill -->
- Extensions (derived) none, the criteria say what fits each session.
  <!-- ail sdd.from: skill -->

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
  onlyDone -->|E80: yes, someone to answer| bareDelete[developer asked which to delete]
  onlyDone -->|E137: yes, no one to answer| bareKept[told of them, nothing deleted]
  onlyDone -->|E84: no| left{In a repository?}
  own -->|E76: yes| toFinish[that checkpoint saved, and finished when nothing is left]
  own -->|E134: no| anyList{Any checkpoint of its own unfinished, or any unfinished checkpoint or plan file of this repository?}
  anyList -->|E135: yes| listed[listed, its own first, told to clear first, none opened]
  anyList -->|E136: no| onlyDone
  left -->|E8: yes, finished plan files aside| outsideAsk{Told nothing to save: see checkpoints outside this repository?}
  outsideAsk -->|E87: yes| outsideShown[those checkpoints shown]
  outsideAsk -->|E88: no| toEmptySave[nothing more]
  outsideAsk -->|E100: no one to answer| toEmptySave
  left -->|E69: not in a repository| helpOutside{Someone to answer?}
  helpOutside -->|E98: yes| helpOffer{Help shown: see the checkpoints outside this folder?}
  helpOffer -->|E101: yes| outsideShown
  helpOffer -->|E102: no| helpOut
  helpOutside -->|E99: no| shownOnly
```

## Criteria

### UC8

- **R56** (derived) Help names each action: save, resume, list, prune, wrap-up and help.
  <!-- ail sdd.from: UC8, skill, E1 -->
- **R77** (decided) After the help, the developer is asked which action to take, when someone can answer.
  <!-- ail sdd.from: UC8, skill, E1, E111; sdd.decided-by: Council 2026-12-25 -->
- **R152** (derived) Help changes no file.
  <!-- ail sdd.from: UC8, skill, E1 -->
- **R185** (decided) With the skill named and nothing else asked, a session outside every repository that has done work, with no work to save and no unfinished checkpoint that it resumed or wrote, is offered the checkpoints outside the folder along with the help, when there is someone to answer.
  <!-- ail sdd.from: UC8, skill, E98; sdd.decided-by: Council 2026-12-25 -->
- **R186** (decided) The checkpoints offered as outside this repository or folder are every other repository's and those that belong to none.
  <!-- ail sdd.from: UC8, skill, E87, save-spec#UC1, E101; sdd.decided-by: Council 2026-12-25 -->
- **R187** (decided) With no one to answer, the checkpoints outside are not offered.
  <!-- ail sdd.from: UC8, skill, E99, E100, save-spec#UC1; sdd.decided-by: Council 2026-12-25 -->
- **R193** (decided) When the help is shown in a session that has done work and no one can answer, nothing is asked.
  <!-- ail sdd.from: UC8, skill, E112, E99; sdd.decided-by: Council 2026-12-25 -->

### UC9

- **R14** (decided) With the skill named and nothing else asked, in a session with work to save, that work is saved.
  <!-- ail sdd.from: skill, E2, E4, E5, UC9; sdd.decided-by: Council 2026-12-24 -->
- **R80** (decided) With the skill named and nothing else asked, a session that is new or just cleared, with no earlier request and no tool use, resumes.
  <!-- ail sdd.from: skill, E3, UC9; sdd.decided-by: Council 2026-12-25 -->
- **R231** (decided) With the skill named and nothing else asked, a session that has done work, with no work left to save, that did not stay on the goal of the one unfinished checkpoint it resumed or wrote, lists the unfinished checkpoints when there is any: its own first, wherever they are filed, then every other checkpoint and plan file of this repository.
  <!-- ail sdd.from: skill, repobuddy#1099, E6, E134, E135, UC9; sdd.decided-by: Council 2026-12-27 -->
- **R232** (decided) That list tells the developer to clear the session first with `/clear`, and gives for each checkpoint the line that resumes it.
  <!-- ail sdd.from: skill, repobuddy#1099, E135, UC9; sdd.decided-by: Council 2026-12-27 -->
- **R233** (decided) That call opens no checkpoint in the current session, whether or not someone can answer.
  <!-- ail sdd.from: skill, repobuddy#1099, E135, UC9; sdd.decided-by: Council 2026-12-27 -->
- **R82** (decided) With the skill named and nothing else asked, a session in a repository that has done work, with no work left to save, no unfinished checkpoint that it resumed or wrote, and no checkpoint and no unfinished plan file of this repository, is told there is nothing to save and, when there is someone to answer, asked whether to see the checkpoints outside this repository.
  <!-- ail sdd.from: skill, save, E6, E8, E134, E136, E84, E87, E88, E100, UC9; sdd.decided-by: Council 2026-12-25 -->
- **R153** (decided) When a bare invocation saves a topic that an unfinished checkpoint holds, that checkpoint is updated.
  <!-- ail sdd.from: E5, UC9; sdd.decided-by: Council 2026-12-24, Council 2026-12-25 -->
- **R156** (decided) With the skill named and nothing else asked, a session with no work left to save that stayed on the goal of the one unfinished checkpoint it resumed or wrote saves that checkpoint first, one filed for another repository too, which finishes it when nothing is left.
  <!-- ail sdd.from: skill, E76, UC9; sdd.decided-by: Council 2026-12-25 -->
- **R157** (decided) With the skill named and nothing else asked, a session outside every repository that has done work, with no work to save and no unfinished checkpoint that it resumed or wrote, is shown the help.
  <!-- ail sdd.from: skill, E69, E134, E136, E84, E98, E99, E102, UC9; sdd.decided-by: Council 2026-12-24, Council 2026-12-25 -->
- **R162** (decided) With the skill named and nothing else asked, a session in a repository that has done work, with no work left to save, no unfinished checkpoint that it resumed or wrote, and only completed checkpoints and no unfinished plan file of this repository left, asks the developer whether to delete them.
  <!-- ail sdd.from: skill, E80, E134, E136, UC9; sdd.decided-by: Council 2026-12-24, Council 2026-12-25 -->
- **R234** (derived) With the skill named and nothing else asked, with only completed checkpoints left in the repository and no one to answer, the reply names them and nothing is deleted.
  <!-- ail sdd.from: skill, E137, UC9 -->

### Store

- **R15** (derived) Every clone and worktree of a repository whose origin is on a server reads and writes the same folder of the store.
  <!-- ail sdd.from: save-spec#UC1, store -->
- **R16** (derived) Repositories whose origins differ in host or path, other than in letter case or port, such as a fork and its upstream or the same owner and name on two hosts, keep separate folders.
  <!-- ail sdd.from: save-spec#UC1, store -->
- **R17** (derived) A repository with no origin on a server has a folder of its own, shared by its worktrees.
  <!-- ail sdd.from: save-spec#UC1, store -->
- **R18** (derived) A repository key never carries a user name or password from the origin address.
  <!-- ail sdd.from: save-spec#UC1, store -->
- **R98** (derived) An origin given as a URL and the same origin given as user@host:path name one folder.
  <!-- ail sdd.from: save-spec#UC1, store -->
- **R99** (derived) An SSH host alias in an origin is taken as written.
  <!-- ail sdd.from: save-spec#UC1, store -->
- **R100** (derived) The folder of a repository with no origin on a server is used again when the repository is deleted and made again at the same place.
  <!-- ail sdd.from: save-spec#UC1, store -->
- **R170** (derived) Outside a repository's folder of the store, a checkpoint that records its repository with a host is matched only to a repository on that host.
  <!-- ail sdd.from: save-spec#UC1, list -->
- **R171** (derived) Outside a repository's folder of the store, a checkpoint that records only owner and name is matched to a repository of that name on any host.
  <!-- ail sdd.from: save-spec#UC1, list -->

## Open questions

The Council closed Q25 on 2026-12-27 in [repobuddy#1099](https://github.com/repobuddy/repobuddy/issues/1099): R231, R232 and R233 hold the decision.

- Q69: May the wording of decided statements be made exact without changing what the capability does (R231 and the graph say unfinished checkpoints and plan files, R232 says to clear the session without naming `/clear`, R156 drops "first", UC8.1 gets the conditions of R157, resume R84 and R165 apply to a call without and with a name, resume R113 and R192 count plan files, list R39 says that it is completed, wrap-up R216 says yes when and only when, R217 promises only what the transcript records, R218 also uses the conversation, save R161 keeps to the words of Q8)? Recommend: yes, each says what main does. Unsure: they are settled, and only the Council changes a settled statement.
- Q71: Do the parts of decided statements that go beyond the quoted words stand (R231 own checkpoints first and plan files, R156 its condition, R82 finished plan files, resume R65, R163 and R165 the limits added from main, save R6 a topic done but not marked, finish R52 the places deleted from, wrap-up R219, R222 and R223)? Recommend: accept them, main does each. Unsure: an agent added them under a decided state.
- Q72: What happens to a save or a resume when a step another plugin adds fails? Recommend: the save or resume goes on without it and the developer is told. Unsure: neither the skill nor the code says, and a failed blocking check could be read the other way.

## References

Research: skipped, this spec starts an existing feature from its code and changes neither what it is nor who it is for. [wrap-up](wrap-up/spec.md) was added from [repobuddy#1104](https://github.com/repobuddy/repobuddy/issues/1104), a need its owner met; what it needs of a harness transcript was checked against the ones Claude Code keeps on disk.

- [Checkpoint skill](../../../skills/checkpoint/README.md) and its [eval cases](../../../skills/checkpoint/evals/evals.yaml).
- [Skill page](../../../../../website/src/content/docs/skills/checkpoint.md) and [command page](../../../../../website/src/content/docs/cli/skill-scripts/checkpoint.md).
- Issues [repobuddy#1091](https://github.com/repobuddy/repobuddy/issues/1091) and [repobuddy#1092](https://github.com/repobuddy/repobuddy/issues/1092); pull requests [repobuddy#1093](https://github.com/repobuddy/repobuddy/pull/1093) and [repobuddy#1094](https://github.com/repobuddy/repobuddy/pull/1094).
