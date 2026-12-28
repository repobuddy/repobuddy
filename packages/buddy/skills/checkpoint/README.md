# checkpoint

Hand work between agent sessions. `save` writes a checkpoint per topic that a fresh session can pick
up without going back over settled ground; `resume` picks one up and continues from its next step;
`prune` deletes the finished ones, and `wrap-up` says whether a session can be closed. A
topic that drifted into another repo is checkpointed in that repo, ready for a session started there.

## Research

Skipped: written before the research step. The harness built-ins it differs from are compared under
[Why not `/resume` or `/handoff`?](#why-not-resume-or-handoff).

## When to use

- "pause here, I'll pick this up tomorrow"
- "wrap up for now", "hand this off to another session"
- when the context window is filling up and you want a clean restart. Pause before the harness
  compacts on its own (Claude Code's auto-compact, for one): the skill can't trigger itself, and a
  compacted session has already lost detail the checkpoint would have kept
- "pick up where we left off", "resume the flaky-login-test work"
- a session in one repo wandered into work on another, and you want that work resumed over there

## Usage

```
/checkpoint save [<what the next session should focus on>] [--commit]
/checkpoint resume [<checkpoint slug> | <path> | <repo path>]
/checkpoint list [<repo path>] [--all]
/checkpoint prune [<repo path>] [--dry-run]
/checkpoint wrap-up
/checkpoint help
```

Type the skill's name the way your harness invokes it. The lines above use `/checkpoint`, which is right
for a Skills CLI install in Copilot CLI and the Cursor editor:

| Harness | From the repobuddy plugin | Installed by the Skills CLI |
| --- | --- | --- |
| Claude Code | `/repobuddy:checkpoint` (pnpm install: `pnpm-repobuddy-checkpoint`) | ask in words ("use the checkpoint skill to resume …"): `/checkpoint` is an alias of the built-in `/rewind` |
| Codex CLI | `$repobuddy:checkpoint` | `$checkpoint` |
| Copilot CLI | ask in words (namespacing not documented) | `/checkpoint` |
| Cursor | ask in words (namespacing not documented) | `/checkpoint` in the editor's Agent chat; ask in words in the `cursor-agent` CLI |
| Gemini CLI | — | ask in words |
| Grok Build | `/repobuddy:checkpoint` (pnpm install: `pnpm-repobuddy-checkpoint`) | `/checkpoint` |

The skill hands back lines in the same form. Sources are in [`references/command.md`](references/command.md).

Natural phrasing routes too: "let's stop here" saves a checkpoint, "pick up the auth refactor" resumes, "what checkpoints do I have" lists them, "clean up finished checkpoints" prunes them, "can we close this session?" wraps up.

A bare `/checkpoint` does the one thing that fits the session. In a new or just-cleared session it runs `resume`; with
nothing to resume here, it offers to list the checkpoints elsewhere. In a session with work, it takes the first that applies:

- work not saved yet, or changed since it was saved, is saved;
- unfinished checkpoints are listed, the session's own first, after any whose goal is met are marked completed. It asks
  you to `/clear` the session and then resume one with the line shown, and opens none in the current session;
- with nothing unfinished, it runs `wrap-up`, which says whether the session can be closed.

The name differs from the `/resume` built into Claude Code, Codex,
Copilot CLI and Gemini CLI. In Claude Code the bare `/checkpoint` is still taken by `/rewind`, hence the table.

## Keep a checkpoint current automatically

The skill can't wake itself, but Claude Code can run it on a schedule. `save` in a session with one topic needs no
answer, so it runs unattended.

- **On an interval or when idle: `/loop`.** In a session on one checkpoint, type
  `/loop 20m `/repobuddy:checkpoint` (pnpm install: `pnpm-repobuddy-checkpoint`) save`. The prompt fires every 20 minutes while the session is idle, and each
  firing updates the checkpoint. Without an interval, `/loop `/repobuddy:checkpoint` (pnpm install: `pnpm-repobuddy-checkpoint`) save` lets the model pace
  itself with a scheduled wakeup. The loop lives only as long as the session.
- **After each turn: a `Stop` hook.** A hook runs a shell command, not a skill, so it can only ask the
  model to run the skill. Add this to `.claude/settings.local.json`; the command prints the block
  decision once per turn and lets the following stop through:

  ```json
  {
    "hooks": {
      "Stop": [
        {
          "hooks": [
            {
              "type": "command",
              "command": "jq -e '.stop_hook_active' >/dev/null && exit 0; echo '{\"decision\":\"block\",\"reason\":\"Run /repobuddy:checkpoint save to update this session checkpoint.\"}'"
            }
          ]
        }
      ]
    }
  }
  ```

  This costs a model turn after every reply, so prefer `/loop` unless you want an update each turn.
  A `PreCompact` hook the same way saves state just before auto-compact.
- Other harnesses: use their own scheduler or hook to submit the same prompt, where they have one.

Both suit a session on one topic. With several live topics, `save` asks whether to split them, which can stall an
unattended run.

## Extend save and resume

Another plugin adds to `save` and `resume` instead of writing a skill that also claims "save" and "resume", which
competes with this one on triggering. It extends the reference `checkpoint.extensions` (`extends: checkpoint.extensions`
in its own reference) and repeats the heading of each extension point it fills. Its own command then redirects: `/sdd save`
runs `/repobuddy:checkpoint save`.

An extension adds to a subcommand and never replaces it. When one fails, the save or resume goes on without it and
says so. A point takes effect only for a topic the extension owns, and
an empty point does nothing. The default is [`checkpoint.extensions.default.md`](references/checkpoint.extensions.default.md).

| Point | Runs | Receives | Returns |
| --- | --- | --- | --- |
| `gather` | `save`, before writing | the topic, slug, home repo root, branch | extra facts, each with the section it goes under |
| `sections` | `save`, while writing | what `gather` returned | extra `##` sections, between `## Working method` and `## Touched` |
| `check` | `resume`, after the repo checks | the opened checkpoint | problems, each `blocks` or `note` |
| `reload` | `resume`, with the working method | the opened checkpoint | files, skills and state to load besides the working method |
| `elsewhere` | `resume`, when another worktree has the branch | slug, branch, that worktree's path | offers listed beside the move, never taken |
| `offer` | end of `save` and `resume` | the command and the slugs | one-line offers, shown and never taken |

## `save`

1. Lists every request you made in the session, in order, including the ones it hasn't started, then
   sorts them into topics: independent threads such as a bug fix, a side refactor or a research
   question. Threads that share a goal or the same files stay one topic.
   Each topic is matched to the checkpoint it may already have: the one this session resumed, or one
   whose goal matches (it asks when unclear). A matched topic keeps that slug; when a topic split, the
   part that continues the old goal keeps it.
2. Skips work that is done. A committed fix, an answered question or a topic you abandoned gets no
   checkpoint, only a one-line commit or PR reference where live work builds on it, and its old
   checkpoint, if it had one, goes through [the leftovers pass](#finished-checkpoints-and-prune). Tangents
   with nothing left to do are dropped. A topic that carries on from a finished checkpoint gets a new slug,
   and that one's settled decisions and dead ends are merged into it.
3. When more than one topic has work left, shows each one with its slug and next step and asks
   whether to write one checkpoint per topic or keep them in one, with a recommendation. With one live
   topic it doesn't ask. A focus says what the next session works on: one of
   the topics, a new direction for one, or new work. It checkpoints only that, and names the others it
   left out. In a run with no one to ask, it splits the topics that can be resumed separately, keeps a chain
   as one, and says why.
   A topic that matches an unfinished plan file (`.cursor/plans/`, or an SDD mission's `.agents/plans/`) is
   saved into that plan, not a checkpoint: it updates the todos' status and `## NEXT`.
4. Writes each checkpoint to `~/.agents/repobuddy/checkpoints/<repo key>/<slug>.md` in your home folder,
   under the key of the topic's **home repo**, the repo its work changes (see
   [Where checkpoints live](#where-checkpoints-live)). Every clone and worktree of the repo sees it, and
   deleting or re-cloning the repo doesn't delete it. That is usually the current repo; for a topic about
   another repo, the checkpoint goes into that repo, with its branch, commit and paths taken from
   there and a `repo:` field naming it. If that repo isn't on disk, it asks where it is (or, with no
   one to ask, falls back to `~/.agents/repobuddy/checkpoints/` and says so). An existing checkpoint
   is merged, not overwritten: its settled decisions and dead ends stay, and the next step, remaining
   steps, branch, commit and uncommitted state are rewritten.

   The next action comes first, followed by the goal (what the work is, why, and what done looks
   like) with your latest instruction quoted word for word, what is done so far, the remaining steps (carried over from the harness's todo list), settled decisions (your
   corrections among them, as "user said"), dead ends that shouldn't be retried, open questions,
   working method, the files, commits and issues touched, the state that isn't in git, and the skills
   the next session should use. A section with nothing to say is left out. Split checkpoints each
   stand alone: shared context is copied into each, and a topic that has to wait for another names it
   in `depends-on`, which `resume` shows as `waits on <slug>`.
5. Leaves your working tree, except a plan file it saves into, and `.gitignore` alone: the checkpoints sit
   outside the repo, so they never show up in `git status`. A checkpoint an earlier version wrote to the common git dir, or to
   `.agents/repobuddy/checkpoints/` in the checkout, is moved to the store the next time its topic is
   checkpointed.
6. Redacts secrets and personal data. With `--commit`, it also drops absolute paths, usernames and
   hostnames, and greps the checkpoints for them before committing.
7. Leaves your uncommitted work alone and lists it in the checkpoint, so you know it won't travel on
   its own.
8. Commits only the checkpoints, and only with `--commit`: it copies them to
   `.agents/repobuddy/checkpoints/` in the checkout and commits the copies with `git add -f`, because
   that folder may be excluded, with a message in the repo's commit convention. The commit lets them follow the branch to another machine. It commits only in the current repo: a checkpoint written to another repo stays
   uncommitted, and the report says so.
9. Reports every checkpoint written with its next step, and the topics it skipped as done. For a
   checkpoint written to another repo, or to a repo the session was not launched in (a session
   started in a folder above several repos, say), it gives the line to type to start a session there.

## `wrap-up`

Says whether this session can be closed. `/checkpoint wrap` is the same command. "Wrap up", "are we done?", "can we
close this session?" and "is anything left?" route to it; "wrap up for now", "pause" and "let's stop here" still save.

1. Lists what the session started or promised. `buddy checkpoint started` reads Claude Code's transcript on disk, so a
   summarized conversation drops nothing. On another harness it uses git and the git host, and says the answer is
   partial.
2. Reads each item's live state, following it to where it takes effect: a release is done when the registry has the
   version, not when its pull request merged.
3. Removes what the session made and whose work has landed. It never touches what another session made. It keeps the worktree the session is in
   and gives the command that removes it later. An agent the session started counts
   as its own.
4. Saves a decision or finding that only the conversation holds, asking first where others would see it.
5. Answers yes or no, then lists what is left and who has to act. A remote branch whose work has merged is mentioned,
   but does not make the answer no. On a no, it offers to finish an item or save a
   checkpoint. It never closes the session.

## No `update`

`save` is the update, and a bare invocation runs it when work moved on since it was saved. A topic that matches an existing checkpoint is merged into it, and `resume` keeps
the checkpoint current as it works. "Update the checkpoint" routes to `save`.

## `list`

Shows the checkpoints and stops. It never opens or continues one. It runs `buddy checkpoint list` through the
skill's `scripts/repobuddy.mjs`, so the folders, order and liveness check are the same on every run. It covers this
repo's checkpoints: those in the home store, any an earlier version left in the common git dir or directly in
`~/.agents/repobuddy/checkpoints/`, and a committed copy in this checkout's `.agents/repobuddy/checkpoints/`.
`--all` adds every other repo's checkpoints in the store. In a repo it also shows the checkout's unfinished plan
files. Outside a repo it shows those of no repo, followed by
the repos up to three folders below that have checkpoints; given a repo path, that repo's checkpoints, with no
hand-off and no `cd`. Rows are newest first, each with title, branch and the worktree it is checked out in, `updated` date, next step,
`waits on <slug>` and, for a resumed checkpoint, whether its session is still alive. With none, it says so
and stops. `resume` reads the same folders.

## Reading a checkpoint

`save`, `resume` and `prune` read a stored checkpoint with `checkpoint show <slug>`, not with the harness's
file-read tool. Checkpoints live in your home folder, outside the working folder, where a harness may refuse
that tool or ask first.

## Finished checkpoints and `prune`

A checkpoint is finished when the goal's done criteria and every to-do are done. `save` and `resume` then
run one pass for leftovers: an unanswered question, uncommitted or unpushed work, an open pull request, a
follow-up nobody filed, a decision recorded nowhere else. With leftovers it asks you and keeps the
checkpoint. With none it says so and marks the checkpoint in its front matter, without deleting it:

```yaml
status: completed
completed: 2026-12-24T10:00:00Z
```

When `resume` finishes one, it then asks whether to delete it; with no one to ask, it keeps it.

`prune` deletes the marked ones, after one confirmation. `prune --dry-run` only lists them, along with the
checkpoints never marked whose branch is merged; each of those goes through the leftovers pass before it can
be deleted. Only `status: completed` lets `prune` delete: not age, and not a merged branch.

A merged branch is found with git (a merge commit, or content already in the default branch) and, on a
GitHub remote, with `gh`, since git alone misses a squash merge once the default branch changes the same
lines. A branch merged by fast-forward or rebase and then deleted may go unnoticed; its checkpoint is kept.

## `resume`

1. Finds the repo's checkpoint, from whichever clone or checkout you are in, including
   one a session in another repo paused here. It opens the one you named, or with no name the only
   unfinished one. With several unfinished, it lists them with their next steps and asks; with no one to
   ask, it opens none. A completed one is never opened unasked: with only completed ones left, it asks
   whether to delete them, all or some.
   - When a plan file and a checkpoint share the name, it asks which to open, or whether to consolidate
     them: the plan takes the checkpoint's settled decisions and dead ends, and its `## NEXT` when saved
     later, and it asks whether to delete the checkpoint.
   - A checkpoint of another repo found under the current folder or beside this repo gets the lines that
     move there. When it isn't found, it asks where that repo is, or whether it isn't on this machine, in
     which case it resumes here. When you say you moved there, it checks with
     `git rev-parse --show-toplevel`, and if the session is still outside the repo it says that a shell
     `cd` (such as `! cd` in Claude Code) does not move the session, and gives the lines again.
2. Opens with a short summary of the work before any action: what it is and its goal, what is done,
   what is left, and the next step, with any open question waiting on you. Rebase state, commit ids
   and the resume marker stay out of it, and come after it in a line or two when they matter. A
   checkpoint written before `## Done so far` existed still resumes; the summary draws what is done
   from the commits it cites. Resuming a completed checkpoint asks first, and reopens it; decline, and it asks
   whether to delete it.
3. Checks the checkpoint against the repo. It goes by the checkpoint's branch: on that branch, it
   continues here; with the branch checked out in another worktree, it
   [moves there](#worktrees-and-other-tooling) or gives the command that starts a session there; with the
   branch checked out nowhere, it says so and stops, leaving how to check it out (`git switch`, a new
   worktree) to you. It never switches branches itself. It then flags commits that landed since the pause,
   and state from `## Not in git` that isn't here. If the new commits already met the goal, it runs
   [the leftovers pass](#finished-checkpoints-and-prune) instead of continuing.
4. Reloads the working method and the settled decisions, reads the dead ends so it doesn't retry a
   failed approach without new evidence, and raises any open question that blocks the next step.
5. Runs the next step, then the remaining steps, toward your quoted instruction, and keeps the
   checkpoint current as decisions are made.
6. Writes a `resumed:` marker (time, harness, session id, process id and start time) into the checkpoint.
   The list warns about a marked checkpoint, checking whether its process still runs that session, and asks
   before opening one that is alive or can't be checked. The marker never hides a checkpoint. `save`
   removes it on the next pause, and warns first if another session resumed the file in the meantime.
7. Once the work is done, not when it resumes, runs the leftovers pass, marks the checkpoint completed and
   asks whether to delete it. If the resumed session dies before pausing again, the state is still there.

Give it another repo's path instead (`/checkpoint resume ../other-repo`) and it lists that repo's
checkpoints, lets you pick, and hands back what to type to resume there. It never runs `cd` itself,
because a shell `cd` leaves the session on this repo's working directory, instructions, skills and
permissions.

| Harness | Moves the live session? | Hand-off |
| --- | --- | --- |
| Claude Code | Yes: `/cd` (v2.1.246+) | `cd <repo> && claude "<command> resume <slug>"`, or `/cd <repo>` then the resume line |
| Codex CLI | Yes: `/cd` (0.150.0+) | `codex -C <repo> '<command> resume <slug>'`, or `/cd <repo>` then the resume line |
| Copilot CLI | Partly: `/cd` changes directory, but no instruction reload is documented | `copilot -C <repo> -i "/checkpoint resume <slug>"` (Skills CLI install), or `/cd <repo>`, check `/env`, then the resume line |
| Gemini CLI | No (`/directory add` only adds a directory) | `cd <repo> && gemini -i "…"` |
| Cursor | No | `cd <repo> && cursor-agent "Use the checkpoint skill to resume <slug>"`, or open the folder in the editor and type `/checkpoint resume <slug>` (Skills CLI install) |
| Grok Build | No | `grok --cwd <repo> "<command> resume <slug>"` |

The table shows the plugin form where it is known. Each row's command follows the table under
[Usage](#usage). The command for a fresh session comes first. An in-session move keeps the previous repo's
conversation in context, which sometimes helps. Each harness's exact lines, caveats and sources are
in [`references/harness/`](references/harness/).

## Where checkpoints live

All of them are under `~/.agents/repobuddy/checkpoints/`:

| Repo | Folder |
| --- | --- |
| `origin` on a server | `<host>/<path>/`, such as `github.com/acme/app/`, lowercase, without user, port or `.git` |
| no `origin`, or one that is a local path | `local/<main checkout folder>-<hash of its path>/` |
| no repo (or `save` for a repo not on disk) | the root itself |

- Every clone and worktree with the same `origin` shares one folder. The host is part of the key, so the same
  `owner/name` on two hosts stays apart, and a fork has its own folder.
- The key follows the URL of `origin` as git resolves it (`url.insteadOf` applies; an SSH host alias is taken as
  written).
- **A renamed or transferred remote** keeps the key while `origin` still has the old URL. Once you change the URL,
  `list` shows the new, empty folder: nothing is moved or deleted for you. `list --all` still shows the old one;
  move its files to the new folder to carry on.
- A repo with no `origin` keeps its checkpoints when deleted and made again at the same path, not when moved.
  Adding an `origin` later changes its key in the same way as a rename.
- Deleting a repo leaves its checkpoints behind.

## Worktrees and other tooling

Checkpoints work the same in a plain clone, the main checkout and a linked worktree, and the skill
assumes none of them. Two clones of a repo share its checkpoints; a branch checked out only in the other
clone reads as not checked out here. A checkpoint belongs to the repo, and its branch says where to continue.

When the branch is checked out in another worktree of the same repo, `resume` prints
`Branch <branch> is checked out at <path>.` and gets you there:

| Harness | What happens |
| --- | --- |
| Claude Code | moves with `EnterWorktree`. For a worktree outside `.claude/worktrees/`, Claude Code's own prompt is the approval; inside it, the skill asks first |
| Copilot CLI | asks, then moves, when the `sessionDirectoryTool` setting is on |
| Others | one command to paste that starts a session there (Cursor: or open the folder) |

Claude Code and Copilot CLI fall back to the pasted command without their tool, and with no one to answer a
question the session does not move. When no worktree has the branch, `resume` stops with
`Branch <branch> is not checked out in any worktree of this repo.`. A tool that manages sessions or worktrees
can act on those lines from its own side, and add offers through the `elsewhere` extension point. The skill
depends on no such tool.

## Why not `/resume` or `/handoff`?

Harness built-ins such as Claude Code's `/resume` and Gemini's `/chat save` restore a transcript in one
harness on one machine. A checkpoint records the state of the work, so another harness, another machine,
another repo or another person can read it. `/handoff` writes to the OS temp directory and has no resume
side.

## Install

```sh
npx skills add repobuddy/repobuddy --skill checkpoint
```
