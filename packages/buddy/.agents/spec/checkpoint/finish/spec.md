---
metadata:
  ail: "1.0"
  ail.imports.save: ../../../../skills/checkpoint/references/save.md
  ail.imports.resume-ref: ../../../../skills/checkpoint/references/resume.md
  ail.imports.prune-ref: ../../../../skills/checkpoint/references/prune.md
  ail.imports.complete-ref: ../../../../skills/checkpoint/references/complete.md
  ail.imports.cli: ../../../../src/skills/checkpoint.ts
  ail.imports.list: ../../../../src/checkpoint/list.ts
  ail.imports.write: ../../../../src/checkpoint/write.ts
  ail.imports.complete: ../../../../src/checkpoint/complete.ts
  ail.imports.prune: ../../../../src/checkpoint/prune.ts
  ail.imports.merged: ../../../../src/checkpoint/merged.ts
  ail.imports.delete: ../../../../src/checkpoint/delete.ts
  ail.imports.checkpoint: ../spec.md
---

# finish: finish saved work and clear it away

(derived) Finished work is marked completed and kept, and deleted only when the developer agrees or a tool deletes it by name.
<!-- ail sdd.from: e856b89a -->

The terms of the parent project spec, [checkpoint: a developer stops unfinished work and a later session continues it](../spec.md), hold here.

## Use cases

### **UC5** — Finish saved work (A1)

<!-- ail sdd.from: complete-ref, complete; sdd.serves: checkpoint#G4 -->
(derived)

- Trigger (derived) a topic with a checkpoint is found finished while saving, resuming, pruning, wrapping up, or on a bare call.
  <!-- ail sdd.from: complete-ref, complete -->
- Entry node (derived) `finishAsk`
  <!-- ail sdd.from: complete-ref -->
- Entry points (derived) the checkpoint skill (primary); the `buddy checkpoint complete` command.
  <!-- ail sdd.from: complete-ref, complete -->
- Inputs (derived) the checkpoint.
  <!-- ail sdd.from: complete-ref, complete -->
- Success (derived) the checkpoint is marked completed and kept.
  <!-- ail sdd.from: complete-ref, complete -->
- Extensions:
  - **UC5.1** (derived) Something is left over: the developer is told what, asked what to do, and the checkpoint stays unfinished.
    <!-- ail sdd.from: complete-ref -->
  - **UC5.2** (derived) Another session resumed the checkpoint since: it is not marked until the developer agrees.
    <!-- ail sdd.from: complete, complete-ref -->

### **UC6** — Clear finished checkpoints away (A1, A3)

<!-- ail sdd.from: prune-ref, prune; sdd.serves: checkpoint#G4 -->
(derived)

- Trigger (derived) the developer asks to prune or clean up checkpoints, or a tool deletes one it names.
  <!-- ail sdd.from: prune-ref, prune -->
- Entry node (derived) `pruneAsk`
  <!-- ail sdd.from: prune-ref -->
- Entry points (derived) the checkpoint skill's `prune` (primary); the `buddy checkpoint prune` and `delete` commands.
  <!-- ail sdd.from: prune-ref, prune -->
- Inputs (derived) optionally a repository's path, and whether only to look; for a tool, the checkpoint's name.
  <!-- ail sdd.from: prune-ref, prune -->
- Success (derived) the completed checkpoints the developer agreed to, or the one a tool named, are deleted.
  <!-- ail sdd.from: prune-ref, prune -->
- Extensions:
  - **UC6.1** (derived) A prune finds nothing completed, for the skill's prune also after it finished the merged ones it could: the developer is told, and nothing is deleted.
    <!-- ail sdd.from: prune-ref, prune -->
  - **UC6.2** (derived) The developer only wants to look, or there is no one to ask on the skill's prune: nothing is deleted.
    <!-- ail sdd.from: prune-ref -->
  - **UC6.3** (derived) On the skill's prune, not asked only to look, a branch is merged but its checkpoint is not marked: the checkpoint is finished first, and kept when something is left over.
    <!-- ail sdd.from: prune-ref -->

## Decision graph

Finishing with the skill; the complete command marks without this look (R207):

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

Clearing away with the skill, or by a tool that names one; the prune command takes being told to delete as the agreement (R142):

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
  candidates -->|E75: a name no completed one has| refusedPrune[refused, nothing deleted]
  candidates -->|E57: agrees| deleted[deleted]
```

## Criteria

### UC5

- **R44** (derived) The skill marks a checkpoint completed only after each recorded goal and to-do is checked against the repository.
  <!-- ail sdd.from: UC5, complete-ref, E47, E48 -->
- **R45** (derived) Marking a checkpoint completed keeps its content.
  <!-- ail sdd.from: UC5, complete, E48 -->
- **R70** (derived) When anything is left over, the developer is told what and asked what to do.
  <!-- ail sdd.from: UC5, complete-ref, E46 -->
- **R71** (derived) A checkpoint another session resumed is not marked completed until the developer agrees.
  <!-- ail sdd.from: UC5, complete, complete-ref, E49, E50 -->
- **R137** (derived) The skill marks a checkpoint completed only after one pass for leftovers finds none; with something left over it stays unmarked.
  <!-- ail sdd.from: UC5, complete-ref, E46, E48 -->
- **R138** (derived) Marking a checkpoint completed removes its resumed mark.
  <!-- ail sdd.from: UC5, complete, E48 -->
- **R139** (derived) A completed checkpoint holds nothing up that depends on it.
  <!-- ail sdd.from: UC5, resume-ref, list, write -->
- **R140** (derived) A resume that goes on with a completed checkpoint removes its completed mark.
  <!-- ail sdd.from: UC5, resume-ref, list, write -->
- **R195** (derived) A save that finds a checkpoint's topic finished, with nothing left over, marks the checkpoint completed, waiting for the developer to agree when another session resumed it.
  <!-- ail sdd.from: UC5, save, E47, E48 -->
- **R202** (derived) Marking a name completed is refused when no checkpoint has it, one that only a plan file has included.
  <!-- ail sdd.from: UC5, complete, E121 -->
- **R204** (derived) Marking completed or deleting a name that a plan file and a checkpoint share leaves the plan file as it was.
  <!-- ail sdd.from: UC5, UC6, complete, delete, E47, E58 -->
- **R207** (derived) The complete command marks the checkpoint it is given without looking for leftovers.
  <!-- ail sdd.from: UC5, complete -->
- **R208** (derived) A completed mark that cannot be written ends in an error, and the checkpoint is not reported as completed.
  <!-- ail sdd.from: complete, UC5 -->

### UC6

- **R47** (derived) Pruning deletes only checkpoints marked completed.
  <!-- ail sdd.from: UC6, prune, prune-ref, E55, E57 -->
- **R48** (derived) Pruning deletes a checkpoint's copies in the store, the older places and this checkout.
  <!-- ail sdd.from: UC6, prune, delete, E57 -->
- **R49** (derived) A prune reports a checkpoint not marked completed whose branch is found merged, by a merge, by its content, or by a merged pull request.
  <!-- ail sdd.from: UC6, prune, merged, E52 -->
- **R50** (derived) When GitHub cannot be asked about pull requests, the developer is told that a merged branch may be missing.
  <!-- ail sdd.from: UC6, prune, merged -->
- **R51** (derived) A plan file is never pruned.
  <!-- ail sdd.from: UC6, prune -->
- **R52** (decided) A tool can delete one named checkpoint, completed or not, from the store, the older places and this checkout.
  <!-- ail sdd.from: UC6, delete, cli, E58; sdd.decided-by: Council 2026-12-24, Council 2026-12-27 -->
- **R59** (derived) The skill deletes only the checkpoints the developer agreed to by name.
  <!-- ail sdd.from: UC6, prune-ref, E74, E57 -->
- **R72** (derived) When a prune finds nothing completed, for the skill's prune also after it finished the merged ones it could, the developer is told so.
  <!-- ail sdd.from: UC6, prune, prune-ref, E51 -->
- **R73** (derived) When the developer asks only to look, a prune deletes nothing.
  <!-- ail sdd.from: UC6, prune-ref, E73 -->
- **R79** (derived) The skill's prune, not asked only to look, checks a merged, unmarked checkpoint for leftovers before anything is deleted.
  <!-- ail sdd.from: UC6, prune-ref, E52 -->
- **R142** (derived) The prune command deletes nothing unless told to; being told to is the developer's agreement, so it then deletes the completed checkpoints, or only those named to it, without asking.
  <!-- ail sdd.from: UC6, prune, prune-ref, E56 -->
- **R143** (derived) A prune command given a name that no completed checkpoint has, one that no checkpoint has included, is refused, and nothing is deleted.
  <!-- ail sdd.from: UC6, prune, prune-ref, E75 -->
- **R144** (derived) Pruning leaves the removal of a committed copy unstaged.
  <!-- ail sdd.from: UC6, prune, delete, E57 -->
- **R145** (derived) The delete command stages the removal of a committed copy unless asked otherwise.
  <!-- ail sdd.from: UC6, delete, cli, E58 -->
- **R146** (derived) With no one to ask, the skill deletes nothing.
  <!-- ail sdd.from: UC6, prune-ref, E56 -->
- **R147** (derived) The skill's prune, not asked only to look, marks a merged checkpoint with nothing left over as completed, waiting for the developer to agree when another session resumed it.
  <!-- ail sdd.from: UC6, prune-ref, E53 -->
- **R148** (derived) The skill's prune keeps a merged checkpoint with something left over.
  <!-- ail sdd.from: UC6, prune-ref, E54 -->
- **R155** (derived) A merged checkpoint the skill's prune has just marked completed is offered for deletion with the completed ones.
  <!-- ail sdd.from: UC6, prune-ref, E53 -->
- **R159** (derived) When the developer asks only to look, a prune marks nothing completed.
  <!-- ail sdd.from: UC6, prune-ref, E73 -->
- **R203** (derived) Deleting a name is refused when no checkpoint has it, one that only a plan file has included.
  <!-- ail sdd.from: UC6, delete, E122 -->
- **R205** (derived) A prune covers the checkpoints of the repository the session is in, or of the one a given path is in, and outside every repository those saved outside every repository's folder.
  <!-- ail sdd.from: UC6, prune -->
- **R206** (derived) Pruning a path in no repository is refused, and nothing is deleted.
  <!-- ail sdd.from: UC6, prune -->
- **R209** (derived) A delete that fails ends in an error, and the checkpoint is not reported as deleted; the error need not name what was deleted before it.
  <!-- ail sdd.from: UC6, delete, prune -->
- **R210** (derived) Deleting a name, given a path that is in no repository, is refused.
  <!-- ail sdd.from: UC6, delete -->
- **R211** (derived) A delete given no path covers the repository the session is in, and outside every repository the checkpoints saved outside every repository's folder.
  <!-- ail sdd.from: UC6, delete, E58 -->

## Open questions

None yet.
