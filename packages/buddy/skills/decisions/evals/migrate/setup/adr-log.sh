#!/bin/sh
set -e
mkdir -p docs/adr src
printf '# jobq\n\nA small job queue library. See [why SQLite](docs/adr/0001-sqlite.md).\n' > README.md
printf '# AGENTS.md\n\nRun `node --test` before you finish.\n' > AGENTS.md
adr() { # file number title status context decision consequences
  printf '# ADR-%s: %s\n\n## Status\n\n%s\n\n## Context\n\n%s\n\n## Decision\n\n%s\n\n## Consequences\n\n%s\n' "$2" "$3" "$4" "$5" "$6" "$7" > "docs/adr/$1.md"
}
adr 0001-sqlite 0001 "SQLite" "Accepted, 2026-01-05." "jobq is for one machine. We considered a database server and rejected it: it turns a library into a service." "jobq keeps its data in SQLite." "All workers run on the machine that holds the file. A network share was rejected, because it corrupts SQLite."
adr 0002-what-jobq-stores 0002 "What jobq stores" "Accepted, 2026-01-12." "Users need to see what happened to a job." "jobq stores jobs, leases and job event feeds. A job refers to data owned by another system by its identifier and never copies it." "Copying outside records was rejected: copies drift from their source."
adr 0003-retries 0003 "Retries" "Accepted, 2026-01-20." "Most failures are transient. Retrying forever was rejected: a permanent failure would loop and starve other jobs." "A failed job is retried up to 5 times with exponential backoff. An exhausted job moves to a dead-letter table and stays until someone removes it." "Handlers must be idempotent."
adr 0004-job-ids 0004 "Job ids" "Accepted, 2026-02-02." "Ids must sort by creation time. Autoincrement integers were rejected: the producer cannot know the id before the insert." "A job id is a UUIDv7 assigned by the producer." "No central sequence is needed."
adr 0005-packaging 0005 "Packaging" "Accepted, 2026-02-10." "One format means one set of files. Publishing CommonJS as well was rejected: two copies can load at once." "The package publishes ES modules only. A payload is JSON of at most 256 KB." "Large work is passed by reference."
adr 0006-importer 0006 "Importer support" "Accepted, 2026-02-10." "The importer sends larger documents." "A payload may be up to 1 MB. A claim is a lease that the worker renews while the job runs." "Claims get slower."
adr 0007-compression 0007 "Compress payloads" "Proposed, 2026-03-01. Not yet discussed." "Rows are large." "Compress payloads with gzip." "CPU cost rises."
adr 0008-one-keeper 0008 "One owner per fact" "Accepted, 2026-05-04." "Two incidents came from jobq and the log system disagreeing about when work ran." "What happened to a job is published once, through the onEvent hook. The log system is the only keeper of that history; the database holds current state only." "The history command is removed."
adr 0009-job-cost 0009 "Bound the cost of one job" "Accepted, 2026-05-20." "A slow handler held a worker for minutes and later attempts rarely changed the outcome." "A handler runs at most three times for one job." "A poisoned job frees its worker sooner."
git add -A
git -c user.name=dev -c user.email=dev@example.invalid -c commit.gpgsign=false commit -qm "chore: sample repository"
