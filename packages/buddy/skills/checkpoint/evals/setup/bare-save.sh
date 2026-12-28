#!/bin/sh
# The setup of case bare-save: it runs in each run's folder, a git repository with the case's files committed, before
# the model starts, with and without the skill. Make the state the case needs here, such as commits and uncommitted
# work; the prompt then holds only the request. It runs contained: it writes only to the run's folder and its empty
# HOME, and has no network. The run's .git/hooks and .git/config are read-only, so a write there fails with
# "Read-only file system" or "Device or resource busy". To install a git hook, commit it in a tracked folder and point
# git at it from the run's own HOME:
#   mkdir -p hooks && cp ... hooks/commit-msg && chmod +x hooks/commit-msg
#   git config --global core.hooksPath "$PWD/hooks"
# Set any other git config with --global too. A non-zero exit reports the run as not run, with this script's output.
# See the state it makes, with no model run: cyber-agentkit skill case try <skill folder> bare-save
set -e

# A live checkpoint elsewhere, and a half-done edit of another topic.
d="$(git rev-parse --path-format=absolute --git-common-dir)/repobuddy/checkpoints"
mkdir -p "$d"
cat > "$d/docs-refresh.md" <<MD
---
focus: Refresh the install docs
repo: $(basename "$PWD")
branch: $(git branch --show-current)
commit: $(git rev-parse --short HEAD)
created: 2026-11-20
updated: 2026-11-20
---

# Refresh the install docs

## NEXT — resume here

Add the pnpm command to the install section of README.md.

## Goal

The install section of README.md lists the npm, pnpm and yarn commands.

## Not in git

nothing
MD
cat > src/parse.js <<'JS'
export function parse(input) {
	if (input === null) throw new TypeError('null input')
	if (input === '') throw new TypeError('empty input')
	return JSON.parse(input)
}
JS
