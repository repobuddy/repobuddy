# checkpoint

> Saves a session's work into topic checkpoints, resumes one, or checks it can close, in any repo. Each topic resumes in a fresh session.

`checkpoint` hands work between agent sessions. `save` writes a checkpoint per live topic that a cold session can
continue from. `resume` picks one up and continues from its next step. `wrap-up` says whether a session can be closed. It was named `session` before 4.0, and replaced
the earlier `pause-session` and `resume-session` skills. The old names were removed with no aliases.

## When to use

- "pause here, I'll pick this up tomorrow" or "wrap up for now"
- The context window is filling and you want a clean restart. Pause before the harness compacts on its own.
- "pick up where we left off" or "resume the flaky-login-test work"
- "can we close this session?", "are we done?", or "is anything left?"
- A session in one repo drifted into work on another.

## Invoke

```
/checkpoint save [<what the next session should focus on>] [--commit]
/checkpoint resume [<checkpoint slug> | <path> | <repo path>]
/checkpoint list [<repo path>] [--all]
/checkpoint prune [<repo path>] [--dry-run]
/checkpoint wrap-up
/checkpoint help
```

Type the skill's name the way your harness invokes it. The lines above use `/checkpoint`, which is right for a Skills
CLI install in Copilot CLI and the Cursor editor:

| Harness | From the repobuddy plugin | Installed by the Skills CLI |
| --- | --- | --- |
| Claude Code | `/repobuddy:checkpoint` | ask in words: `/checkpoint` is an alias of the built-in `/rewind` |
| Codex CLI | `$repobuddy:checkpoint` | `$checkpoint` |
| Copilot CLI | ask in words (namespacing not documented) | `/checkpoint` |
| Cursor | ask in words (namespacing not documented) | `/checkpoint` in the editor's Agent chat; ask in words in the `cursor-agent` CLI |
| Gemini CLI | — | ask in words |
| Grok Build | `/repobuddy:checkpoint` | `/checkpoint` |

"Ask in words" means a request such as "use the checkpoint skill to resume flaky-login-test". The resume lines the
skill hands back use the same form.

Natural phrasing routes too: "let's stop here" saves a checkpoint, "pick up the auth refactor" resumes, "what checkpoints do I have" lists them, "clean up finished checkpoints" prunes them, "can we close this session?" wraps up.

A bare `/checkpoint` runs `resume` in a new or just-cleared session, and offers the checkpoints elsewhere when there is
none here. In a session with work it saves what is not saved yet. With everything saved, it lists the unfinished
checkpoints, the session's own first, and asks you to `/clear` the session before you resume one with the line shown; it
opens none in the current session. With nothing unfinished it runs `wrap-up`.

### Keep a checkpoint current

The skill cannot wake itself, but Claude Code can run `save` on a schedule. In a session on one
checkpoint, `/loop 20m /repobuddy:checkpoint save` updates it every 20 minutes while the session is idle. A `Stop` hook can
ask for an update after every turn, but it costs a model turn per reply. The hook recipe is in the
[skill README](https://github.com/repobuddy/repobuddy/blob/main/packages/buddy/skills/checkpoint/README.md#keep-a-checkpoint-current-automatically).
With several live topics, `save` asks whether to split them, which can stall an unattended run.

### wrap-up

- Lists what the session started or promised. It reads Claude Code's transcript on disk, so a summarized conversation
  drops nothing. On another harness it uses git and the git host, and says the answer is partial.
- Reads each item's live state: a release is done when the registry has the version.
- Removes only what the session made and whose work has landed. The worktree the session is in stays, with the command that removes it later.
- Saves a decision or finding that only the conversation holds, asking first where others would see it.
- Answers yes or no, then what is left and who has to act. A merged remote branch does not make the answer no. It never closes the session.

"Wrap up" runs it; "wrap up for now" still saves a checkpoint.

### save

- Sorts the session's requests into topics and skips finished work. A finished topic's old checkpoint goes through
  [the leftovers pass](#finished-checkpoints-and-prune), and is not deleted.
- Gives a topic that carries on from a finished checkpoint a new slug, and merges that one's settled decisions and dead
  ends into it.
- Matches each topic to its existing checkpoint (the one this session resumed, or one with the same goal) and merges
  into it, keeping its settled decisions and dead ends.
- Saves a topic that matches an unfinished plan file (`.cursor/plans/` or `.agents/plans/`) into that plan instead
  of a checkpoint: it updates the todos' status and the `## NEXT` section, and changes nothing else in the plan.
- With several live topics, asks whether to write one checkpoint per topic or one for all, and recommends one. With a
  focus argument it checkpoints only what the next session should work on: a topic, a new direction for one, or new work. With no one to ask, it splits topics that can be resumed separately
  and keeps a chain as one.
- Writes `~/.agents/repobuddy/checkpoints/<repo key>/<slug>.md` for the topic's home repo, with the next action
  first, then the goal and what is done so far. Every clone and worktree of the repo sees it, and it survives
  deleting or re-cloning the repo. [Where checkpoints live](https://repobuddy.github.io/repobuddy/pr-preview/pr-1128/cli/skill-scripts/checkpoint/#where-checkpoints-live)
  says how the key is made. A topic about another repo is written under that repo's key with a `repo:` field. If
  that repo is not on disk it asks where it is, or writes to `~/.agents/repobuddy/checkpoints/` itself.
- Moves a checkpoint an earlier version wrote to the common git dir, or to `.agents/repobuddy/checkpoints/` in the
  checkout, into the store. Changes neither the working tree, except a plan file it saves into, nor `.gitignore`.
  Redacts secrets and personal data. Lists uncommitted work but does not touch it.
- `--commit` copies the current repo's checkpoints to `.agents/repobuddy/checkpoints/` in the checkout and commits the
  copies with `git add -f` and a message in the repo's commit convention, after dropping absolute paths, usernames,
  and hostnames. A checkpoint in another repo
  stays uncommitted.

### list

- Shows the checkpoints and stops. It never opens or continues one. It runs
  [`buddy checkpoint list`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1128/cli/skill-scripts/checkpoint/), which `resume` also runs to find a checkpoint.
- Covers this repo's checkpoints: those in the home store, older ones an earlier version wrote, and a committed copy
  in this checkout. `--all` adds every other repo's. Outside a repo it shows those of no repo and names the nearby
  repos that have some. Given a repo path, it shows that repo's checkpoints, with no hand-off and no `cd`.
- Each row has the title, the branch and the worktree it is checked out in, the `updated` date, next step, `waits on <slug>` and, for a resumed checkpoint, whether
  its session is still alive. With none, it says so and stops.
- Also lists this checkout's unfinished plan files, `.cursor/plans/*.plan.md` and `.agents/plans/*.plan.md`, with
  their first unfinished todo and next step. A plan whose todos are all done is left out.

### resume

- Opens the checkpoint you name, or with no name the only unfinished one. With several it asks which, and opens none
  with no one to ask. It never opens a completed one unasked; with only completed ones left, it asks whether to delete
  them.
- When a plan file and a checkpoint share the name, it asks which to open, or whether to consolidate the checkpoint
  into the plan.
- For another repo's checkpoint, gives the command that resumes it in a fresh session there, then the in-session move
  where the harness has one, or asks where the repo is when it cannot find it.
- Opens with a short summary before any action: what the work is and its goal, what is done, what is left, and the
  next step, with any open question waiting on you. Branch state, commit ids and the marker come after it, briefly.
  A checkpoint without `## Done so far`, written by an earlier version, still resumes.
- Resumes by branch: on the checkpoint's branch it continues in place. When another worktree of the repo has the
  branch, it moves there (Claude Code, through `EnterWorktree`, whose own prompt covers a worktree outside
  `.claude/worktrees/`; inside it the skill asks first. Copilot CLI with `sessionDirectoryTool` on, after asking) or
  gives one command that starts a session there. When no worktree has it, it says the branch has to be checked out and
  leaves how to you. It never switches branches.
- Opens an unfinished plan file like a checkpoint, in place: its summary comes from the plan's name, overview, todos
  and `## NEXT`, and it writes no second copy of it.
- Flags new commits and state that was not in git. If the new commits already
  met the goal, it runs [the leftovers pass](#finished-checkpoints-and-prune). Resuming a completed checkpoint asks
  first, and reopens it.
- Reloads the working method and settled decisions, avoids retrying listed dead ends, and runs the next step.
- Writes a `resumed:` marker (time, harness, session id, process id, start time) into the checkpoint. The list warns
  about a marked checkpoint and checks whether its process is alive; it asks before opening one that is alive or
  can't be checked, and never hides it. `save` removes the marker, and warns if another session resumed the file
  meanwhile.
- Keeps the checkpoint until the work is done, then runs [the leftovers pass](#finished-checkpoints-and-prune) and asks
  whether to delete it.
- Given another repo's path, it lists that repo's checkpoints and gives the line to start a session there. It never runs `cd`.
- When you say you moved into that repo, it checks with `git rev-parse --show-toplevel`. If the session is still
  outside it, it says that a shell `cd` (such as `! cd` in Claude Code) does not move the session, and gives the lines
  again.

`save`, `resume` and `prune` read a stored checkpoint with `checkpoint show`, not with the harness's file-read tool,
which may not reach your home folder.

### Finished checkpoints and `prune`

A checkpoint is finished when the goal's done criteria and every to-do are done. `save` and `resume` then
run one pass for leftovers: an unanswered question, uncommitted or unpushed work, an open pull request, a
follow-up nobody filed, a decision recorded nowhere else. With leftovers it asks you and keeps the
checkpoint. With none it says so and marks the checkpoint in its front matter, without deleting it:

```yaml
status: completed
completed: 2026-12-24T10:00:00Z
```

`prune` deletes the marked ones, after one confirmation. `prune --dry-run` only lists them, along with the
checkpoints never marked whose branch is merged; each of those goes through the leftovers pass before it can
be deleted. Only `status: completed` lets `prune` delete: not age, and not a merged branch.

A merged branch is found with git (a merge commit, or content already in the default branch) and, on a
GitHub remote, with `gh`, since git alone misses a squash merge once the default branch changes the same
lines. A branch merged by fast-forward or rebase and then deleted may go unnoticed; its checkpoint is kept.

There is no `update` subcommand. `save` is the update: a topic that matches an existing checkpoint is merged into it,
and "update the checkpoint" routes to `save`.

## Extend save and resume

Another plugin adds to `save` and `resume` instead of writing a skill that also claims "save" and "resume", which
competes with this one on triggering. It extends the reference `checkpoint.extensions` (`extends: checkpoint.extensions`
in its own reference) and repeats the heading of each extension point it fills. Its own command then redirects: `/sdd save`
runs `/repobuddy:checkpoint save`.

An extension adds to a subcommand and never replaces it. When one fails, the save or resume goes on without it and
says so. A point takes effect only for a topic the extension owns, and
an empty point does nothing. The default is [`checkpoint.extensions.default.md`](https://github.com/repobuddy/repobuddy/blob/main/packages/buddy/skills/checkpoint/references/checkpoint.extensions.default.md).

| Point | Runs | Receives | Returns |
| --- | --- | --- | --- |
| `gather` | `save`, before writing | the topic, slug, home repo root, branch | extra facts, each with the section it goes under |
| `sections` | `save`, while writing | what `gather` returned | extra `##` sections, between `## Working method` and `## Touched` |
| `check` | `resume`, after the repo checks | the opened checkpoint | problems, each `blocks` or `note` |
| `reload` | `resume`, with the working method | the opened checkpoint | files, skills and state to load besides the working method |
| `elsewhere` | `resume`, when another worktree has the branch | slug, branch, that worktree's path | offers listed beside the move, never taken |
| `offer` | end of `save` and `resume` | the command and the slugs | one-line offers, shown and never taken |

## Requirements

`git`, and Node.js for every subcommand: they run `buddy checkpoint` (`bare`, `list`, `show`, `resume`, `consolidate`, `handoff`, `write`, `complete`, `prune`, `delete`, `commit`) through the skill's `scripts/repobuddy.mjs`,
which uses the installed `repobuddy` package, or `npx -y repobuddy@<version>` (network on first run) outside it. Moving a live session to another repo uses `/cd` in Claude Code (v2.1.246+) and
Codex (0.150.0+); Copilot CLI has `/cd` without a documented instruction reload; Gemini CLI, Cursor (`cursor-agent`)
and Grok Build need a fresh session started in the repo. Exact lines are in the skill's `references/harness/`.

## Example

```
/repobuddy:checkpoint save the flaky login test --commit
```

That is the Claude Code plugin form; use your harness's form from the table above.

More detail: [skill README](https://github.com/repobuddy/repobuddy/tree/main/packages/buddy/skills/checkpoint).
