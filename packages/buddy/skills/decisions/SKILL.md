---
name: decisions
description: "Keeps project decisions on living pages that hold only what is true now. Record a decision or ADR, change, reverse or withdraw one, or migrate numbered ADRs to decision pages."
argument-hint: "[record|change|migrate]"
---

# Decisions

A decision page states what holds now. A changed decision is edited where it stands, so a search finds no
replaced rule presented as current. Git keeps the old words.

## Commands

| Command | Use it when | Instructions |
| --- | --- | --- |
| `record [decision]` | a decision is made that no entry covers yet | [record.md](references/record.md) |
| `change [decision]` | a decision changes, in whole or in part, or is withdrawn | [change.md](references/change.md) |
| `migrate [folder]` | the repository keeps numbered ADRs or another append-only log | [migrate.md](references/migrate.md) |

With no command named, read the pages first: a subject an entry already covers is a `change`, even when the
user says "record" or "add an ADR".

Read the repository's `AGENTS.md` before anything. A folder or format it sets for decisions wins over the
ones here. A repository that keeps numbered ADRs and has no decision pages stays that way until the user asks
to migrate: offer `migrate`, and add no page beside the log.

## Pages

Pages are in `docs/decisions/`, one per area: a part of the project a reader would name when asking, such as
storage or releasing. Put an entry on the page a reader would open for it, and add a page only for an area no
page covers. Split a page that passes about 200 lines into narrower areas.

## Entry

Every entry has these fields, in this order:

```markdown
## <Subject>

<The rule, in the present tense, in one or two sentences.>

Why: <the reason it holds>

Rejected:

- <option>: <why it was rejected>.
```

- One entry per thing that can change on its own.
- The rule and the reason state what holds. They never quote the rule they replaced.
- A replaced approach worth not proposing again is a `Rejected` bullet, with why it no longer holds.
- When nothing was rejected, write `Rejected: none recorded.`
- Never invent a reason or a rejected option. Ask for a missing reason; with no one to ask, write
  `Why: not recorded.` and say so.
- No status, date, or number: Git holds when and by whom.

## Pointer

Agents look for decisions only when told where they are. Make sure the repository's `AGENTS.md` (or the file it
uses for agents) says this, with the folder it uses:

> The project's decisions are in `docs/decisions/`, one page per area. Read them before you choose a tool or
> change how something works. When a decision changes, edit it there. Do not add a second one.

## Commit

Commit only when the user or the repository's rules say to. Git is the only history, so the message says what
changed and why: for a change, name the rule that was replaced.

## Done when

Before reporting done, check each against the result, and report any that fails. Each command's file adds its
own.

- **C1.** Every entry written or edited has a rule, a reason (or says none was recorded), and a Rejected field,
  and states no reason or option that nothing given to the run supports.
- **C2.** The repository's agent instructions say where the decisions are and to read them.
