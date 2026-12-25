# Grok Build: resume in another folder

No documented command moves a live Grok session to another folder, and its source's `/cd` only sets where new
agents start. `checkpoint handoff` and `resume` print `grok --cwd <repo-root> "<command> resume <slug>"`, which
starts a fresh session there with that prompt. `/fork --worktree` branches into a new worktree, not an existing one.

A skill is invoked as `/<skill-name>`, with `/plugin:name` when names clash. `<command>` comes from
[command.md](../command.md).

## Resume marker

For the `resumed:` block: `harness` is `grok`, and `session` is `$GROK_SESSION_ID` when the shell has it, else
`unknown`. The docs give that variable to hooks only; the source also sets it for the agent's tools, unverified on
the current CLI. Write no `pid` or `started`: liveness reads as unknown.

## Sources

- CLI reference, `--cwd` and the prompt: https://docs.grok.com/build/cli/reference
- Skills and `/` invocation: https://docs.grok.com/build/modes-and-commands
- Source, `/cd` and the tool environment (snapshot of 2026-09-29): https://github.com/xai-org/grok-build
