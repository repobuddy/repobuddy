# Codex CLI: resume in another repo

Recent Codex CLI (0.150.0 or later) can move an idle session to another directory with the built-in
`/cd [path]`. Only the user can type it: it is a slash command, and the agent cannot call it. The command
is in Codex's source and merged pull request, not yet in the published docs.

## Hand-off

Give the user these two lines to type in this session once the current turn has finished, then stop:

```
/cd <repo-root>
<command> resume <slug>
```

`<command>` is the skill's name as this harness invokes it, from [command.md](../command.md).

`/cd` keeps the conversation history. It reloads the destination's project configuration,
instructions, permissions, keybindings, file search and hooks before the session continues there.
`$` followed by a skill name mentions the skill.

## Fallback

When `/cd` is missing (older Codex) or refuses the move, start a fresh session in the repo:

```sh
codex -C <repo-root> '<command> resume <slug>'
```

`--cd`/`-C` sets the working directory before the agent starts. The optional prompt starts the session
with that text. Keep the single quotes so the shell doesn't expand the `$` mention. If the mention
isn't picked up, use plain text instead: `"Use the checkpoint skill to resume <slug>"`.

## Caveats

- **The previous repo's conversation stays in context** after `/cd`. Suggest the fresh session when that
  conversation is long or unrelated.
- `/cd` refuses to move when the session has active or queued work, background terminals, a remote
  environment, an untrusted destination or an incompatible permission profile. An untrusted repo
  therefore needs the fresh session.
- `/cd` is in tag `rust-v0.150.0` and later, and not in `rust-v0.149.2`. No release note states a
  minimum version.
- `--add-dir` is not a move. It grants write access to another directory alongside the main workspace,
  and nothing in the docs says it loads that directory's AGENTS.md.

## Resume marker

For the `resumed:` block: `harness` is `codex`, and `session` is `$CODEX_THREAD_ID`, which Codex sets in
each shell command it runs to the current thread's id. Codex sets no process-id variable, so write no
`pid` or `started`: liveness reads as unknown.

**Current-session lookup: none reliable.** One process can switch sessions: `/new` and `/clear` start a
new chat, and `/resume` opens a saved one. The only record that ties a process to a thread is the log
table in `~/.codex/logs_2.sqlite`, whose `process_uuid` is `pid:<pid>:<uuid>` beside a `thread_id`. It gives
the thread that process logged last, which may be a subagent's, and only while logs are written; the
`threads` table in `state_5.sqlite` has no process column. Neither says which session a process runs now.

## Sources

- Pull request "Add working-directory commands to the TUI" (merged 2026-08-16):
  https://github.com/openai/codex/pull/38894
- Slash command source (`Cd`: "change the current working directory"):
  https://github.com/openai/codex/blob/rust-v0.150.0/codex-rs/tui/src/slash_command.rs
- CLI reference, `--cd`/`-C`, the prompt argument and `--add-dir`:
  https://learn.chatgpt.com/docs/developer-commands?surface=cli
- Skills, the `$` mention: https://learn.chatgpt.com/docs/build-skills
- `CODEX_THREAD_ID`, set in the shell environment of each command (`CODEX_THREAD_ID_ENV_VAR`, lines 7 and 174):
  https://github.com/openai/codex/blob/69b1622a393ca00ab1ffdd8f7b6a994798d9b576/codex-rs/protocol/src/shell_environment.rs
- `/new`, `/resume`, `/clear` (lines 100-109):
  https://github.com/openai/codex/blob/69b1622a393ca00ab1ffdd8f7b6a994798d9b576/codex-rs/tui/src/slash_command.rs
- The log table's `process_uuid`, `pid:{pid}:{process_uuid}` (line 499):
  https://github.com/openai/codex/blob/69b1622a393ca00ab1ffdd8f7b6a994798d9b576/codex-rs/state/src/log_db.rs
- No process column in `threads`: `sqlite3 ~/.codex/state_5.sqlite 'pragma table_info(threads)'` lists `id`,
  `rollout_path`, `cwd`, `updated_at` and others, none for a process. No process-id variable: a code search of
  openai/codex for `CODEX_PID` finds nothing.
