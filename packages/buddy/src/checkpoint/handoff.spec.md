---
tests:
  - handoff.spec.ts
metadata:
  ail: "0.1"
  ail.implements.checkpoint: ../../.agents/spec/checkpoint/spec.md
  ail.imports.handoff: ./handoff.ts
---

# handoff: the lines that take a resume somewhere else

## Intent

Writes, for each harness, the command or lines that resume a checkpoint in another repository or in the worktree that has its branch.

## Decision graph

```mermaid
flowchart TD
  P([call])
  P -->|E1: a fresh session| o1[holds]
  P -->|E2: another repository| o2[holds]
  P -->|E3: Claude Code worktree| o3[holds]
  P -->|E4: Copilot worktree| o4[holds]
  P -->|E5: other worktree| o5[holds]
```

- **E1** (derived) a fresh session is one command of the harness that starts in the root and resumes the slug, the path quoted when needed; Gemini gets a prompt naming the skill, and an unknown harness the folder and that prompt.
  <!-- ail sdd.from: handoff -->
- **E2** (derived) Claude Code, Codex and Copilot CLI get a line saying to hand both back in this order, a fresh session first, then, to keep the conversation, which stays in context, `/cd <root>` and the resume line, Copilot with `/env` after `/cd`; Cursor its command or the folder opened in the editor; any other the fresh session.
  <!-- ail sdd.from: handoff -->
- **E3** (derived) Claude Code is told to call `EnterWorktree`, asking first only for a worktree inside the main checkout's `.claude/worktrees/`, with a fresh session if the tool is missing or refuses.
  <!-- ail sdd.from: handoff -->
- **E4** (derived) Copilot CLI asks, then moves with its tool that changes the session's folder, or without it gives a fresh session.
  <!-- ail sdd.from: handoff -->
- **E5** (derived) any other harness gets one fresh session, Cursor also the choice of opening the folder, and no question.
  <!-- ail sdd.from: handoff -->
