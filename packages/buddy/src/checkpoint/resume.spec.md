---
tests:
  - resume.spec.ts
  - answer.spec.ts
metadata:
  ail: "1.0"
  ail.implements.checkpoint: ../../.agents/spec/checkpoint/spec.md
  ail.imports.resume: ./resume.ts
  ail.imports.pick: ./pick.ts
  ail.imports.handoff: ./handoff.ts
---

# resume: pick one checkpoint, check it against the checkout, and answer one verdict

## Intent

Picks the checkpoint a name means, or the only unfinished one, runs the checks in order, answers the first finding's verdict with what to ask or carry out, and marks the file resumed only on `continue`.

## Decision graph

```mermaid
flowchart TD
  P([call])
  P -->|E1: no checkpoint| o1[holds]
  P -->|E2: a stop| o2[holds]
  P -->|E3: findings in order| o3[holds]
  P -->|E4: items not in git| o4[holds]
  P -->|E5: when it marks| o5[holds]
  P -->|E6: no target| o6[holds]
  P -->|E7: a name| o7[holds]
  P -->|E8: another repository| o8[holds]
  P -->|E9: the question| o9[holds]
```

- **E1** (derived) a slug or path with no checkpoint answers `not-found`, naming the repositories below the current folder that hold it, with the lines of `handoff` for each; outside a repository it adds that checkpoints live per repo.
  <!-- ail sdd.from: resume -->
- **E2** (derived) a branch held by another worktree answers `checked-out-elsewhere`, with the line `Branch <branch> is checked out at <path>.` and the move of `handoff`, asking first where that gives a question, and says to list what the `elsewhere` extension offers beside them, printing that section when the repository's `checkpoint.extensions`, or else the user's, fills it; a branch no worktree holds `not-checked-out`, with `Branch <branch> is not checked out in any worktree of this repo.`; as text, a line before each of these two says to report it first, copied exactly on a line of its own; `not-found`, `pick`, `shared-name`, `only-completed`, `other-repo`, `repo-unknown` and the two branch stops cannot be confirmed past.
  <!-- ail sdd.from: resume -->
- **E3** (derived) after no stop it collects `in-use`, `completed`, `depends-on`, `commits-since`, with the range `<commit>..HEAD` or a history rewritten, and `missing-not-in-git`, in that order.
  <!-- ail sdd.from: resume -->
- **E4** (derived) a `## Not in git` line in `git status --short` form whose path `git status` does not list is missing; any other line is left to check by hand.
  <!-- ail sdd.from: resume -->
- **E5** (derived) it marks the file and answers `continue` when there is no finding, or when confirmed and no finding stops.
  <!-- ail sdd.from: resume -->
- **E6** (derived) given nothing, it opens the only unfinished slug; several answer `pick`, each with its next action; only completed ones `only-completed`, asking whether to delete them; none `not-found`, asking whether to see the checkpoints outside this repository or folder; outside a repository `pick` and `not-found` also name the unfinished checkpoints of the repositories below.
  <!-- ail sdd.from: resume, pick -->
- **E7** (derived) a slug the listing lacks is looked for in every repository's store folder and among the files in the store's root that record a repository, and in a repository several of those answer `pick`; an unfinished plan file and an unfinished checkpoint of one name answer `shared-name`, offering either or `consolidate`.
  <!-- ail sdd.from: resume, pick -->
- **E8** (derived) a checkpoint of another repository, or of any repository when called outside one, is looked for in the checkouts below the current folder and beside this repository, or at `--repo-at`: found, it answers `other-repo` with the path and the lines of `handoff`; not found, or not a checkout of it, `repo-unknown`, asking where it is; with `--repo-at none` it goes on here, saying whose it is and checking no branch or commit.
  <!-- ail sdd.from: resume -->
- **E9** (derived) a first finding that can be passed, unconfirmed, puts one question per finding in `ask`, the steps that go with each, and `open nothing, and report what is above.` when no one can answer.
  <!-- ail sdd.from: resume -->
