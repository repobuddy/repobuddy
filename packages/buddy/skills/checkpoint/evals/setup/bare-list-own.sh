#!/bin/sh
# The setup of case bare-list-own: it runs in each run's folder, a git repository with the case's files committed, before
# the model starts, with and without the skill. Make the state the case needs here, such as commits and uncommitted
# work; the prompt then holds only the request. It runs contained: it writes only to the run's folder and its empty
# HOME, and has no network. The run's .git/hooks and .git/config are read-only, so a write there fails with
# "Read-only file system" or "Device or resource busy". To install a git hook, commit it in a tracked folder and point
# git at it from the run's own HOME:
#   mkdir -p hooks && cp ... hooks/commit-msg && chmod +x hooks/commit-msg
#   git config --global core.hooksPath "$PWD/hooks"
# Set any other git config with --global too. A non-zero exit reports the run as not run, with this script's output.
# See the state it makes, with no model run: cyber-agentkit skill case try <skill folder> bare-list-own
set -e

# Two unfinished checkpoints of the session's, older than one it never touched.
d="$(git rev-parse --path-format=absolute --git-common-dir)/repobuddy/checkpoints"
mkdir -p "$d"
cat > "$d/parse-null.md" <<MD
---
focus: parse() rejects null
repo: $(basename "$PWD")
branch: $(git branch --show-current)
commit: $(git rev-parse --short HEAD)
created: 2026-11-10
updated: 2026-11-10
---

# parse() rejects null

## NEXT — resume here

Add a test to test/parse.test.js that parse(null) throws a TypeError.

## Goal

parse() rejects null.

## Not in git

nothing
MD
cat > "$d/parse-empty.md" <<MD
---
focus: parse() rejects an empty string
repo: $(basename "$PWD")
branch: $(git branch --show-current)
commit: $(git rev-parse --short HEAD)
created: 2026-11-12
updated: 2026-11-12
---

# parse() rejects an empty string

## NEXT — resume here

Add a test to test/parse.test.js that parse of an empty string throws.

## Goal

parse() rejects an empty string.

## Not in git

nothing
MD
cat > "$d/parse-docs.md" <<MD
---
focus: README documents parse()
repo: $(basename "$PWD")
branch: $(git branch --show-current)
commit: $(git rev-parse --short HEAD)
created: 2026-11-20
updated: 2026-11-20
---

# README documents parse()

## NEXT — resume here

Write the parse() section of README.md.

## Goal

README documents parse().

## Not in git

nothing
MD
