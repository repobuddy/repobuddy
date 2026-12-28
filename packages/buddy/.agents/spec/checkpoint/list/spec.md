---
metadata:
  ail: "0.1"
  ail.imports.list-ref: ../../../../skills/checkpoint/references/list.md
  ail.imports.readme: ../../../../skills/checkpoint/README.md
  ail.imports.cli: ../../../../src/skills/checkpoint.ts
  ail.imports.list: ../../../../src/checkpoint/list.ts
  ail.imports.show: ../../../../src/checkpoint/show.ts
  ail.imports.checkpoint: ../spec.md
---

# list: see and read the saved work

(derived) Every checkpoint in scope is shown with its next action, and nothing changes.
<!-- ail sdd.from: e856b89a -->

The terms of the parent project spec, [checkpoint: a developer stops unfinished work and a later session continues it](../spec.md), hold here.

## Use cases

### **UC3** — See the saved work (A1, A3)

<!-- ail sdd.from: list-ref, list; sdd.serves: checkpoint#G3 -->
(derived)

- Trigger (derived) the developer asks which checkpoints there are.
  <!-- ail sdd.from: list-ref, list -->
- Entry node (derived) `listAsk`
  <!-- ail sdd.from: list-ref -->
- Entry points (derived) the checkpoint skill's `list` (primary); the `buddy checkpoint list` command.
  <!-- ail sdd.from: list-ref, list -->
- Inputs (derived) optionally a repository's path, and whether to include every repository.
  <!-- ail sdd.from: list-ref, list -->
- Success (derived) every checkpoint in scope is shown with its next action, and nothing changes.
  <!-- ail sdd.from: list-ref, list -->
- Extensions:
  - **UC3.1** (derived) There is no checkpoint and no unfinished plan file: the developer is told so.
    <!-- ail sdd.from: list-ref -->
  - **UC3.2** (derived) The path given is in no repository: it is refused.
    <!-- ail sdd.from: list, cli -->
  - **UC3.3** (derived) The session is outside every repository: the checkpoints that belong to none are shown, with the repositories below the current folder that have some.
    <!-- ail sdd.from: list -->

### **UC4** — Read one checkpoint (A1, A3)

<!-- ail sdd.from: show, readme; sdd.serves: checkpoint#G1 -->
(derived)

- Trigger (derived) a session or a tool needs the whole text of a checkpoint.
  <!-- ail sdd.from: show, readme -->
- Entry node (derived) `showAsk`
  <!-- ail sdd.from: show -->
- Entry points (derived) the `buddy checkpoint show` command (primary), which the skill uses to read.
  <!-- ail sdd.from: show, readme -->
- Inputs (derived) a checkpoint's name or file, and optionally a path in the repository to look the name up in.
  <!-- ail sdd.from: show, readme -->
- Success (derived) the whole text is returned with where it was read from, and nothing changes.
  <!-- ail sdd.from: show, readme -->
- Extensions:
  - **UC4.1** (derived) No checkpoint or unfinished plan file has the name, the file given is neither a checkpoint nor a plan file, or the path to look the name up in is in no repository: it is refused.
    <!-- ail sdd.from: show -->

## Decision graph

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
  showAsk -->|E44: no, or the path to look the name up in is in no repository| showRefused[refused]
  showAsk -->|E45: yes| shown[whole text returned]
  showAsk -->|E94: an unfinished plan file and an unfinished checkpoint of one name| bothShown[both returned with their paths]
```

## Criteria

### UC3

- **R36** (derived) The list of a repository shows the checkpoints of its folder in the store, of its common git folder and checkout, and of the store's top level where they name it.
  <!-- ail sdd.from: UC3, list, E43 -->
- **R37** (derived) A checkpoint with copies in more than one place of a repository is shown once, from its most recently saved copy.
  <!-- ail sdd.from: UC3, list -->
- **R38** (derived) Each checkpoint is listed with its name, title and next action.
  <!-- ail sdd.from: UC3, list, E43 -->
- **R39** (decided) A listed checkpoint that is completed says so, in the listing of nearby repositories too.
  <!-- ail sdd.from: UC3, list, E41; sdd.decided-by: Council 2026-12-25, Council 2026-12-27 -->
- **R40** (derived) With every repository asked for, each other repository's checkpoints in the store and those of no repository are shown.
  <!-- ail sdd.from: UC3, list -->
- **R41** (derived) Listing changes no file.
  <!-- ail sdd.from: UC3, list, list-ref -->
- **R66** (derived) With no checkpoint and no unfinished plan file in scope, the developer is told so.
  <!-- ail sdd.from: UC3, list-ref, list, E42 -->
- **R67** (derived) Listing a path that is in no repository is refused.
  <!-- ail sdd.from: UC3, list, cli, E40 -->
- **R68** (derived) Outside every repository, the checkpoints saved outside every repository's folder are listed.
  <!-- ail sdd.from: UC3, list, E41 -->
- **R129** (derived) The list of a repository shows the unfinished plan files of the checkout.
  <!-- ail sdd.from: UC3, list, E43 -->
- **R130** (derived) A row shown for a checkpoint found in several places names its other copies, except for a nearby repository.
  <!-- ail sdd.from: UC3, list -->
- **R131** (derived) Checkpoints are listed newest first.
  <!-- ail sdd.from: UC3, list, E43 -->
- **R132** (derived) A listed checkpoint, other than one of a nearby repository, shows, where known, its branch and where that is checked out.
  <!-- ail sdd.from: UC3, list -->
- **R133** (derived) A listed checkpoint, other than one of a nearby repository, says which unfinished topic it waits on.
  <!-- ail sdd.from: UC3, list -->
- **R134** (derived) A listed checkpoint, other than one of a nearby repository, that is resumed says whether its session is running, has ended, or cannot be told.
  <!-- ail sdd.from: UC3, list -->
- **R135** (derived) A checkpoint shown from another repository says whose it is.
  <!-- ail sdd.from: UC3, list -->
- **R136** (derived) Outside every repository, the list names the repositories up to three folders below the current one that have checkpoints in the store or their common git folder, unless every repository is asked for; it skips hidden folders, `node_modules`, the insides of a repository, a repository with only committed copies, and everything past the first 5,000 folders, and does not say that it did.
  <!-- ail sdd.from: UC3, list, E41 -->
- **R201** (derived) An unfinished plan file and a checkpoint of one name are listed as two rows.
  <!-- ail sdd.from: UC3, list -->
- **R202** (derived) A listed checkpoint whose file is damaged or names no next action is shown with what can be read.
  <!-- ail sdd.from: UC3, list -->
- **R203** (derived) For a checkpoint of a nearby repository the list gives its name, title, branch, when it was saved, its next action and whether it is completed; its other copies, where its branch is checked out, what it waits on and who resumed it are left to a listing of that repository.
  <!-- ail sdd.from: UC3, list, E41 -->

### UC4

- **R42** (decided) A name that no unfinished plan file shares with an unfinished checkpoint is read as the copy a resume of that name would open.
  <!-- ail sdd.from: UC4, show, E45; sdd.decided-by: Council 2026-12-25 -->
- **R43** (derived) Reading a file by path returns it when it has front matter, a section for the next action and one for what is not in git, or is named as a plan file, and is refused otherwise.
  <!-- ail sdd.from: UC4, show -->
- **R69** (derived) Reading a name that no checkpoint or unfinished plan file has is refused.
  <!-- ail sdd.from: UC4, show, E44 -->
- **R178** (decided) Reading a name that both an unfinished plan file and an unfinished checkpoint have returns both, each with its path.
  <!-- ail sdd.from: UC4, show, E94; sdd.decided-by: Council 2026-12-25 -->
- **R204** (derived) A read returns the whole text with the path it was read from, and changes no file.
  <!-- ail sdd.from: UC4, show, E45 -->
- **R205** (derived) A name is read in the repository of the path given with it, and without one in the repository the session is in, or, outside every repository, among the checkpoints saved outside every repository's folder.
  <!-- ail sdd.from: UC4, show, E45 -->
- **R206** (derived) Reading a name in a path that is in no repository is refused.
  <!-- ail sdd.from: UC4, show, E44 -->

## Open questions

None yet.
