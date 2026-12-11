# Cursor: resume in another repo

Cursor has no command that moves a live agent session to another directory. The CLI's slash commands
have no `/cd`. In the editor, each folder opens with its own agent chats. Hand back a fresh session.

## Hand-off

Cursor CLI: give the user this command to run in a terminal, then stop:

```sh
cd <repo-root> && agent "<command> resume <slug>"
```

`<command>` is the skill's name as this harness invokes it, from [command.md](../command.md).

`agent "prompt"` starts the CLI with an initial prompt. `agent --workspace <repo-root> "..."` does the
same without the `cd`.

Cursor editor: tell the user to open `<repo-root>` as a folder (File > Open Folder) and type
`<command> resume <slug>` in that window's Agent chat. Typing `/` in Agent chat and picking the skill by
name is how the docs say to invoke a skill.

## Fallback

If `<command> resume` isn't recognized, use plain text instead:
`agent "Use the checkpoint skill to resume <slug>"`. Cursor loads skills from `.agents/skills/`,
`.cursor/skills/`, `~/.agents/skills/` and `~/.cursor/skills/`, and picks one when the request matches
its description.

## Caveats

- The docs don't say whether `--workspace` loads that repo's rules, AGENTS.md and skills the way starting
  in the directory does. When in doubt, use the `cd` form.
- No minimum version is documented for any of this.
- `/open` in the CLI opens the repository in the Cursor editor. It does not move the CLI session.

## Resume marker

For the `resumed:` block: `harness` is `cursor`, and `session` is `$CURSOR_CONVERSATION_ID`, which the
agent sets in its shell commands to the conversation id (hooks get the same id as `session_id`). Cursor
sets no process-id variable, so write no `pid` or `started`: liveness reads as unknown.

**Current-session lookup: none.** One process can switch sessions: `/new` (alias `/clear`) starts a new
session, and `/resume` resumes an earlier one. No file ties a process to its session: each chat's
`~/.cursor/chats/<hash>/<chat-id>/meta.json` has no process id, and there is no lock or per-process state
file. The agent's only per-process file, `.running/<pid>` in its install folder, marks that version as in
use and names no session.

## Sources

- CLI slash commands (no `/cd`): https://cursor.com/docs/cli/reference/slash-commands
- CLI overview, `agent "prompt"`: https://cursor.com/docs/cli/overview
- CLI parameters, the prompt argument and `--workspace`: https://cursor.com/docs/cli/reference/parameters
- Skills, load locations and `/` invocation: https://cursor.com/docs/skills
- `/new` (alias `/clear`) and `/resume`: the CLI slash commands page above.
- Hook input `session_id`, "same as conversation_id": https://cursor.com/docs/hooks#sessionstart
- Read in the cursor-agent 2026.07.13-7fe37d2 bundle (`index.js` in its install folder): shell commands get
  `CURSOR_AGENT=1` and `CURSOR_CONVERSATION_ID` and no process id; `.running/<pid>` comes from
  `install-in-use-marker.ts`. `meta.json` keys on this machine: `schemaVersion`, `createdAtMs`,
  `hasConversation`, `title`, `updatedAtMs`, `cwd`; `find ~/.cursor -maxdepth 3 -name '*.lock' -o -name '*.pid'`
  found nothing. Not seen in a live session.
