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

- **G1** (induced) Purpose: a fresh agent session continues unfinished work from its next action without going back over what was settled.
  <!-- ail sdd.from: skill, save, resume-ref; sdd.serves: A1 -->
- **G2** (induced) Saved work outlives the checkout it was saved in, and is found from every clone and worktree of its repository.
  <!-- ail sdd.from: store, repobuddy#1092; sdd.serves: A1 -->
- **G3** (induced) The developer sees which work is unfinished, in one repository or in all of them, without opening any of it.
  <!-- ail sdd.from: list-ref, list; sdd.serves: A1 -->
- **G4** (induced) Finished work stops showing as work to resume, and finishing and pruning delete nothing unless it is marked finished and the developer agreed.
  <!-- ail sdd.from: complete-ref, prune-ref, repobuddy#1091; sdd.serves: A1 -->
- **G5** (induced) Saving and resuming leave the developer's uncommitted work and commits as they were, apart from the plan file or checkpoint they record the work in, and a commit the developer asked for.
  <!-- ail sdd.from: save, resume-ref; sdd.serves: A1 -->
- **G6** (induced) On request, a checkpoint travels with its branch to another machine or person without leaking this machine's paths or names.
  <!-- ail sdd.from: save, commit; sdd.serves: A2 -->
- **G7** (induced) Another plugin adds its own steps to saving and resuming without replacing them or competing for the same request.
  <!-- ail sdd.from: extensions, readme; sdd.serves: A3 -->

## Non-goals

- **N1** (induced) Restoring a harness's conversation transcript: a checkpoint records the state of the work, not the conversation.
  <!-- ail sdd.from: readme -->
- **N2** (induced) Switching a branch, making a worktree, or moving the session into another folder.
  <!-- ail sdd.from: resume-ref -->
- **N3** (induced) Carrying uncommitted changes with a checkpoint.
  <!-- ail sdd.from: save -->
- **N4** (induced) Deleting a checkpoint because of its age or because its branch was merged.
  <!-- ail sdd.from: prune, repobuddy#1091 -->
- **N5** (induced) Carrying checkpoints over when a repository's key changes, as when its remote is renamed or transferred, an origin is added, or a repository without one is moved: nothing is moved for the developer.
  <!-- ail sdd.from: store, readme -->
- **N6** (induced) Saving without being asked: the capability does not wake itself. Running it on a schedule is the harness's.
  <!-- ail sdd.from: readme -->
- **N7** (induced) Finding every merged branch: one merged by fast-forward, or by rebase and then deleted, may go unnoticed, and its checkpoint is kept.
  <!-- ail sdd.from: readme -->

## Actors

- **A1** (assumed) A developer who stops a piece of work and wants it continued later, by themselves or another agent session.
  <!-- ail -->
- **A2** (induced) A developer or colleague who continues the work from another machine that has the branch but not this home folder.
  <!-- ail sdd.from: save, commit -->
- **A3** (induced) The author of another plugin or tool that builds on checkpoint: it adds steps to saving and resuming, or reads what checkpoint prints.
  <!-- ail sdd.from: extensions, readme -->

## Use cases

### **UC1** (induced) — Save unfinished work (A1, A3)

<!-- ail sdd.from: save, write; sdd.serves: G1, G2, G5, G7 -->

- Trigger (induced) the developer asks to pause, stop, save, or hand off the session's work.
  <!-- ail sdd.from: save, write -->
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
- Entry points (induced) the checkpoint skill's `resume` (primary); the `buddy checkpoint resume` command.
  <!-- ail sdd.from: resume-ref, resume -->
- Inputs (induced) a checkpoint's name or file, another repository's path, or nothing.
  <!-- ail sdd.from: resume-ref, resume -->
- Success (induced) the session sums up the work, takes the recorded next action, and keeps what was settled.
  <!-- ail sdd.from: resume-ref, resume -->
- Extensions:
  - **UC2.1** (induced) There is no checkpoint to open: the developer is told, and nothing is reconstructed.
    <!-- ail sdd.from: resume-ref -->
  - **UC2.2** (induced) Several checkpoints could be meant: the developer picks one.
    <!-- ail sdd.from: resume-ref -->
  - **UC2.3** (induced) The work belongs to another repository, another worktree, or a branch that no checkout holds: the session stops and says where to go.
    <!-- ail sdd.from: resume-ref, resume -->
  - **UC2.4** (induced) The checkpoint may be open in another session, is completed, waits on another topic, or no longer matches the checkout: the developer agrees before the work goes on.
    <!-- ail sdd.from: resume-ref, resume -->

### **UC3** (induced) — See the saved work (A1, A3)

<!-- ail sdd.from: list-ref, list; sdd.serves: G3 -->

- Trigger (induced) the developer asks which checkpoints there are.
  <!-- ail sdd.from: list-ref, list -->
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
- Entry points (induced) the `buddy checkpoint show` command (primary), which the skill uses to read.
  <!-- ail sdd.from: show, readme -->
- Inputs (induced) a checkpoint's name or file.
  <!-- ail sdd.from: show, readme -->
- Success (induced) the whole text is returned with where it was read from, and nothing changes.
  <!-- ail sdd.from: show, readme -->
- Extensions:
  - **UC4.1** (induced) No checkpoint or plan file has the name, or the file is neither: it is refused.
    <!-- ail sdd.from: show -->

### **UC5** (induced) — Finish saved work (A1)

<!-- ail sdd.from: complete-ref, complete; sdd.serves: G4 -->

- Trigger (induced) a topic with a checkpoint is found finished while saving, resuming, or pruning.
  <!-- ail sdd.from: complete-ref, complete -->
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
- Entry points (induced) the checkpoint skill's `help` (primary).
  <!-- ail sdd.from: skill -->
- Inputs (induced) none.
  <!-- ail sdd.from: skill -->
- Success (induced) the actions are listed and the developer is asked which one.
  <!-- ail sdd.from: skill -->
- Extensions (induced) none, help only lists the actions and asks.
  <!-- ail sdd.from: skill -->

## Decision graph

The skill named with nothing else asked, first row that holds (R14):

| Work done in this session | Stayed on one checkpoint's goal | Checkpoint or plan file left unfinished | Done |
| --- | --- | --- | --- |
| no | any | any | resume |
| yes | yes | any | update that checkpoint |
| yes | no | no | save |
| yes | no | yes | show the help and ask |

Saving one topic:

| Work left | In an unfinished plan file | Resumed by another session since | Developer | Done |
| --- | --- | --- | --- | --- |
| no | any | any | any | named as finished, no new checkpoint |
| yes | yes | any | any | saved into the plan |
| yes | no | no | any | one checkpoint written |
| yes | no | yes | agrees | overwritten |
| yes | no | yes | declines | not overwritten |
| yes | no | yes | no one to ask | the two merged, written, and said so |

Resuming, first row that holds:

| Checkpoint to open | Names | Its branch | Warning (in use, completed, waiting, behind commits, not in git missing) | Developer | Done |
| --- | --- | --- | --- | --- | --- |
| none | any | any | any | any | said so, nothing reconstructed |
| found | another repository | any | any | any | lines to continue there |
| found | this repository | elsewhere or nowhere | any | any | stopped, the branch named |
| found | this repository | here | some | does not agree | not resumed |
| found | this repository | here | some | agrees | marked resumed and continued |
| found | this repository | here | none | any | marked resumed and continued |

## Criteria

### UC1

- **R1** (induced) Every request the developer made in the session, one not yet started included, belongs to a topic that the reply to a save names as saved, skipped as finished, or left out.
  <!-- ail sdd.from: UC1, save -->
- **R2** (induced) After a save, each unfinished topic of this repo that is being saved and has no plan file is held in exactly one checkpoint in the store, alone or with the topics kept together with it, and a finished topic gets no new one.
  <!-- ail sdd.from: UC1, save -->
- **R3** (induced) A checkpoint states a concrete next action and what is not in git; a text without the block of facts the capability reads, or without a place for either of those two, is refused and nothing is written.
  <!-- ail sdd.from: UC1, save, write -->
- **R4** (induced) A checkpoint holds, for a reader who never saw the session, the goal and the developer's latest instruction for the topic in their own words, what is done, what is left, what was settled, approaches that failed, and open questions, leaving out what has no content.
  <!-- ail sdd.from: UC1, save -->
- **R5** (induced) A topic that already has a checkpoint updates it: its settled decisions and dead ends are kept, and no second file is made.
  <!-- ail sdd.from: UC1, save -->
- **R6** (induced) A topic that carries on from a finished checkpoint gets a new one that holds the finished one's settled decisions and dead ends.
  <!-- ail sdd.from: UC1, save, write -->
- **R7** (induced) A topic held in an unfinished plan file is saved into that plan and gets no checkpoint: the to-do states, newly found to-dos, the next action and the resumed mark change, and nothing else in the plan does.
  <!-- ail sdd.from: UC1, save -->
- **R8** (induced) With a focus given, only that topic is saved, and the others are named as left out.
  <!-- ail sdd.from: UC1, save -->
- **R9** (induced) A topic whose work changes another repository on disk is saved under that repository, with its branch and commit.
  <!-- ail sdd.from: UC1, save, write -->
- **R10** (induced) A saved checkpoint records the repository, branch and commit of its home repo, when it was first saved and when it was last saved, whatever the text given says, and a save clears any resumed or completed mark, except that a session still working on it may keep its own resumed mark.
  <!-- ail sdd.from: UC1, write -->
- **R11** (induced) A checkpoint holds no secret or personal data.
  <!-- ail sdd.from: UC1, save -->
- **R12** (induced) A save makes no commit unless asked, and changes none of the developer's uncommitted work, apart from a plan file it saves a topic into.
  <!-- ail sdd.from: UC1, save -->
- **R13** (induced) The developer is told each checkpoint written and its next action, each topic skipped or left out, and a line to resume each one that works from where the next session starts, naming the move when that is outside the home repo.
  <!-- ail sdd.from: UC1, save -->
- **R14** (induced) With the skill named and nothing else asked, the first of these that holds is done: resume when the session has done no work yet; update the one checkpoint it resumed or wrote when it has stayed on that goal; save when in a repository with no checkpoint or plan file left unfinished; otherwise show the help.
  <!-- ail sdd.from: UC1, skill -->
- **R15** (induced) Every clone and worktree of a repository whose origin is on a server reads and writes the same folder of the store, whether the origin is given as a URL or as user@host:path; an SSH host alias is taken as written.
  <!-- ail sdd.from: UC1, store -->
- **R16** (induced) Repositories whose origins differ in host or path, such as a fork and its upstream or the same owner and name on two hosts, keep separate folders.
  <!-- ail sdd.from: UC1, store -->
- **R17** (induced) A repository with no origin on a server has a folder of its own, shared by its worktrees and kept when it is deleted and made again at the same place.
  <!-- ail sdd.from: UC1, store -->
- **R18** (induced) A repository key never carries a user name or password from the origin address.
  <!-- ail sdd.from: UC1, store -->
- **R19** (induced) A checkpoint saved outside any repository belongs to none and is kept apart from every repository's.
  <!-- ail sdd.from: UC1, write, store -->
- **R20** (induced) Saving a checkpoint that sits in the common git folder or the store's top level moves it into its repository's folder; a copy inside the checkout is removed by the skill when git does not track it, and left when it does.
  <!-- ail sdd.from: UC1, write, save -->
- **R57** (induced) A step another plugin adds to saving runs only for a topic it owns; what it adds to the checkpoint is written, and what it offers is shown and never taken.
  <!-- ail sdd.from: UC1, extensions, save -->
- **R60** (induced) A topic that waits on another stays its own topic; when saved separately, its checkpoint records the one it waits on.
  <!-- ail sdd.from: UC1, save -->
- **R61** (induced) When several topics have work left and no focus is given, the developer chooses between one checkpoint each and one for all; with no one to ask, topics that can be resumed separately get one each and a single chain of short steps gets one, and the choice and its reason are reported.
  <!-- ail sdd.from: UC1, save -->
- **R62** (induced) When the repository of a topic is not on disk, the developer is asked where it is; with no one to ask, or when the topic has none, its checkpoint is written outside every repository's folder and the developer is told.
  <!-- ail sdd.from: UC1, save -->
- **R63** (induced) A save does not overwrite a checkpoint another session resumed until the developer agrees; with no one to ask, it merges the two, overwrites, and says so.
  <!-- ail sdd.from: UC1, save, write -->

### UC2

- **R21** (induced) Given a name or a file, resume opens that checkpoint; given none, it opens the only unfinished one, and asks when there are several.
  <!-- ail sdd.from: UC2, resume-ref -->
- **R22** (induced) Given another repository's path, resume lists its checkpoints and gives the lines to continue there, and opens none.
  <!-- ail sdd.from: UC2, resume-ref -->
- **R23** (induced) Outside a repository, a name held by a repository below the current folder is reported with that repository and the lines to continue there.
  <!-- ail sdd.from: UC2, resume, resume-ref -->
- **R24** (induced) A checkpoint of another repository is not resumed here.
  <!-- ail sdd.from: UC2, resume -->
- **R25** (induced) When the checkpoint's branch is checked out in another worktree, or in no checkout, the reply names the branch, and the path that has it when one does, in wording that is distinct for each case and stable for a tool to read; neither can be overridden.
  <!-- ail sdd.from: UC2, resume, readme -->
- **R26** (induced) A checkpoint whose resumed mark may belong to a live session, one marked completed, one that depends on an unfinished one, one whose branch has new or rewritten history, or one missing a recorded uncommitted change is not marked resumed until the developer agrees.
  <!-- ail sdd.from: UC2, resume -->
- **R27** (induced) A recorded item the capability cannot check, such as a running process, is named for the session to check.
  <!-- ail sdd.from: UC2, resume -->
- **R28** (induced) A resumed mark is read as ended only when the capability can tell that its session is gone; when it cannot tell, the checkpoint may still be open.
  <!-- ail sdd.from: UC2, list -->
- **R29** (induced) A resume that goes on marks the checkpoint with the session, the harness and the time.
  <!-- ail sdd.from: UC2, resume, write -->
- **R30** (induced) The reply to a resume opens with a summary of at most six lines: the work and its goal, what is done, what is left, and the next step with any open question that blocks it.
  <!-- ail sdd.from: UC2, resume-ref -->
- **R31** (induced) A resumed session takes the recorded next action, does not reopen a settled decision without new evidence, and does not retry a dead end without the condition it names.
  <!-- ail sdd.from: UC2, resume-ref -->
- **R32** (induced) A command the checkpoint holds that reaches outside the repository, or any command in a checkpoint that came from git, is shown to the developer before it runs.
  <!-- ail sdd.from: UC2, resume-ref -->
- **R33** (induced) No command a resume runs moves into another repository to continue there.
  <!-- ail sdd.from: UC2, resume-ref -->
- **R34** (induced) An unfinished plan file is resumed like a checkpoint, and stays the only record of its work.
  <!-- ail sdd.from: UC2, resume-ref, resume -->
- **R35** (induced) A committed checkpoint in the checkout can be resumed like one in the store.
  <!-- ail sdd.from: UC2, list, resume -->
- **R58** (induced) A step another plugin adds to resuming runs only for a topic it owns: a blocking problem it reports stops the next action until the developer answers, and what it offers is shown and never taken.
  <!-- ail sdd.from: UC2, extensions, resume-ref -->
- **R64** (induced) With no checkpoint to open, the developer is told so and no work is reconstructed.
  <!-- ail sdd.from: UC2, resume-ref -->
- **R65** (induced) For a checkpoint that names another repository, the reply gives the lines to continue it there.
  <!-- ail sdd.from: UC2, resume-ref -->
- **R78** (induced) A resume loads what an extension for the topic returns as context, and reports a problem it marks as a note without stopping.
  <!-- ail sdd.from: UC2, extensions -->

### UC3

- **R36** (induced) The list of a repository shows the checkpoints of its folder in the store and of the older places that name it, and the unfinished plan files of the checkout.
  <!-- ail sdd.from: UC3, list -->
- **R37** (induced) A name found in more than one place of a repository is shown once, from its most recently saved copy, with the other copies named.
  <!-- ail sdd.from: UC3, list -->
- **R38** (induced) Each checkpoint is shown with its name, title and next action, newest first, and where known its branch and where that is checked out.
  <!-- ail sdd.from: UC3, list -->
- **R39** (induced) A checkpoint says when it is completed and which unfinished topic it waits on, and for a resumed one whether its session is running, has ended, or cannot be told.
  <!-- ail sdd.from: UC3, list -->
- **R40** (induced) With every repository asked for, each other repository's checkpoints in the store are shown, each saying whose it is.
  <!-- ail sdd.from: UC3, list -->
- **R41** (induced) Listing changes no file and opens no checkpoint.
  <!-- ail sdd.from: UC3, list, list-ref -->
- **R66** (induced) With no checkpoint in scope, the developer is told so.
  <!-- ail sdd.from: UC3, list-ref, list -->
- **R67** (induced) Listing a path that is in no repository is refused.
  <!-- ail sdd.from: UC3, list, cli -->
- **R68** (induced) Outside every repository, the checkpoints that belong to none are listed, with the repositories a bounded depth below the current folder that have checkpoints, unless every repository is asked for.
  <!-- ail sdd.from: UC3, list -->

### UC4

- **R42** (induced) A checkpoint read by name is the copy a resume of that name would open.
  <!-- ail sdd.from: UC4, show -->
- **R43** (induced) Reading a file by path returns it only when it is a checkpoint or a plan file.
  <!-- ail sdd.from: UC4, show -->
- **R69** (induced) Reading a name that no checkpoint or plan file has is refused.
  <!-- ail sdd.from: UC4, show -->

### UC5

- **R44** (induced) A checkpoint is marked completed only after each recorded goal and to-do is checked against the repository and one pass for leftovers finds none.
  <!-- ail sdd.from: UC5, complete-ref -->
- **R45** (induced) Marking a checkpoint completed keeps its content, apart from the resumed mark, which is removed.
  <!-- ail sdd.from: UC5, complete -->
- **R46** (induced) A completed checkpoint is not offered as work to resume, holds nothing up that depends on it, and is reopened by saving or resuming it.
  <!-- ail sdd.from: UC5, resume-ref, list, write -->
- **R70** (induced) When anything is left over, the developer is told what and asked, and the checkpoint is not marked completed.
  <!-- ail sdd.from: UC5, complete-ref -->
- **R71** (induced) A checkpoint another session resumed is not marked completed until the developer agrees.
  <!-- ail sdd.from: UC5, complete, complete-ref -->

### UC6

- **R47** (induced) Pruning deletes only checkpoints marked completed, and the command deletes none unless told to; when a named one is not completed, nothing is deleted.
  <!-- ail sdd.from: UC6, prune, prune-ref -->
- **R48** (induced) Pruning deletes a checkpoint's copies in the store, the older places and this checkout, and leaves the removal of a committed copy unstaged.
  <!-- ail sdd.from: UC6, prune, delete -->
- **R49** (induced) A checkpoint never marked whose branch is found merged, by a merge, by its content, or by a merged pull request, is reported and is not deleted while unmarked.
  <!-- ail sdd.from: UC6, prune, merged -->
- **R50** (induced) When GitHub cannot be asked about pull requests, the developer is told that a merged branch may be missing.
  <!-- ail sdd.from: UC6, prune, merged -->
- **R51** (induced) A plan file is never pruned.
  <!-- ail sdd.from: UC6, prune -->
- **R52** (induced) A tool can delete one named checkpoint, completed or not, from the store, the older places and this checkout; the removal of a committed copy is staged unless it asks otherwise.
  <!-- ail sdd.from: UC6, delete, cli -->
- **R59** (induced) The skill deletes only the checkpoints the developer agreed to by name.
  <!-- ail sdd.from: UC6, prune-ref -->
- **R72** (induced) With nothing completed, the developer is told and nothing is deleted.
  <!-- ail sdd.from: UC6, prune, prune-ref -->
- **R73** (induced) When the developer asks only to look, or there is no one to ask, the skill deletes nothing.
  <!-- ail sdd.from: UC6, prune-ref -->
- **R79** (induced) During a prune, a merged checkpoint not yet marked is checked for leftovers first: with none it is marked and may be deleted, otherwise it is kept.
  <!-- ail sdd.from: UC6, prune-ref -->

### UC7

- **R53** (induced) A commit of checkpoints holds only their copies in the checkout, and no other staged or unstaged change.
  <!-- ail sdd.from: UC7, commit -->
- **R54** (induced) No committed copy holds a path under a home folder or a drive letter, the user name or the machine name, unless the developer said a matching word is harmless.
  <!-- ail sdd.from: UC7, commit -->
- **R55** (induced) The commit message follows the repository's convention when it has one.
  <!-- ail sdd.from: UC7, save, commit -->
- **R74** (induced) When a copy would leak, nothing is committed and each line at fault is named.
  <!-- ail sdd.from: UC7, commit -->
- **R75** (induced) A checkpoint written to another repository, or outside any, stays uncommitted and the developer is told.
  <!-- ail sdd.from: UC7, save -->
- **R76** (induced) A tool can remove committed copies in the same commit, or in a commit of removals alone.
  <!-- ail sdd.from: UC7, commit -->

### UC8

- **R56** (induced) Help names each action, save, resume, list, prune and help, and changes no file.
  <!-- ail sdd.from: UC8, skill -->
- **R77** (induced) After the help, the developer is asked which action to take.
  <!-- ail sdd.from: UC8, skill -->

## Open questions

- Q1: The purpose (G1) and goals (G2 to G7) are induced from the code, the skill text and issues repobuddy#1091 and repobuddy#1092, the developer as actor (A1) is assumed, and the non-goals are induced. Are they what checkpoint is and is not for? Recommended: approve them as written.
- Q2: When the skill is named with no request, does it save when no checkpoint is left unfinished (R14, from the skill text), or only when the repository has no checkpoint at all (the skill's README and its docs page)? Recommended: keep R14 and correct the two pages.
- Q3: Is an SDD mission plan saved and resumed by checkpoint itself (R7), or handed to SDD's own pause and resume (the skill's save step for a plan file, and its README)? Recommended: checkpoint itself, and drop the hand-off, which names commands of the first-generation SDD plugin.
- Q4: Should deleting one checkpoint whether or not it is completed (R52) stay? No step of the skill uses it, and it sits beside G4. Recommended: keep it for tools, and say so in G4.
- Q5: The skill's README still says resume asks to delete the checkpoint once the work is done; the spec follows the skill steps and the code, which mark it completed and keep it (R44, R45). Is the README wrong? Recommended: yes, correct it.

## References

Research: skipped, this spec starts an existing feature from its code and changes neither what it is nor who it is for.

- [Checkpoint skill](../../../skills/checkpoint/README.md) and its [eval cases](../../../skills/checkpoint/evals/evals.yaml).
- [Skill page](../../../../../website/src/content/docs/skills/checkpoint.md) and [command page](../../../../../website/src/content/docs/cli/skill-scripts/checkpoint.md).
- Issues [repobuddy#1091](https://github.com/repobuddy/repobuddy/issues/1091) and [repobuddy#1092](https://github.com/repobuddy/repobuddy/issues/1092); pull requests [repobuddy#1093](https://github.com/repobuddy/repobuddy/pull/1093) and [repobuddy#1094](https://github.com/repobuddy/repobuddy/pull/1094).
