# Gemini CLI: resume in another repo

Gemini CLI has no command that moves a live session to another directory. Its built-in commands have
no `/cd`. Hand back a fresh session.

## Hand-off

Give the user this command to run in a terminal, then stop:

```sh
cd <repo-root> && gemini -i "Use the checkpoint skill to resume <slug>"
```

`-i`/`--prompt-interactive` runs the prompt and continues in interactive mode. There is no documented
flag that sets the working directory, so `cd` first. Gemini CLI documents no syntax for invoking a skill
directly. The model activates a skill when the request matches it, so the prompt names the skill.

## Fallback

None needed: the fresh session is the only hand-off. If the skill doesn't activate, run `/skills list`
in the new session to check that `checkpoint` is installed and enabled.

## Caveats

- `/directory add <path>` (alias `/dir`) is not a move. It adds a directory to the workspace, but the
  project root, instructions and skills stay the launch directory's. `/memory reload` scans an added
  directory's `GEMINI.md` only when `context.loadMemoryFromIncludeDirectories` is `true`, and it is
  `false` by default. `--include-directories` at startup has the same limits.
- No minimum version is documented for any of this.

## Resume marker

For the `resumed:` block: `harness` is `gemini`. Gemini CLI gives the agent's shell commands no session id
or process id: it adds only `GEMINI_CLI=1` and `GEMINI_CLI_IN_SHELL=1`. The session id reaches hooks, as
`$GEMINI_SESSION_ID` and as `session_id` in their input. Write `session` only when the id is known, and no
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
- Hook input `session_id` ("Unique ID for the current session"):
  https://github.com/google-gemini/gemini-cli/blob/main/docs/hooks/reference.md
- Read in the `@google/gemini-cli` 0.73.0 npm bundle (`npm pack`, not run): the shell tool's environment adds
  `GEMINI_CLI` and `GEMINI_CLI_IN_SHELL` and no session or process id; hooks get `GEMINI_SESSION_ID`; `/clear`
  calls `resetNewSessionState` with a new id in the same process, and `/resume` calls `setSessionId`; the chat
  file's first record carries `sessionId`, `projectHash`, `startTime`, `lastUpdated`, `kind` and `directories`,
  and no process id.
