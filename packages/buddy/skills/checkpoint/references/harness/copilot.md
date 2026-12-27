# GitHub Copilot CLI: resume in another repo

Copilot CLI can change a live session's working directory with the built-in `/cd [PATH]` (an alias
of `/cwd`). Only the user can type it: it is a slash command, and the agent cannot call it. The docs
don't say whether the move reloads the new repo's custom instructions and skills, so the user should
check before resuming.

## Another repo

`checkpoint handoff` prints the fresh session `copilot -C <repo-root> -i "<command> resume <slug>"` first, then
`/cd <repo-root>`, `/env` to check what is loaded, and the resume line. `/cd` is a user command. Nothing documented says it
re-reads AGENTS.md or skills; `/skills reload` reloads skills only. `/add-dir` is not a move.

## Another worktree of this repo

From 1.0.119 the agent can move its own session when the `sessionDirectoryTool` setting is on (off by default),
without reloading project configuration, so it then reads the folder's AGENTS.md. Otherwise `resume` prints the
fresh session. `/worktree` and `/move` make a new worktree, not an existing one.

## Resume marker

For the `resumed:` block: `harness` is `copilot`, and `session` is `$COPILOT_AGENT_SESSION_ID` (shell commands,
1.0.29 or later), else `unknown`. There is no process-id variable, so write no `pid` or `started`: liveness reads
as unknown.

**Current-session lookup: none reliable.** One process can switch sessions: `/clear`, `/new` and `/reset`
start a new conversation, and `/resume` switches to another session, while background sessions keep
running in that process. Each session's folder, `~/.copilot/session-state/<session-id>/` (under
`$COPILOT_HOME` when set), can hold an `inuse.<pid>.lock` naming the process that holds it. That maps a
process to every session it holds, not the one it runs now; a lock can outlive its process, and the
format is undocumented.

## Sources

- Command reference, `/cwd`/`/cd`, `/add-dir`, `/env`, `/skills reload`, `-C`, `-i`:
  https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-command-reference
- Invoking a skill by name in the prompt:
  https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills
- Changelog, 0.0.384, 1.0.11, 1.0.29, 1.0.65, 1.0.72, 1.0.81, 1.0.119:
  https://github.com/github/copilot-cli/blob/main/changelog.md
- Environment variables such as `COPILOT_HOME`, `/clear`/`/new`/`/reset`, `/resume`: the
  command reference above.
- Hook input carries `sessionId`: https://docs.github.com/en/copilot/reference/hooks-reference
- Background sessions keep running while you switch:
  https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/work-with-multiple-sessions
- `inuse.<pid>.lock`, undocumented: on this machine a session folder held `inuse.60666.lock` containing `60666`,
  and `ps -p 60666` found no such process, so the lock outlived it. Read in December 2026.
