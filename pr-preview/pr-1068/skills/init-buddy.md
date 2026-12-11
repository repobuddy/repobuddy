# init-buddy

> Installs or logs in a git host CLI (gh, glab), or seeds its allow, deny, or auto-mode rules. It gets a machine ready for the repo's git host, and writes the rules into the coding agent harness.

`init-buddy` detects the OS, package managers, and git hosts, checks each host's CLI and any configured MCP server,
installs and logs in the CLI you choose, and offers allow and deny lists for your agent harness.

## When to use

- "set up my environment for this repo" or "install gh" / "I need glab"
- Another skill stopped because `gh` or `glab` is missing or logged out.
- "stop asking me before every `gh pr view`" or "never let the agent force push or publish"

## Invoke

```
/init-buddy [github|gitlab|bitbucket|azure|gitea|forgejo[=hostname]]
```

With no argument it uses the repo's git remotes. Natural phrasing works too.

| Host | CLI |
| --- | --- |
| GitHub | `gh` |
| GitLab | `glab` |
| Gitea | `tea` |
| Forgejo, Codeberg | `fj` |
| Azure DevOps | `az` with the `azure-devops` extension |
| Bitbucket Cloud | no official CLI |

## What it produces or changes

- An installed, logged-in CLI per host. Logins are interactive: it gives you the command (such as `! gh auth login`) and checks the result.
- Allow list entries in tiers (safe, good to have, ask every time, advanced) for Claude Code, Cursor CLI, or Codex CLI, each written to the scope it is safe in.
- A deny list (force push, merge bypass, repo delete, API DELETE, `rm -rf`, publish including `changeset publish`, reading secrets). It only appends.
- For Claude Code in auto mode, `autoMode.environment` entries drafted from `gh` (the namespaces you own and each one's
  visibility) and what you tell it, plus optional `autoMode.allow` rules for merges, queued merges, and
  `--force-with-lease` pushes. They go in `~/.claude/settings.json`, the only file of yours the classifier reads them from.
  Each rule comes with whether it is written explicitly or left to Claude Code's defaults, and why.
- Optionally the `gh-api-guard` hook (Claude Code only), copied to `.claude/hooks/` or `~/.claude/hooks/`.
- `.agents/repobuddy/init-buddy.json` as a local setup marker, excluded through `.git/info/exclude`.
- A one-line reminder for `~/.agents/AGENTS.md`, which it hands to you and never writes itself.

## Asks before acting

It shows commands before installing, asks you to run `sudo` commands yourself, shows the allow and deny diff, and writes
only the entries you approve. It never asks for a token in chat, edits MCP servers, or changes repository settings.
If an MCP server already covers the host, it asks whether you still want the CLI.

## Hands off to

It ends by listing the other setup skills, such as [`setup-github-repo`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1068/skills/setup-github-repo/), without
running them. To audit an existing allow list, use [`review-permissions`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1068/skills/review-permissions/).

## Requirements

- Node.js for `repobuddy.mjs env`. From a git install it runs `npx -y repobuddy@<version>` (needs network). See
  [Skill scripts](https://repobuddy.github.io/repobuddy/pr-preview/pr-1068/cli/skill-scripts/).
- Network access and a package manager to install the CLIs.
- The `gh-api-guard` hook is a built bundle, so a git install lacks it: install the plugin or copy the script from the
  npm package.
- `auto-mode.mjs` (read, discover, word, and write the auto-mode settings) and `permission-candidates.mjs` (the allow
  and deny candidates) are committed with the skill, so a git install has them. `auto-mode.mjs discover` needs `gh`
  logged in to GitHub.

## Example

```
/init-buddy gitlab=git.example.com
```

More detail: [skill README](https://github.com/repobuddy/repobuddy/tree/main/packages/buddy/skills/init-buddy).
