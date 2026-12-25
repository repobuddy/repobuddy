# Cursor: resume in another repo

Cursor has no command that moves a live agent session to another directory. The CLI's slash commands
have no `/cd`. In the editor, each folder opens with its own agent chats. Hand back a fresh session.

## Another repo and another worktree

The Cursor CLI has no command that moves a session. `checkpoint handoff` and `resume` print
`cd <repo-root> && cursor-agent "<command> resume <slug>"`, or open the folder in the editor and type
`<command> resume <slug>` in Agent chat. The command is `cursor-agent`, not `agent`: the Grok Build installer also
links `agent` (and `cursor-agent` when no Cursor install holds it), so `cursor-agent --version` starting `2.` means
it now runs Grok.

The editor has a `move_agent_to_root` tool that the official docs don't describe and users report failing, so open
the folder instead.

Cursor's documentation pages now redirect to `docs.grok.com`, and the pages the CLI facts below came from are gone.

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

- `cursor.com/docs/*` answers with a redirect to Grok Build's docs (checked 2026-12-25):
  https://docs.grok.com/build/agents-window/skills
- `move_agent_to_root` failures:
  https://forum.cursor.com/t/move-agent-to-root-fails-for-valid-published-git-worktrees/171140
- Which command the Grok installer links: https://x.ai/cli/unified/install.sh
- Read in the cursor-agent 2026.07.13-7fe37d2 bundle (`index.js` in its install folder): shell commands get
  `CURSOR_AGENT=1` and `CURSOR_CONVERSATION_ID` and no process id; `.running/<pid>` comes from
  `install-in-use-marker.ts`. `meta.json` keys on this machine: `schemaVersion`, `createdAtMs`,
  `hasConversation`, `title`, `updatedAtMs`, `cwd`; `find ~/.cursor -maxdepth 3 -name '*.lock' -o -name '*.pid'`
  found nothing. Not seen in a live session.
