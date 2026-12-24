# `checkpoint list`: show the checkpoints

Arguments: `[<repo path>] [--all]`.

Show the checkpoints and stop. Never open, resume or continue one, never write the `resumed:` marker, and
never `cd`. `checkpoint resume` uses the same listing when it has to ask which checkpoint to open.

## Procedure

1. **Run the listing.** From the current directory, without `cd`:

   ```sh
   node <this-skill-dir>/scripts/repobuddy.mjs checkpoint list [<repo path>] [--all]
   ```

   Pass the repo path when the user gave one, and `--all` when they ask for every repo's checkpoints or all
   live topics. The command reads every folder a checkpoint can be in and writes nothing:
   - in a repo: its folder in the home store (`~/.agents/repobuddy/checkpoints/<repo key>/`, where `save`
     writes), the common git dir's `repobuddy/checkpoints/` and the store's root for a file whose `repo:`
     names the repo (both written by earlier versions), and this checkout's
     `.agents/repobuddy/checkpoints/` (a committed copy);
   - in a repo, also the unfinished plan files of this checkout: `.cursor/plans/<slug>.plan.md` (Cursor's
     plan mode) and `.agents/plans/<slug>.plan.md` (SDD missions). A plan is unfinished while a todo in
     its front matter is neither `completed` nor `cancelled`. Its row says `a plan`, with its todo count,
     its first unfinished todo (`next todo`) and its `## NEXT` line; `kind` is `plan` in `--json`;
   - outside a repo: the checkpoints in the store's root, which belong to no repo folder. Each row names
     its `repo:`, and none says where its branch is checked out. It then lists the repos up to three
     folders under the current one that have checkpoints (`nearby` in `--json`), each with them;
   - with `--all`: the above, plus every other repo's folder in the store. Their rows name the repo key
     and the file's path, and `nearby` is left out. It cannot see another repo's common git dir.

   A slug in more than one folder is listed once, from the copy `save` and `resume` read, and the row
   names the older copy. Rows come newest `updated` first, each with the title and slug, the `branch`
   and where it is checked out (`here`, another worktree's path, or `not checked out`), `updated`, the
   `## NEXT` line, `completed` for one marked finished, `waits on <slug>` for an unfinished `depends-on`, and, for a checkpoint with a `resumed:`
   block, whether the session that resumed it is open, has ended, or cannot be told. `in this checkout`
   marks a row from the checkout's own folder; the next `save` on that topic writes it to the store.

   Exit 1 means the repo path is not in a git repo: say so and stop. Use `--json` only when you need a
   field to act on, such as `resume` picking a row.

2. **Show the rows** as the command printed them, in its order. The marker only annotates: never hide,
   skip or block a checkpoint because of it. A branch match with the current checkout is a hint to
   mention, not a choice to make.

3. **With no checkpoints** (`No checkpoints in …`), say so and stop. Do not reconstruct one from guesses.
   Outside a repo, never stop at "none": say that checkpoints are kept per repo, name each repo the
   listing found under the current folder with its checkpoints, as the repo folder to start a session
   in, and offer `list --all`.

4. **Stop.** Name `<command> resume <slug>` as the way to open one, with `<command>` from
   [command.md](command.md). For another repo's list, or a repo found under the current folder,
   resume hands off with the move lines of [resume.md](resume.md); `list` only shows.

## Done when

- **C8.** The reply shows every checkpoint once, each with its slug and its `## NEXT` line, and each unfinished plan
  file with its slug and first unfinished todo.
- **C16.** Outside a repo without `--all`, the reply says checkpoints live per repo and names each repo under the current folder that
  holds checkpoints, with those checkpoints' slugs.
- **C9.** `list` opened none: no checkpoint gained a `resumed:` block, and no file changed.
