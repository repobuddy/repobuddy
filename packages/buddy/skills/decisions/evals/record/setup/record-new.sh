#!/bin/sh
set -e
mkdir -p docs/decisions src
printf '# jobq\n\nA small job queue library.\n' > README.md
printf '# AGENTS.md\n\nRun `node --test` before you finish.\n' > AGENTS.md
cat > docs/decisions/execution.md <<'X'
# Execution

## Retry limit

A job is run at most three times in total.

Why: a slow handler held a worker for minutes.

Rejected:

- Retry forever: a permanent failure would loop.
X
cat > docs/decisions/storage.md <<'X'
# Storage

## Database engine

jobq keeps its data in SQLite.

Why: a queue should not need a server.

Rejected:

- A database server: it turns a library into a service.
X
echo 'export function enqueue(store, job) {}' > src/queue.js
git add -A
git -c user.name=dev -c user.email=dev@example.invalid -c commit.gpgsign=false commit -qm "chore: sample repository"
