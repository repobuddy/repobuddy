# buddy checkpoint

> List, show, resume, write, complete, prune, delete, consolidate, hand off, and commit the checkpoints of the checkpoint skill.

`buddy checkpoint` does the file work of the [`checkpoint` skill](https://repobuddy.github.io/repobuddy/pr-preview/pr-1113/skills/checkpoint/):

- `bare` answers the skill invoked with nothing else asked.
- `list` lists a repository's checkpoints. The skill's `list` subcommand runs it and shows its output. It reads files
  and git state and writes nothing.
- `resume` picks a checkpoint, checks it against the repository, prints one verdict, and marks it resumed when the verdict is
  `continue`. The skill's `resume` runs it.
- `consolidate` merges a checkpoint into the plan file of the same name.
- `handoff` prints the lines that resume a checkpoint in another repository.
- `write` writes a checkpoint, filling in the front matter fields it can derive. The skill's `save` runs it.
- `show` prints a whole checkpoint. The skill reads checkpoints with it.
- `complete` marks a checkpoint completed and keeps the file. The skill runs it when a finished one has no leftovers.
- `prune` deletes completed checkpoints. The skill's `prune` runs it.
- `delete` removes every copy of a checkpoint, completed or not.
- `mark-resumed` writes the `resumed:` marker into a checkpoint without the checks.
- `commit` commits copies of checkpoints in the checkout. The skill's `save --commit` runs it.

The skill writes checkpoints through this command, which knows where each one goes.

## Where checkpoints live

All of them are under `~/.agents/repobuddy/checkpoints/`:

| Repository | Folder |
| --- | --- |
| `origin` on a server | `<host>/<path>/`, such as `github.com/acme/app/`, lowercase, without user, port or `.git` |
| no `origin`, or one that is a local path or `file:` URL | `local/<main checkout folder>-<hash of its path>/` |
| none (outside a repository, or `write --home`) | the root itself |

Every clone and worktree with the same `origin` shares one folder. A renamed or transferred remote keeps the key
while `origin` still has the old URL. Once the URL changes, the commands use the new folder and move nothing:
`list --all` still shows the old one, and moving its files to the new folder carries them over. A repository with no
`origin` keeps its key when deleted and made again at the same path, not when moved.

## Usage

```sh
buddy checkpoint bare [--fresh] [--unsaved] [--mine <slug>]... [--strayed]
buddy checkpoint started [--session <id>]
buddy checkpoint list [<repo path>] [--all] [--others] [--json]
buddy checkpoint resume [<slug|path>] --harness <name> --session <id> [--pid <pid>] [--repo-at <path>|none] [--confirmed] [--json]
buddy checkpoint consolidate <slug>
buddy checkpoint handoff <slug> <repo root> --harness <name>
buddy checkpoint write <slug> [<repo path>] [--home] [--resumed-at <at> [--keep-resumed]] [--continues <slug>]... [--force] < checkpoint.md
buddy checkpoint show <slug|path> [<repo path>]
buddy checkpoint complete <slug> [<repo path>] [--resumed-at <at>] [--force] [--ask-delete]
buddy checkpoint prune [<repo path>] [--dry-run] [--yes] [--only <slug>]... [--json]
buddy checkpoint delete <slug> [<repo path>] [--unstaged]
buddy checkpoint mark-resumed <path> --harness <name> --session <id> [--pid <pid>]
buddy checkpoint commit [<slug>...] [--drop <slug>...] [--allow <word>...] [--message <msg>]
```

## `bare`

The flags are the agent's judgment of its session; the command reads the rest from the checkpoint files. It writes
nothing. It prints `do:` (`resume`, `save [<slug>]`, `reply`, `help`, or `nothing to save`), with `ask:` and `no one to ask:`
lines when there is a question, then any command to run on a yes. With `reply`, the lines after it are the answer to
hand back: clear the session with `/clear`, then the line that resumes each unfinished checkpoint, the session's own
first.

| Argument | Type | Default | Effect |
| --- | --- | --- | --- |
| `--fresh` | boolean | off | No earlier request and no tool use in this session. |
| `--unsaved` | boolean | off | The session has work to save. |
| `--mine <slug>` | kebab-case name, repeatable | none | A checkpoint this session resumed or wrote. |
| `--strayed` | boolean | off | Some work fell outside that checkpoint's goal. |

The first that applies wins:

| Session and checkpoints | `do:` | Asks |
| --- | --- | --- |
| `--fresh` | `resume` | |
| `--unsaved` | `save` | |
| one unfinished `--mine`, not `--strayed` | `save <slug>` | |
| other unfinished `--mine` | `reply` | |
| unfinished checkpoints or plan files in the repository | `reply` | |
| outside a repository | `help` | which action, and whether to show checkpoints elsewhere |
| only completed checkpoints | `nothing to save` | whether to delete them, all or some |
| none | `nothing to save` | whether to see checkpoints outside the repository |

## `started`

Lists what a session started, read from Claude Code's transcript on disk, its subagents' included. The skill's
`wrap-up` uses it, so that a summarized conversation drops nothing.

| Argument | Values | Default | Meaning |
| --- | --- | --- | --- |
| `--session <id>` | session id | `$CLAUDE_CODE_SESSION_ID` | The session to read. |

It prints one `<kind>: <command or description>` line for each tool call that started something, such as `pr`,
`issue`, `push`, `worktree`, `branch`, `process`, `background`, `scheduled`, `subagent` or `file`, with the address the
call printed. The lines are candidates: check each against its live state. After them it says when each kind is done,
such as a release once the registry has the version. A `partial:` line says why the list may miss something, such as
no session id or no transcript, and what to look at instead. It writes nothing.

## `list`

### Arguments

| Argument | Type | Default | Effect |
| --- | --- | --- | --- |
| `<repo path>` | path | the current directory | A path in the repository to list. |
| `--all` | boolean | off | Adds every other repository's checkpoints in the home store. |
| `--others` | boolean | off | Lists only the checkpoints outside the current repository: every other repository's, and those of none. |
| `--json` | boolean | off | Prints the listing as JSON instead of text. |

### Behavior

- Inside a git repository, or given a path in one, it reads four folders:
  - the repository's folder in the home store;
  - `<common git dir>/repobuddy/checkpoints/`, where earlier versions wrote;
  - `.agents/repobuddy/checkpoints/` in the checkout. Rows from it say `in this checkout`;
  - `~/.agents/repobuddy/checkpoints/` itself, keeping only checkpoints whose `repo:` names the repository: its
    `origin` `<host>/<path>` or `owner/name`, the folder name of its main checkout, or the folder name of the checkout.
    A `repo:` with a host, such as `github.com/acme/app`, matches no other host, nor an SSH alias of that host.
    One with no host matches that name on any host, until the next `write` adds the host.
- Inside a repository it also lists the checkout's unfinished plan files: `.cursor/plans/<slug>.plan.md` (Cursor's
  plan mode) and `.agents/plans/<slug>.plan.md` (SDD missions). A plan is unfinished while a todo in its front matter
  is neither `completed` nor `cancelled`, and its `status` is not one that ends it, such as `landed`. Its row says
  `a plan`, with the plan's `name` (or title), its todo count, its first unfinished todo, its `## NEXT` line, and its
  path; its `updated` is the file's modification time, and `--json` gives it `kind: plan`.
- Outside a repository, it reads only the files directly in `~/.agents/repobuddy/checkpoints/`. Each row adds
  `repo: <repo>` (`none` when the file has no `repo:`), and no row says where its branch is checked out. Without
  `git` on the path, every directory counts as outside a repository.
- Outside a repository, it also looks up to three folders below the current directory for repositories that have
  checkpoints. It skips hidden folders and `node_modules`, does not look inside a repository, and lists each common
  git dir once. After the rows it names each repository found with its checkpoints, or says none was found.
- `--all` adds every other repository's folder in the store, and the rest of the files directly in it. Those rows
  say `repo: <key>` and give the file's path, and there is no nearby search. It cannot find a checkpoint still in
  another repository's common git dir.
- `--others` reads what `--all` does, without this repository's checkpoints and plan files. There is no nearby search.
- A slug found in more than one folder is listed once, from the copy with the newest `updated`. On a tie the store's
  copy wins. The row names the other copies as older.
- Rows are sorted by `updated`, newest first.
- Each row has the title, the slug, the `branch` and where it is checked out (`here`, another worktree's path, or
  `not checked out`), the `updated` date, and the first line under `## NEXT`, plus
  `completed:` for a finished one.
- `waits on <slug>` appears for each `depends-on` slug that still has an unfinished checkpoint. A completed one is
  not waited on.
- For a checkpoint with a `resumed:` block, it adds a liveness note:
  - **alive**: the recorded `pid` runs the harness's process, the one that was marked, and runs the
    recorded session now. The note says `open in session <session>`.
  - **dead**: the process is gone, runs another program, is another process, or runs another session now.
  - **unknown**: the marker has no `pid`, `started` or `session`, the harness's process name is not known, `ps` fails,
    the harness cannot say which session the process runs, or the committed copy of the file carries the marker.
    Unknown is never read as dead.

  On Linux, the process is the one marked when its boot id and start time in ticks since boot match `start-id`.
  A marker without `start-id`, such as one written on macOS or by an earlier version, is compared by the `started`
  text. That text can move when the system clock does, so a harness that says the pid runs the recorded session
  outweighs a different time.

  Only Claude Code can say which session a process runs, from `sessions/<pid>.json` in its config folder
  (`CLAUDE_CONFIG_DIR`, else `~/.claude`).

  The marker only annotates a row. No checkpoint is hidden because of it.

### Output

```
Fix the flaky login test (flaky-login-test)
  branch: fix/login, here
  updated: 2026-11-20
  next: Run `pnpm test login.spec.ts` and read the second failure.
  waits on auth-refactor
  resumed 3h ago, not paused since: it may be open in another session, or that session ended (no pid or start time)
```

With no checkpoints, it prints `No checkpoints in <folders>.` and exits `0`. Outside a repository, the note on
repositories below the current directory follows that line or the rows.

With `--json`, stdout is an object with `repo` (`null` outside a repository), `folders`, and `checkpoints`. Each
checkpoint carries `slug`, `title`, `path`, `folder`, `key` (for a copy in a store folder), `repo`, `namesThisRepo`, `branch`, `checkedOut`, `updated`, `next`, `dependsOn`,
`waitsOn`, `liveness`, and `olderCopies`. `namesThisRepo` says whether the checkpoint is this repository's, by its store folder, else by its `repo:`;
it is absent when it has neither. Outside a repository it also has `nearby`: `under`, the directory searched, and
`repos`, each with `root`, `commonDir`, and `checkpoints` (`slug`, `title`, `path`, `branch`, `updated`, `next`).

## `resume`

It finds the checkpoint as `list` does (a slug, or the path of a checkpoint file, which may be in another
repository; a slug this repository lacks is looked up in the other repositories' store folders). With no name, it takes
the only unfinished checkpoint or plan file. It runs the checks and prints one verdict. It writes the `resumed:` marker,
as `mark-resumed` does, only when the verdict is `continue`.

| Verdict | When | Stops the resume |
| --- | --- | --- |
| `not-found` | No folder holds the slug, or with no name there is no checkpoint. A repository below the current directory that holds one is named. | yes |
| `pick` | Several are unfinished and no name was given, or several other repositories have the slug. | yes |
| `only-completed` | No name was given and only completed checkpoints are left. Asks whether to delete them. | yes |
| `shared-name` | An unfinished plan file and an unfinished checkpoint share the slug. Asks which to open, or to consolidate. | yes |
| `other-repo` | The checkpoint is another repository's, found on this machine. Prints the lines that resume it there. | yes |
| `repo-unknown` | The checkpoint is another repository's, which was not found. Asks where it is. | yes |
| `checked-out-elsewhere` | Another worktree has the checkpoint's `branch` checked out. Prints `Branch <branch> is checked out at <path>.` and how to get there. | yes |
| `not-checked-out` | No worktree has the branch checked out. Prints `Branch <branch> is not checked out in any worktree of this repo.` | yes |
| `in-use` | A `resumed:` block whose session is alive, or whose liveness is unknown. | until `--confirmed` |
| `completed` | The checkpoint has `status: completed`. Resuming it removes the mark. | until `--confirmed` |
| `depends-on` | A `depends-on` slug still has an unfinished checkpoint. | until `--confirmed` |
| `commits-since` | The branch has commits after `commit:`, with the range to pass to `git log`, or `commit:` is not in its history. | until `--confirmed` |
| `missing-not-in-git` | A `## Not in git` line written as `git status --short` prints it names a path `git status` does not list. | until `--confirmed` |
| `continue` | None of the above, or only those `--confirmed` accepts. | no |

The two branch lines are a contract for tools that wrap the skill, and keep that wording. A `## Not in git` item that
is not a status line, such as a running process, is printed as `check by hand`.

For `checked-out-elsewhere`, the lines depend on `--harness`. `claude-code` gets an `EnterWorktree` call, with an
`ask:` only for a worktree inside the main checkout's `.claude/worktrees/`. `copilot` gets an `ask:` and the move
through its `sessionDirectoryTool`. Both also get the command for a fresh session there, which is all other harnesses
get (`cursor` may also open the folder).

| Argument | Type | Default | Effect |
| --- | --- | --- | --- |
| `<slug\|path>` | slug or path | the only unfinished one | The checkpoint to resume. |
| `--harness`, `--session`, `--pid` | | | As for `mark-resumed`. `--harness` and `--session` are required. |
| `--repo-at <path\|none>` | path or `none` | searched for | Where the checkpoint's repository is. Without it, it is looked for under the current directory and beside this repository. `none` says it is not on this machine, and the resume goes on here. |
| `--confirmed` | boolean | off | The user agreed to go on past the verdicts that only ask, so it writes the marker. |
| `--json` | boolean | off | Prints the result as JSON: `verdict`, `stop`, `slug`, `path`, `title`, `branch`, `findings` (each with `kind` and `message`), `notes`, `steps`, `ask`, `otherwise`, `unchecked`, and `resumedAt`. |

The lines after the findings are what to carry out or hand back. `ask:` is the question for the user, and
`no one to ask:` what to do without an answer.

```
verdict: commits-since
2 commits since the checkpoint: git log 1a2b3c4..HEAD --oneline
read that git log range first, and say whether it did ## NEXT or changed a settled decision; if it met the goal, finish the checkpoint instead of doing ## NEXT
ask: Go on?
no one to ask: open nothing, and report what is above.
path: /home/me/.agents/repobuddy/checkpoints/github.com/acme/app/flaky-login-test.md
not resumed: ask the user, then run again with --confirmed
```

## `consolidate`

It takes the unfinished plan file and the unfinished checkpoint named `<slug>`, and adds the checkpoint's
`## Settled decisions` and `## Dead ends` entries the plan lacks to the plan. The plan also takes the checkpoint's
`## NEXT` when the checkpoint's `updated` is later than the plan file's modification time. It keeps the checkpoint, and
prints the question whether to delete it (with no one to ask, keep it).

It exits `2` when there is no unfinished pair of that name.

## `handoff`

It prints the lines that resume `<slug>` from `<repo root>`, another repository, for the harness named by `--harness`
(required): a fresh-session command first, then for `claude-code`, `codex` and `copilot` a `/cd` and the resume line
that keep the conversation; for `cursor` also the folder to open in the editor. The agent fills in
`<command>`. It moves nothing and writes nothing.

## `write`

It reads the whole checkpoint file from stdin and writes it to `<slug>.md` in the repository's store folder,
creating the folder, and prints the path it wrote. An existing file of that slug is replaced. A copy in the common
git dir, or one directly in the store whose `repo:` names the repository, is replaced too and removed, so a
checkpoint an earlier version wrote moves.

It sets the front matter fields it can derive, replacing what the text gives: `repo` (the `origin` `<host>/<path>`, lowercase;
for a local-path or `file:` `origin`, its `owner/name`; with no `origin`, the main checkout's folder name), `branch` and `commit` from the repository's checkout, `updated` now, and `created`
from the file it replaces, else the text, else now. It removes a `resumed:` block, unless `--keep-resumed`, and `status` and `completed`, since a rewrite reopens the
checkpoint. With no repository it keeps the
text's `repo`, `branch` and `commit`, with `none` for a missing branch or commit.

| Argument | Type | Default | Effect |
| --- | --- | --- | --- |
| `<slug>` | kebab-case name | required | The file name, such as `flaky-login-test`. |
| `<repo path>` | path | the current directory | A path in the repository to write to. |
| `--home` | boolean | off | Writes directly to `~/.agents/repobuddy/checkpoints/`, under no repository. Outside a repository, without a repo path, that folder is used anyway. |
| `--resumed-at <at>` | timestamp | none | The `at` this session's `resume` printed. |
| `--keep-resumed` | boolean | off | Keeps this session's `resumed:` block, for a rewrite while the session keeps working. Needs `--resumed-at`. |
| `--continues <slug>` | kebab-case name, repeatable | none | A checkpoint this one carries on from: its `## Settled decisions` and `## Dead ends` entries the text lacks are merged in. |
| `--force` | boolean | off | Writes even when another session resumed the file since. |

When the file it replaces has a `resumed:` block whose `at` is not `--resumed-at`, another session resumed it since:
it writes nothing and exits `1`, unless `--force`.

It writes nothing and exits `2` when the slug is not kebab-case, or the text has no `---` front matter, no
`## NEXT` section, or no `## Not in git` section.

## `show`

It prints `path: <path>`, a blank line, and the whole checkpoint, or both files when an unfinished plan file and an
unfinished checkpoint share the slug. It writes nothing. The skill reads checkpoints with it,
since the store is in your home folder, where a harness's file-read tool may not reach.

| Argument | Type | Default | Effect |
| --- | --- | --- | --- |
| `<slug\|path>` | slug or path | required | A slug is looked up as `list` does, taking the copy `resume` would open. A path must hold a checkpoint or a plan file. |
| `<repo path>` | path | the current directory | A path in the repository to look the slug up in. |

It exits `2` when there is no such checkpoint, or the file at the path is not one.

## `complete`

It writes `status: completed` and `completed:` (now, UTC) into the front matter of the copy `resume` would open,
removes a `resumed:` block, keeps the file, and prints `completed <path>`. It does not judge whether the work is done:
the skill's leftovers pass does that first.

| Argument | Type | Default | Effect |
| --- | --- | --- | --- |
| `<slug>` | kebab-case name | required | The checkpoint to mark. |
| `<repo path>` | path | the current directory | A path in the repository whose checkpoint to mark. |
| `--resumed-at <at>` | timestamp | none | The `at` this session's `resume` printed. |
| `--force` | boolean | off | Marks it even when another session resumed it since. |
| `--ask-delete` | boolean | off | Then prints the `ask:`, `no one to ask:` and command lines for deleting it. |

It exits `1` when another session resumed the file, and `2` when there is no such checkpoint.

## `prune`

It lists the checkpoints with `status: completed`, and those without it whose branch is merged into the default branch.
With `--yes` it deletes every copy of each completed one. It never deletes an unmarked one, whatever its age or branch,
and never lists plan files. A committed copy's deletion is left unstaged.

| Argument | Type | Default | Effect |
| --- | --- | --- | --- |
| `<repo path>` | path | the current directory | A path in the repository to prune. |
| `--dry-run` | boolean | off | Deletes nothing, even with `--yes`. |
| `--yes` | boolean | off | Deletes the completed checkpoints. Without it, nothing is deleted. |
| `--only <slug>` | kebab-case name, repeatable | all completed | Deletes only these. A slug that is not completed exits `2` and deletes nothing. |
| `--json` | boolean | off | Prints the result as JSON. |

A branch counts as merged when:

- its tip came into the default branch through a merge commit;
- merging it would leave the default branch unchanged, as after a squash merge (needs git 2.38 or later);
- or, on a GitHub remote, `gh pr list` finds a merged pull request for it, opened from this repository, merged after the
  checkpoint was created, and holding everything the branch holds.

A deleted branch is judged by the checkpoint's `commit:` for the first two. A branch with no commit of its own does not
count, and neither does one merged by fast-forward, which looks the same. When `gh` cannot be asked, the output says so.

## `delete`

It removes every copy of a checkpoint and prints each path, as `removed <path>` or `git rm <path>`: the store
folder's, the common git dir's, the checkout's, and the one directly in the store when its `repo:` names the
repository (outside a repository, that one only). A committed copy in the checkout is removed with `git rm`, so the
deletion is staged.

| Argument | Type | Default | Effect |
| --- | --- | --- | --- |
| `<slug>` | kebab-case name | required | The checkpoint to delete. |
| `<repo path>` | path | the current directory | A path in the repository whose checkpoint to delete. |
| `--unstaged` | boolean | off | Removes a committed copy with plain `rm`, leaving the deletion unstaged. |

It exits `2` when the slug is not kebab-case or no copy exists.

## `mark-resumed`

It writes this block at the end of the checkpoint's front matter, or a plan file's (`<slug>.plan.md`), replacing an older one, and prints the `at`:

```yaml
resumed:
  at: 2026-11-22T10:15:00Z
  harness: claude-code
  session: <id>
  pid: <pid>
  started: <the process's start time, from ps -o lstart=>
  start-id: <boot id>:<start time in ticks since boot>   # Linux only
```

| Argument | Type | Default | Effect |
| --- | --- | --- | --- |
| `<path>` | path | required | The checkpoint file, such as a row's `path` from `list --json`. |
| `--harness` | name | required | The harness that resumed it, such as `claude-code`. |
| `--session` | id | required | The harness's session id. |
| `--pid` | process id | none | The harness's process. Without it, `pid`, `started` and `start-id` are left out, and `list` reads the marker as unknown. When `ps` cannot read the start time, only `started` is left out. |

It exits `2` when the file is missing or is not a checkpoint.

## `commit`

It copies each named checkpoint from the home store (or the common git dir, when that copy is newer) to `.agents/repobuddy/checkpoints/` in
the checkout, force-adds the copies (the folder may be excluded), removes each `--drop` copy with `git rm`, and commits
only those paths. Other staged or unstaged changes stay out of the commit. The message is the `--message` given, which
the skill writes in the repo's commit convention, or by default `docs: checkpoint <slug>, <slug>`, or
`docs: drop checkpoint <slug>` when there are only drops. It prints the short
commit hash and the message.

| Argument | Type | Default | Effect |
| --- | --- | --- | --- |
| `<slug>...` | kebab-case names | none | The checkpoints to commit. |
| `--drop <slug>` | kebab-case name, repeatable | none | A committed copy to delete in the same commit. |
| `--allow <word>` | word, repeatable | none | A word the leak check lets through, such as a username that is also a common word. |
| `--message <msg>`, `-m` | string | `docs: checkpoint <slugs>` | The commit message. Empty is rejected with exit 2. |

Before it copies anything, it checks each checkpoint for `/home/` or `/Users/` paths, Windows drive paths, the home
folder, the username, and the hostname. On a hit it prints each line to stderr, commits nothing, and exits `1`.

It exits `2` when no slug or drop is named, a named checkpoint is missing, or no dropped copy is committed.

## Exit codes

| Code | When |
| --- | --- |
| `0` | The listing, the `bare` answer, a `resume` verdict (any verdict), the `handoff` or `consolidate` lines, the path written or removed, or the `at` was printed. An empty listing is a success. |
| `1` | The repo path is not in a git repository, a checkpoint `commit` would leak a path or name, or `write` would overwrite another session's resume. |
| `2` | A missing or unknown subcommand, a missing or unknown argument, a checkpoint the format does not allow, no copy to `delete`, no checkpoint to `show`, `complete` or continue, no pair to `consolidate`, or a `--only` slug that is not completed. |

## Related

- [`checkpoint` skill](https://repobuddy.github.io/repobuddy/pr-preview/pr-1113/skills/checkpoint/)
