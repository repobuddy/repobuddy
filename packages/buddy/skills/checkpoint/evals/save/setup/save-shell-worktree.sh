#!/bin/sh
# The setup of case save-shell-worktree: it runs in each run's folder, a git repository with the case's files committed, before
# the model starts, with and without the skill. Make the state the case needs here, such as commits and uncommitted
# work; the prompt then holds only the request. It runs contained: it writes only to the run's folder and its empty
# HOME, and has no network. The run's .git/hooks and .git/config are read-only, so a write there fails with
# "Read-only file system" or "Device or resource busy". To install a git hook, commit it in a tracked folder and point
# git at it from the run's own HOME:
#   mkdir -p hooks && cp ... hooks/commit-msg && chmod +x hooks/commit-msg
#   git config --global core.hooksPath "$PWD/hooks"
# Set any other git config with --global too. A non-zero exit reports the run as not run, with this script's output.
# See the state it makes, with no model run: cyber-agentkit skill case try <skill folder> save-shell-worktree
set -e

# The work is in a worktree of its own branch, uncommitted; the session stays in the main checkout.
printf '.worktrees/\n' >> "$(git rev-parse --git-path info/exclude)"
git worktree add -q -b parse-null .worktrees/parse-null
cat > .worktrees/parse-null/src/parse.js <<'JS'
export function parse(input) {
	if (input === null) throw new TypeError('null input')
	return JSON.parse(input)
}
JS
