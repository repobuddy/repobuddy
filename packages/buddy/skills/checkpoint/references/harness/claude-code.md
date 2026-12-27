# Claude Code: resume in another repo

Claude Code can move a live session to another directory with the built-in `/cd <path>`. Only the
user can run it: it is a built-in command, and the agent cannot call it.

## Another repo

`checkpoint handoff` prints the lines: first a fresh session with
`cd <repo-root> && claude "<command> resume <slug>"`, then, to keep this conversation, `/cd <repo-root>` and the
resume line.

- `/cd` (v2.1.246 or later) keeps the conversation and applies the new directory's `CLAUDE.md`, settings, hooks,
  `.mcp.json` servers, skills, subagents and plugins. The first use of a directory asks for trust; declined, the
  session stays.
- A `Cd` deny rule disables `/cd`, and allow rules restrict it. Then use the fresh session.
- `! cd` and `/add-dir` are not moves: the session keeps its directory, `CLAUDE.md`, settings and skills.

## Another worktree of this repo

The agent can move the session itself: `EnterWorktree` with `path` set to an existing worktree of the repository.
The working directory, write access, `CLAUDE.md` and settings follow. For a worktree outside `.claude/worktrees/`
Claude Code asks for approval itself (skipped only in bypass-permissions mode). `${CLAUDE_PROJECT_DIR}` stays at
the launch folder. A session already in a worktree can enter only one under `.claude/worktrees/`, and the tool is
refused when `permissions.blockWritesOutsideWorkingDirectories` is on; then use the fresh session.

Observed on 2026-12-26, not documented: after `EnterWorktree` into a worktree outside `.claude/worktrees/`,
`/clear` keeps the session in the worktree. `/cd` followed by `/clear` is untested.

## Resume marker

For the `resumed:` block: `harness` is `claude-code`, `session` is `$CLAUDE_CODE_SESSION_ID`, `pid` is
`$CLAUDE_PID`, and the process name to compare with is `claude` (`/proc/<pid>/comm`). Take `started`
from `ps -o lstart= -p <pid>`.

**Current-session lookup:** `~/.claude/sessions/<pid>.json` (under `$CLAUDE_CONFIG_DIR` in place of
`~/.claude` when that is set). Claude Code keeps one file for each running process, and its `sessionId`
is the session that process runs now. One process can switch sessions: `/clear` and `/resume` start
another session in it, and `sessionId` changes with it. A file with a different `sessionId` from the
marker's `session` means that session ended, so the marker reads as dead. The file is undocumented: when
it is missing, unreadable, or has no `sessionId`, the marker reads as unknown, never dead. Don't compare
its `procStart` with `started`: it can be in another time zone than `ps` prints.

## Sources

- Commands reference, `/cd` and `/add-dir`: https://code.claude.com/docs/en/commands
- Permissions, "Move the session to another directory" and the `Cd` rules:
  https://code.claude.com/docs/en/permissions#move-the-session-to-another-directory
- CLI reference, `claude "query"`: https://code.claude.com/docs/en/cli-reference
- Worktrees and `EnterWorktree`: https://code.claude.com/docs/en/worktrees and
  https://code.claude.com/docs/en/tools-reference
- CHANGELOG: v2.1.169 ("Added `/cd` command to move a session to a new working directory"), v2.1.246
  ("the new directory's project settings, hooks, `.mcp.json` servers …, skills, and agents now take
  effect right after the move instead of on `--resume`"):
  https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md
- `~/.claude/sessions/<pid>.json`, undocumented: read on Claude Code 2.1.341 (macOS), where it carries `pid`,
  `sessionId`, `procStart`, `status` and `version`, and a process that ran `/clear` lists its earlier session under
  `formerNames[].sessionId` with the new one in `sessionId`. Also seen on 2.1.308 in
  [repobuddy#1052](https://github.com/repobuddy/repobuddy/issues/1052).
