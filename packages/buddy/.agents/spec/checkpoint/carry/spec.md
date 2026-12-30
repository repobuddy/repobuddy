---
metadata:
  ail: "0.1"
  ail.imports.save: ../../../../skills/checkpoint/references/save.md
  ail.imports.commit: ../../../../src/checkpoint/commit.ts
  ail.imports.checkpoint: ../spec.md
---

# carry: carry a checkpoint with the branch

(derived) One commit holds copies of them and nothing else.
<!-- ail sdd.from: e856b89a -->

The terms of the parent project spec, [checkpoint: a developer stops unfinished work and a later session continues it](../spec.md), hold here.

## Use cases

### **UC7** — Carry a checkpoint with the branch (A2, A1, A3)

<!-- ail sdd.from: save, commit; sdd.serves: checkpoint#G6 -->
(derived)

- Trigger (derived) the developer asks for a save to be committed.
  <!-- ail sdd.from: save, commit -->
- Entry node (derived) `commitAsk`
  <!-- ail sdd.from: commit -->
- Entry points (derived) the checkpoint skill's `save --commit` (primary); the `buddy checkpoint commit` command.
  <!-- ail sdd.from: save, commit -->
- Inputs (derived) the checkpoints written to this repo.
  <!-- ail sdd.from: save, commit -->
- Success (derived) one commit holds copies of them and nothing else.
  <!-- ail sdd.from: save, commit -->
- Extensions:
  - **UC7.1** (derived) A copy would leak a path or a name of this machine: nothing is committed, and each line at fault is named.
    <!-- ail sdd.from: commit -->
  - **UC7.2** (derived) A checkpoint was written to another repository or outside any: it stays uncommitted, and the developer is told.
    <!-- ail sdd.from: save -->
  - **UC7.3** (derived) A tool removes committed copies: they are removed by a commit of their own, or with the copies being added.
    <!-- ail sdd.from: commit -->

## Decision graph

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

### UC7

- **R53** (derived) A commit of checkpoints holds only the copies it adds and removes in the checkout, and no other staged or unstaged change.
  <!-- ail sdd.from: UC7, commit, E61, E63 -->
- **R54** (derived) No committed copy holds a home folder spelled out in full, a Windows drive path with backslashes or forward slashes, or the user name or the machine name as a word, unless the developer said a matching word is harmless.
  <!-- ail sdd.from: UC7, commit -->
- **R55** (derived) The message of a commit the skill makes follows the repository's convention when it has one.
  <!-- ail sdd.from: UC7, save, commit -->
- **R74** (derived) When a copy would leak, nothing is committed.
  <!-- ail sdd.from: UC7, commit, E62 -->
- **R75** (derived) When asked to commit, the skill leaves a checkpoint written to another repository, or outside any, uncommitted, and commits the others when none would leak.
  <!-- ail sdd.from: UC7, save, E60 -->
- **R76** (derived) A tool can remove committed copies in the same commit as copies being added.
  <!-- ail sdd.from: UC7, commit, E64, E78 -->
- **R149** (derived) When a copy would leak, each line at fault is named.
  <!-- ail sdd.from: UC7, commit, E62 -->
- **R150** (derived) The developer is told of a checkpoint that stays uncommitted.
  <!-- ail sdd.from: UC7, save, E60 -->
- **R151** (derived) A tool can commit the removal of committed copies alone.
  <!-- ail sdd.from: UC7, commit, E64, E78 -->
- **R160** (derived) A commit of removals alone is refused when none of the named checkpoints is committed.
  <!-- ail sdd.from: UC7, commit, E79 -->
- **R205** (derived) A commit that names a checkpoint this repository does not have, alone or with others, is refused, and nothing is committed.
  <!-- ail sdd.from: UC7, commit, E123 -->
- **R206** (derived) When git refuses the commit, one that would change nothing included, git's reason is shown, nothing is committed, and the copies stay staged.
  <!-- ail sdd.from: UC7, commit -->

## Open questions

None yet.
