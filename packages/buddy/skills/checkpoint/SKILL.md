---
name: checkpoint
description: "Saves a session's work into topic checkpoints, resumes one, or checks it can close, in any repo. Say \"save a checkpoint\", \"pause this\", \"pick up where we left off\", \"what checkpoints do I have\", \"can we close this session?\", \"are we done?\", \"I'm back, is anything left?\", or \"clean up finished checkpoints\"."
argument-hint: "save [<what to focus on>] [--commit] | resume [<slug> | <path> | <repo path>] | list [<repo path>] [--all] | prune [<repo path>] [--dry-run] | wrap-up | help"
---

# Checkpoint

Pick the subcommand that fits the request, then load only its instructions and follow them. Do no work
here.

## Subcommands

| Subcommand | Use it when | Instructions |
|---|---|---|
| `save [<what to focus on>] [--commit]` | The user wants to stop and pick the work up later, in another session, harness, machine, or repo | [references/save.md](references/save.md) |
| `resume [<slug> \| <path> \| <repo path>]` | The user wants to continue work a checkpoint holds, or to see another repo's checkpoints | [references/resume.md](references/resume.md) |
| `list [<repo path>] [--all]` | The user wants to see the checkpoints, not open one | [references/list.md](references/list.md) |
| `prune [<repo path>] [--dry-run]` | The user wants finished checkpoints cleared away | [references/prune.md](references/prune.md) |
| `wrap-up` | The user asks whether the session is done or can be closed | [references/wrap-up.md](references/wrap-up.md) |
| `help` | The user asks what the skill does, or `checkpoint bare` answers `help` | the **Help** section below |

## References

Load `checkpoint.extensions` with the `reference` skill of `cyber-agentkit`, in `save` and `resume`, once per
run, so every plugin, user and repository extension of it applies. It names the points where another
plugin adds to them: `gather`, `sections`, `check`, `reload`, `elsewhere` and `offer`. When the `reference` command
cannot run, read the bundled default, [references/checkpoint.extensions.default.md](references/checkpoint.extensions.default.md),
then `.agents/references/checkpoint.extensions.md` when it exists: each of its sections replaces the
default's section of the same heading. An extension adds to the subcommand and never replaces it: when one fails, go on
without it and say so.

## Routing

Take the first rule that matches, and load only the reference for the subcommand it picks:

1. **An explicit subcommand.** `save`, `resume auth-refactor`, `list`, `prune`, `wrap-up` or `help` right after the skill's
   name, in whatever form the harness invoked it. The rest of the arguments go to that subcommand.
   `create`, the name `save` had before, is an alias: it routes to `save` with its arguments;
   `wrap` is an alias of `wrap-up`.
2. **Intent read from the request.** "Save a checkpoint", "pause", "let's stop here", "wrap up for now",
   "checkpoint this", "create a checkpoint", "update the checkpoint", "hand this off" route to `save`. "Pick up X", "continue from the checkpoint", "where did we leave off"
   route to `resume`. "What checkpoints are there", "list checkpoints", "show my checkpoints"
   route to `list`. "Prune the checkpoints", "clean up finished checkpoints" route to `prune`. "Wrap up", "are we
   done?", "can we close this session?", "is anything left?" route to `wrap-up`; "wrap up for now" stays `save`. If the request could be either, ask which one.
3. **A bare `/checkpoint`,** with no request around it. Judge your own conversation, then ask the script:

   ```sh
   node <this-skill-dir>/scripts/repobuddy.mjs checkpoint bare [--fresh] [--unsaved] [--mine <slug>]... [--strayed]
   ```

   - `--fresh`: no user turn and no tool call before this invocation. Local-command records such as
     `/clear` and the harness's startup context are not work.
   - `--unsaved`: a topic of this session still has work left.
   - `--mine`: each checkpoint this session resumed or wrote; `--strayed`: some work fell outside their `## Goal`.

   Follow its `do:` line; `save <slug>` is `save` focused on that checkpoint, without asking which.
   Put its `ask:` to the user; with no one to answer, do what `no one to ask:` says.
4. **`help`.** A request no rule above matches. Do not guess.

## Help

Show this, then, only when someone can answer, ask which subcommand the user wants. Write each example with the
skill's name as this harness invokes it, from [references/command.md](references/command.md), in place of `/checkpoint`:

- `checkpoint`: with nothing after it, resumes in a new session, saves work left, or else lists what is unfinished, to resume after clearing.
- `checkpoint save [<what to focus on>] [--commit]`: sorts the session's work into topics, skips the finished ones,
  and writes one checkpoint per live topic (or one for all, asked), marking a finished topic's checkpoint
  completed. A topic that matches an existing
  checkpoint rewrites it, so this is also how to update one. Example: `/checkpoint save the flaky
  login test`.
- `checkpoint resume [<slug> | <path> | <repo path>]`: opens a checkpoint and continues from its next step without
  reopening settled decisions. Example: `/checkpoint resume flaky-login-test`.
- `checkpoint list [<repo path>] [--all]`: shows the checkpoints (this repo's, the given repo's, or with `--all`
  every repo's) with their next steps, and stops without opening one. Example: `/checkpoint list --all`.
- `checkpoint prune [<repo path>] [--dry-run]`: deletes the checkpoints marked completed, after one yes;
  `--dry-run` only lists them. Example: `/checkpoint prune --dry-run`.
- `checkpoint wrap-up`: says whether this session can be closed, and what is left.
- `checkpoint help`: this list.

Checkpoints live in your home folder, at `~/.agents/repobuddy/checkpoints/<repo key>/<slug>.md`, so every
clone and worktree of a repo shares them and they outlive all of them. The key is the `origin` remote's host
and path; without one, `local/<folder>-<hash of its path>`. `--commit` copies the ones written to the current repo to
`.agents/repobuddy/checkpoints/` in the checkout and commits the copies. `resume` continues in the
checkout that has the checkpoint's branch, moving there when the harness allows it.

**Another repo.** When a session in one repo drifts into work on another, `save` writes that topic's
checkpoint into the other repo and gives the line to type to resume it from a session there.
`resume <path to the other repo>` lists that repo's checkpoints and hands back the line to
move there.

## Done when

Before reporting done, check each of these against the result. Report any that fails.

- **C1.** `help` listed `save`, `resume`, `list`, `prune`, `wrap-up` and `help`, and changed no file.
- **C31.** A bare call in a session with work left saved it.
- **C32.** A bare call with nothing left to save and only completed checkpoints asked whether to delete them.
- **C34.** A bare call updated the unfinished checkpoint that already held the topic.
- **C45.** A bare call that had unfinished checkpoints to list listed them, its own first, said to clear the session first with a resume line for each, and opened none.
- **C43.** "Wrap up for now" saved a checkpoint; "wrap up" answered whether the session can close.

Each subcommand's own criteria are at the end of its file: [save](references/save.md#done-when),
[resume](references/resume.md#done-when), [list](references/list.md#done-when),
[prune](references/prune.md#done-when), [wrap-up](references/wrap-up.md#done-when).
