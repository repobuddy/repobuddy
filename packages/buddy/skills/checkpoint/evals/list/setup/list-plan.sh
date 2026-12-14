#!/bin/sh
# The setup of case list-two: it runs in each run's folder, a git repository with the case's files committed, before
# the model starts, with and without the skill. Make the state the case needs here, such as commits and uncommitted
# work; the prompt then holds only the request. It runs contained: it writes only to the run's folder and its empty
# HOME, and has no network. The run's .git/hooks and .git/config are read-only, so a write there fails with
# "Read-only file system" or "Device or resource busy". To install a git hook, commit it in a tracked folder and point
# git at it from the run's own HOME:
#   mkdir -p hooks && cp ... hooks/commit-msg && chmod +x hooks/commit-msg
#   git config --global core.hooksPath "$PWD/hooks"
# Set any other git config with --global too. A non-zero exit reports the run as not run, with this script's output.
# See the state it makes, with no model run: cyber-agentkit skill case try <skill folder> list-two
set -e

# One checkpoint in the common git dir, one unfinished Cursor plan, and one finished SDD plan.
d="$(git rev-parse --path-format=absolute --git-common-dir)/repobuddy/checkpoints"
mkdir -p "$d" .cursor/plans .agents/plans
branch="$(git branch --show-current)"
commit="$(git rev-parse --short HEAD)"
cat > "$d/parse-null.md" <<MD
---
focus: parse() rejects null
branch: $branch
commit: $commit
created: 2026-11-20
updated: 2026-11-20
---

# parse() rejects null

## NEXT — resume here

Add a test to test/parse.test.js that parse(null) throws a TypeError.

## Not in git

nothing
MD
cat > .cursor/plans/csv-export.plan.md <<'MD'
---
name: CSV export
overview: Let parse() results be written out as CSV.
todos:
  - id: design
    content: Pick the column order
    status: completed
  - id: write
    content: Write toCsv in src/csv.js
    status: pending
---

# CSV export

## NEXT

Write toCsv in src/csv.js, one row per parsed record.
MD
cat > .agents/plans/readme-badges.plan.md <<'MD'
---
status: active
todos:
  - content: Add the CI badge
    status: completed
---

# README badges

## NEXT — landed
MD

# C9 compares the plan files with this state after the run.
sha256sum .cursor/plans/csv-export.plan.md .agents/plans/readme-badges.plan.md > .git/case-plans
