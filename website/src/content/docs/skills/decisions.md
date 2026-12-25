---
title: decisions
description: Keeps project decisions on living pages that hold only what is true now. It records a decision, changes or withdraws one in place, and migrates numbered ADRs.
---

`decisions` keeps one page per area in `docs/decisions/`, with one entry per decision that still holds: the rule, why,
and what was rejected. A changed decision is edited where it stands, so an agent that searches the repository does not
find a replaced rule presented as current. Git keeps the old words.

## When to use

- "record this decision", or "write an ADR for this"
- "we changed our mind": part or all of an earlier decision no longer holds
- "move our ADRs to decision pages"

A repository that keeps numbered ADRs is left as it is until you ask to migrate it.

## Invoke

```
/decisions [record|change|migrate]
```

Or ask in plain words.

## An entry

```markdown
## Lease length

A worker claims a job with a lease of 60 seconds.

Why: garbage collection pauses on busy hosts let leases expire, and jobs ran twice.

Rejected:

- Keep 30 seconds and renew more often: a paused process cannot renew at all.
```

The skill also makes sure `AGENTS.md` tells agents where the pages are and to read them.

## What it does

| Command | Result |
|---|---|
| `record` | A new entry on the page for its area. A subject that an entry already covers is changed instead. |
| `change` | Every entry the change makes outdated is edited in place, on every page. Outdated statements elsewhere in the repository are fixed or reported. |
| `migrate` | Pages built from the numbered records, with replaced rules left out and unsettled ones marked, and a report of both. It deletes no record without your yes. |

While the old records stay, a search still finds the replaced text in them.

## Why pages and not numbered records

A numbered record is kept as written, so a replaced rule stays in the repository with nothing on its line to say so.
In a test on a sample repository, agents reading living pages saw far less replaced text than agents reading numbered
records. The test, its counts and its limits are on
[repobuddy#1090](https://github.com/repobuddy/repobuddy/issues/1090#issuecomment-8058338809).
