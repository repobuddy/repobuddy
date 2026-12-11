# Claude Code: resume in another repo

Claude Code can move a live session to another directory with the built-in `/cd <path>`. Only the
user can run it: it is a built-in command, and the agent cannot call it.

## Hand-off

On Claude Code v2.1.246 or later, give the user these two lines to type in this session, then stop:

```
/cd <repo-root>
<command> resume <slug>
```

`<command>` is the skill's name as this harness invokes it, from [command.md](../command.md).

`/cd` keeps the conversation and applies the new directory's project configuration as soon as the
session moves. That includes its `CLAUDE.md`, project settings (permission rules and hooks), `.mcp.json`
servers (behind the usual approval prompt), skills, subagents and enabled plugins. The first time a
directory is used, Claude Code asks the user to trust it. If they decline, the session stays where it was.

## Fallback

On a version older than v2.1.246, where `/cd` is missing or doesn't apply the new repo's settings,
skills or hooks until a `--resume`, or when the user wants a clean context, start a fresh session there:

```sh
cd <repo-root> && claude "<command> resume <slug>"
```

`claude "query"` starts an interactive session with that initial prompt.

## Caveats

- **The previous repo's conversation stays in context.** It costs tokens, and it can pull the resumed
  work toward the old repo's conventions. Suggest the fresh session when that conversation is long or
  unrelated.
- A `Cd` deny rule in the permissions disables `/cd`, and `Cd` allow rules restrict it to the paths they
  list. If `/cd` is refused, use the fallback.
- Directories added with `--add-dir` or `/add-dir` stay added after the move. Hooks still see
  `${CLAUDE_PROJECT_DIR}` set to the directory the session started in.
- `! cd <repo-root>` is not a substitute. It runs in the Bash tool's shell, which Claude Code can put back in the
  session's directory before the next command ("Shell cwd was reset to …"). Even when the shell stays, the session
  keeps its directory, `CLAUDE.md`, settings and skills. Only `/cd` moves it, and the session's working directory in
  the system context changes only then.
- `/add-dir` is not a substitute. It grants file access to another directory, but most of that
  directory's `.claude/` configuration is not loaded.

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
- CHANGELOG: v2.1.169 ("Added `/cd` command to move a session to a new working directory"), v2.1.246
  ("the new directory's project settings, hooks, `.mcp.json` servers …, skills, and agents now take
  effect right after the move instead of on `--resume`"):
  https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md
- `~/.claude/sessions/<pid>.json`, undocumented: read on Claude Code 2.1.341 (macOS), where it carries `pid`,
  `sessionId`, `procStart`, `status` and `version`, and a process that ran `/clear` lists its earlier session under
  `formerNames[].sessionId` with the new one in `sessionId`. Also seen on 2.1.308 in
  [repobuddy#1052](https://github.com/repobuddy/repobuddy/issues/1052).
