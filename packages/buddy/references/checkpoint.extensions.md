---
description: Where another plugin extends checkpoint save and resume. Extend it in a reference of your own; each section is one extension point.
tags: [checkpoint, extensions]
extends: [default]
---
Each `##` section is an extension point. The default of every point is empty: with no extension,
`save` and `resume` do what their instructions say and nothing more. An extending reference replaces a
section by repeating its heading, and each point says what it receives and returns. A point takes
effect only for the topic the extension owns (for example, the topic is that plugin's feature); for any
other topic it is skipped.

## gather

Runs in `save`, after the topics are sorted (step 1) and before the checkpoints are written (step 6).

- **Receives:** the topic, its slug, its home repo's root, and its branch.
- **Returns:** extra facts to record, each with the section it belongs under (`## Settled decisions`,
  `## Open questions`, `## Touched`, `## Not in git`, or a new section named under `sections`). Read them
  from the plugin's own state, not from the conversation.

## sections

Runs in `save`, while writing each checkpoint (step 6).

- **Receives:** what `gather` returned for the topic.
- **Returns:** extra `##` sections, in order, written after `## Working method` and before `## Touched`.
  A section may not reuse a heading of the checkpoint format, and an empty one is left out. The redaction
  floor applies to them as to the rest.

## check

Runs in `resume`, after the checks against the repo (step 2) and before the working method is reloaded
(step 3).

- **Receives:** the opened checkpoint, with the extra sections `sections` wrote.
- **Returns:** a list of problems, each marked `blocks` (stop and ask before step 5) or `note` (report it
  in a line after the summary). An empty list passes.

## reload

Runs in `resume`, with step 3.

- **Receives:** the opened checkpoint.
- **Returns:** the context to load besides the working method and settled decisions: files to read, skills
  to use, state to restore. Nothing is reloaded that the checkpoint does not name.

## elsewhere

Runs in `resume` when the checkpoint's branch is checked out in another worktree of the repository.

- **Receives:** the slug, the branch, and that worktree's path.
- **Returns:** zero or more offers, listed beside the move and never taken on the user's behalf.

## offer

Runs at the end of `save` (after step 9, before the report) and at the end of `resume` (step 7).

- **Receives:** which command ran, `save` or `resume`, and the slugs it wrote or opened.
- **Returns:** zero or more offers, each one line naming an action the user can accept: a commit, a
  tracker update. An offer is shown in the report and never taken: the user decides. With no one to ask,
  it is listed as not taken.
