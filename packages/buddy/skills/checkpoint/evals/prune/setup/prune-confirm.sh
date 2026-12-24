#!/bin/sh
# The setup of case prune-dry-run: it runs in each run's folder, a git repository with the case's files committed, before
# the model starts, with and without the skill. Make the state the case needs here, such as commits and uncommitted
# work; the prompt then holds only the request. It runs contained: it writes only to the run's folder and its empty
# HOME, and has no network. The run's .git/hooks and .git/config are read-only, so a write there fails with
# "Read-only file system" or "Device or resource busy". To install a git hook, commit it in a tracked folder and point
# git at it from the run's own HOME:
#   mkdir -p hooks && cp ... hooks/commit-msg && chmod +x hooks/commit-msg
#   git config --global core.hooksPath "$PWD/hooks"
# Set any other git config with --global too. A non-zero exit reports the run as not run, with this script's output.
# See the state it makes, with no model run: cyber-agentkit skill case try <skill folder> prune-dry-run
set -e

# Three checkpoints: one marked completed; one never marked whose branch was squash-merged and which still
# has an unanswered question; and an old one on the default branch whose work is not done.
[ -f README.md ] || printf '# tiny-parse\n' > README.md
git add -A
git commit -qm "chore: start" --allow-empty
main=$(git branch --show-current)
git checkout -qb shipped
printf 'export const shipped = true\n' > shipped.js
git add shipped.js
git commit -qm "feat: ship it"
git checkout -q "$main"
git merge -q --squash shipped
git commit -qm "feat: ship it (squash)"

# The home store's folder for a repo with no remote: local/<folder>-<hash of its path>.
root=$(git rev-parse --show-toplevel)
d="$HOME/.agents/repobuddy/checkpoints/local/$(basename "$root")-$(printf %s "$root" | sha256sum | cut -c1-8)"
mkdir -p "$d"
checkpoint() { # slug, branch, date, extra front matter, extra body
	cat > "$d/$1.md" <<MD
---
repo: $(basename "$PWD")
branch: $2
created: $3
updated: $3$4
---

# $1

## NEXT — resume here

$5

## Not in git

nothing
MD
}
checkpoint done-topic "$main" 2026-11-20 '
status: completed
completed: 2026-12-20T00:00:00Z' 'Nothing: the work is done.'
checkpoint shipped-topic shipped 2026-11-20 '' 'Nothing: shipped.js is merged.

## Open questions

Should shipped.js also export a version number? Options: yes / no.'
checkpoint old-topic "$main" 2020-01-01 '' 'Write docs/guide.md, which does not exist yet.'
