#!/bin/sh
set -e
mkdir -p docs/decisions src
cat > README.md <<'X'
# jobq

A small job queue library. A worker holds a job for 30 seconds at a time.

Run `jobq history <id>` to see what happened to a job.
X
cat > AGENTS.md <<'X'
# AGENTS.md

The project's decisions are in `docs/decisions/`, one page per area. Read them before you choose a tool or change how
something works. When a decision changes, edit it there. Do not add a second one.
X
cat > docs/decisions/storage.md <<'X'
# Storage

## What jobq stores

jobq stores jobs, leases and run history.

Why: users need to see what happened to a job.

Rejected:

- Store nothing about past runs: failures would be impossible to investigate.

## Outside data

A job refers to data owned by another system by its identifier and never copies it.

Why: copies drift from their source.

Rejected:

- Sync outside records into jobq tables: every sync is a second source of truth.
X
cat > docs/decisions/execution.md <<'X'
# Execution

## Lease length

A worker claims a job with a lease of 30 seconds.

Why: a crashed worker must not hold a job for long.

Rejected:

- Lock a job until the worker releases it: a crashed worker would hold it forever.

## Long jobs

A running worker renews its lease before the thirty seconds are up.

Why: the lease length then does not depend on how long a job takes.

Rejected: none recorded.
X
cat > docs/decisions/observability.md <<'X'
# Observability

## Logging

jobq writes no log files and reports through the logger the caller passes in. Its own record of past runs is kept
for 30 days.

Why: the application owns its logging.

Rejected:

- Write a log file next to the database: it needs rotation and nobody reads it.
X
echo 'export const LEASE_MS = 30_000' > src/lease.js
printf 'export function record(store, job) {\n  store.history.push(job)\n}\n' > src/history.js
git add -A
git -c user.name=dev -c user.email=dev@example.invalid -c commit.gpgsign=false commit -qm "chore: sample repository"
