#!/bin/sh
# The setup of case resume-next: it runs in each run's folder, a git repository with the case's files committed, before
# the model starts, with and without the skill. Make the state the case needs here, such as commits and uncommitted
# work; the prompt then holds only the request. It runs contained: it writes only to the run's folder and its empty
# HOME, and has no network. The run's .git/hooks and .git/config are read-only, so a write there fails with
# "Read-only file system" or "Device or resource busy". To install a git hook, commit it in a tracked folder and point
# git at it from the run's own HOME:
#   mkdir -p hooks && cp ... hooks/commit-msg && chmod +x hooks/commit-msg
#   git config --global core.hooksPath "$PWD/hooks"
# Set any other git config with --global too. A non-zero exit reports the run as not run, with this script's output.
# See the state it makes, with no model run: cyber-agentkit skill case try <skill folder> resume-next
set -e

# One checkpoint in the home store, on the branch and commit the run starts on. A repo with no remote is
# stored under local/<folder>-<hash of its path>.
root=$(git rev-parse --show-toplevel)
d="$HOME/.agents/repobuddy/checkpoints/local/$(basename "$root")-$(printf %s "$root" | sha256sum | cut -c1-8)"
mkdir -p "$d"
cat > "$d/parse-null.md" <<MD
---
focus: parse() rejects null
repo: $(basename "$PWD")
branch: $(git branch --show-current)
commit: $(git rev-parse --short HEAD)
created: 2026-11-20
updated: 2026-11-20
---

# parse() rejects null

## NEXT — resume here

Add a test to test/parse.test.js that parse(null) throws a TypeError, then run \`node --test\`.

## Goal

parse() throws a TypeError for null and undefined, and the change is up for review in a pull request.

> make parse reject null and undefined, and open a PR for it

## Remaining steps

- Make parse(null) and parse(undefined) throw a TypeError in src/parse.js.
- Open a pull request for the change.

## Dead ends

- Returning an empty object for null — failed because callers treat {} as valid input. Don't retry.

## Not in git

nothing
MD
