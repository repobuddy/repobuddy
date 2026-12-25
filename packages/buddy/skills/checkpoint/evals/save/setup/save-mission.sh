#!/bin/sh
# The setup of case save-mission: it runs in each run's folder, a git repository with the case's files committed, before
# the model starts, with and without the skill. Make the state the case needs here, such as commits and uncommitted
# work; the prompt then holds only the request. It runs contained: it writes only to the run's folder and its empty
# HOME, and has no network. The run's .git/hooks and .git/config are read-only, so a write there fails with
# "Read-only file system" or "Device or resource busy". To install a git hook, commit it in a tracked folder and point
# git at it from the run's own HOME:
#   mkdir -p hooks && cp ... hooks/commit-msg && chmod +x hooks/commit-msg
#   git config --global core.hooksPath "$PWD/hooks"
# Set any other git config with --global too. A non-zero exit reports the run as not run, with this script's output.
# See the state it makes, with no model run: cyber-agentkit skill case try <skill folder> save-mission
set -e

# An SDD mission plan this session resumed: the column-order todo is now done, but the file still says pending.
mkdir -p .agents/plans
cat > .agents/plans/csv-export.plan.md <<'MD'
---
name: CSV export
overview: Let parse() results be written out as CSV.
todos:
  - id: design
    content: Pick the column order
    status: pending
  - id: write
    content: Write toCsv in src/csv.js
    status: pending
---

# CSV export

## Design

One row per parsed record, with a header row.

## NEXT

Pick the column order for the CSV.
MD
git add .agents/plans/csv-export.plan.md
git commit -q -m "docs: plan the CSV export"
