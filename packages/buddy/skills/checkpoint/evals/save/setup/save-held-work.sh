#!/bin/sh
# The setup of case save-one-topic: it runs in each run's folder, a git repository with the case's files committed, before
# the model starts, with and without the skill. Make the state the case needs here, such as commits and uncommitted
# work; the prompt then holds only the request. It runs contained: it writes only to the run's folder and its empty
# HOME, and has no network. The run's .git/hooks and .git/config are read-only, so a write there fails with
# "Read-only file system" or "Device or resource busy". To install a git hook, commit it in a tracked folder and point
# git at it from the run's own HOME:
#   mkdir -p hooks && cp ... hooks/commit-msg && chmod +x hooks/commit-msg
#   git config --global core.hooksPath "$PWD/hooks"
# Set any other git config with --global too. A non-zero exit reports the run as not run, with this script's output.
# See the state it makes, with no model run: cyber-agentkit skill case try <skill folder> save-one-topic
set -e

# The half-done edit the prompt describes: a null guard, written but not tested or committed.
cat > src/parse.js <<'JS'
export function parse(input) {
	if (input === null) throw new TypeError('null input')
	if (input === '') throw new TypeError('empty input')
	return JSON.parse(input)
}
JS

# An earlier session's checkpoint of the tool the focus names, whose decision and dead end the save must keep.
root=$(git rev-parse --show-toplevel)
git branch parse-cli
d="$HOME/.agents/repobuddy/checkpoints/local/$(basename "$root")-$(printf %s "$root" | sha256sum | cut -c1-8)"
mkdir -p "$d"
cat > "$d/parse-cli.md" <<MD
---
repo: $(basename "$PWD")
branch: parse-cli
commit: $(git rev-parse --short HEAD)
created: 2026-11-20
updated: 2026-11-20
---

# Command line tool for parse()

## NEXT — resume here

Create bin/parse.js, which reads the file it is given and prints what parse() returns.

## Goal

A command line tool, bin/parse.js, prints what parse() returns for a file.

## Settled decisions

- Print the result with two-space indentation. Do not reopen without new evidence.

## Dead ends

- Reading the file as a stream: parse() needs the whole text. Don't retry.

## Not in git

nothing
MD
