---
metadata:
  ail: "1.0"
  ail.implements.checkpoint: ../../.agents/spec/checkpoint/spec.md
  ail.imports.skill: ./SKILL.md
  ail.imports.save: ./references/save.md
  ail.imports.resume-ref: ./references/resume.md
  ail.imports.list-ref: ./references/list.md
  ail.imports.prune-ref: ./references/prune.md
  ail.imports.complete-ref: ./references/complete.md
  ail.imports.wrap-up-ref: ./references/wrap-up.md
  ail.imports.extensions: ./references/checkpoint.extensions.default.md
---

# checkpoint skill: what the agent does around the file work

## Intent

The instructions an agent follows: route a request to `save`, `resume`, `list`, `prune`, `wrap-up` or `help`, judge topics, leftovers and summaries, and leave the file work to the command.

## Decision graph

```mermaid
flowchart TD
  P([call])
  P -->|E1: routing| o1[holds]
  P -->|E2: save topics| o2[holds]
  P -->|E3: save safety| o3[holds]
  P -->|E4: resume| o4[holds]
  P -->|E5: leftovers| o5[holds]
  P -->|E6: list| o6[holds]
  P -->|E7: prune| o7[holds]
  P -->|E8: extensions| o8[holds]
  P -->|E9: wrap up| o9[holds]
```

- **E1** (derived) an explicit subcommand wins, `create` standing for `save` and `wrap` for `wrap-up`; then the request's intent; for a bare invocation the agent judges its session, passes that to `checkpoint bare`, and follows its `do:` line and question; anything else shows the help.
  <!-- ail sdd.from: skill -->
- **E2** (derived) `save` sorts every request into topics, matches each to a checkpoint by origin and then by goal, drops finished ones through the leftovers pass, saves a plan topic, an SDD mission included, into its plan, and asks how to split several; with no one to ask it splits those that resume separately and keeps a chain as one.
  <!-- ail sdd.from: save -->
- **E3** (derived) `save` redacts secrets and personal data, leaves uncommitted work alone, commits only with `--commit`, and reports each checkpoint with a resume line in the harness's form, or the lines `checkpoint handoff` prints when the session was launched elsewhere.
  <!-- ail sdd.from: save -->
- **E4** (derived) `resume` asks the command which checkpoint and whether it can continue, repeats its findings, carries out its lines and puts its question to the user, moving the session only with a tool and never with `cd`; on `continue` it opens its reply with a summary of at most six lines, reloads the working method and settled decisions, runs the next action, keeps the checkpoint current, and on completing it asks whether to delete it.
  <!-- ail sdd.from: resume-ref -->
- **E5** (derived) the leftovers pass runs once over a finished checkpoint and marks it completed only when it finds nothing; it deletes nothing.
  <!-- ail sdd.from: complete-ref -->
- **E6** (derived) `list` shows the command's rows and stops.
  <!-- ail sdd.from: list-ref -->
- **E7** (derived) `prune` lists first, runs the leftovers pass on each merged unmarked one, asks once naming every slug, and deletes only the slugs agreed to.
  <!-- ail sdd.from: prune-ref -->
- **E8** (derived) `save` and `resume` load `checkpoint.extensions` once, and run its `gather`, `sections`, `check`, `reload`, `elsewhere` and `offer` points only for a topic the extension owns.
  <!-- ail sdd.from: extensions -->
- **E9** (derived) `wrap-up` lists what the session started with `checkpoint started`, reads each item's live state, removes only what the session made and landed, keeps what only the conversation holds, and answers yes or no with what is left and who acts.
  <!-- ail sdd.from: wrap-up-ref -->
