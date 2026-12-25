# Gemini CLI: resume in another repo

Gemini CLI has no command that moves a live session to another directory. Its built-in commands have
no `/cd`. Hand back a fresh session.

## Another repo and another worktree

No command moves a session. `checkpoint handoff` and `resume` print
`cd <repo-root> && gemini -i "Use the checkpoint skill to resume <slug>"`: `-i` runs the prompt and stays
interactive, there is no working-directory flag, and a skill is picked by the model, so the prompt names it. If it
doesn't activate, check `/skills list`. `/directory add` is not a move: instructions and skills stay the launch
directory's.

The project's README says free and Google AI Pro and Ultra users moved to Antigravity CLI (`agy`) on 2026-06-18;
Gemini CLI is now for enterprise and paid API keys. These notes don't cover `agy`.

## Resume marker

For the `resumed:` block: `harness` is `gemini`. Gemini CLI gives the agent's shell commands no session id
or process id: it adds only `GEMINI_CLI=1` and `GEMINI_CLI_IN_SHELL=1`. The session id reaches hooks, as
`$GEMINI_SESSION_ID` and as `session_id` in their input. Pass `--session unknown` when the id is not known, and no
`pid` or `started`: liveness reads as unknown.

**Current-session lookup: none.** One process can switch sessions: `/clear` (alias `/new`) starts a new
session in place, and `/resume` and `/chat resume` load another. No file ties a process to its session:
the chat files under `~/.gemini/tmp/<project>/chats/` record `sessionId` but no process id, and there is no
lock or per-process state file.

## Sources

- Commands reference (no `/cd`; `/directory add`): https://geminicli.com/docs/reference/commands/
- CLI reference, `-i`/`--prompt-interactive`, `--include-directories`:
  https://geminicli.com/docs/cli/cli-reference/
- Configuration, `context.loadMemoryFromIncludeDirectories`:
  https://github.com/google-gemini/gemini-cli/blob/main/docs/reference/configuration.md
- Skills, model activation and `/skills list`: https://geminicli.com/docs/cli/skills/
- Antigravity CLI notice: https://github.com/google-gemini/gemini-cli#readme
- Hook input `session_id` ("Unique ID for the current session"):
  https://github.com/google-gemini/gemini-cli/blob/main/docs/hooks/reference.md
- Read in the `@google/gemini-cli` 0.73.0 npm bundle (`npm pack`, not run): the shell tool's environment adds
  `GEMINI_CLI` and `GEMINI_CLI_IN_SHELL` and no session or process id; hooks get `GEMINI_SESSION_ID`; `/clear`
  calls `resetNewSessionState` with a new id in the same process, and `/resume` calls `setSessionId`; the chat
  file's first record carries `sessionId`, `projectHash`, `startTime`, `lastUpdated`, `kind` and `directories`,
  and no process id.
