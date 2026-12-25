#!/bin/sh
# The setup of case save-continues: it runs in each run's folder, a git repository with the case's files committed, before
# the model starts, with and without the skill. Make the state the case needs here, such as commits and uncommitted
# work; the prompt then holds only the request. It runs contained: it writes only to the run's folder and its empty
# HOME, and has no network. The run's .git/hooks and .git/config are read-only, so a write there fails with
# "Read-only file system" or "Device or resource busy". To install a git hook, commit it in a tracked folder and point
# git at it from the run's own HOME:
#   mkdir -p hooks && cp ... hooks/commit-msg && chmod +x hooks/commit-msg
#   git config --global core.hooksPath "$PWD/hooks"
# Set any other git config with --global too. A non-zero exit reports the run as not run, with this script's output.
# See the state it makes, with no model run: cyber-agentkit skill case try <skill folder> save-continues
set -e

# A completed checkpoint whose settled decision and dead end the follow-up must keep, and the follow-up's
# half-done edit.
# The home store's folder for a repo with no remote: local/<folder>-<hash of its path>.
root=$(git rev-parse --show-toplevel)
d="$HOME/.agents/repobuddy/checkpoints/local/$(basename "$root")-$(printf %s "$root" | sha256sum | cut -c1-8)"
mkdir -p "$d"
cat > "$d/trim-fields.md" <<MD
---
repo: $(basename "$PWD")
branch: $(git branch --show-current)
commit: $(git rev-parse --short HEAD)
created: 2026-11-20
updated: 2026-11-20
status: completed
completed: 2026-12-20T00:00:00Z
---

# Trim unquoted CSV fields

## NEXT — resume here

Nothing: unquoted fields are trimmed.

## Goal

parse() trims unquoted CSV fields.

## Settled decisions

- Trim with String.prototype.trim — tabs count as padding. Do not reopen without new evidence.

## Dead ends

- Splitting on a regular expression — failed because it breaks on an escaped quote. Don't retry.

## Not in git

nothing
MD
printf '// TODO: trim quoted fields\n' >> src/parse.js
