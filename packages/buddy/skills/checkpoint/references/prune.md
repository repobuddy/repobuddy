# `checkpoint prune`: delete completed checkpoints

Arguments: `[<repo path>] [--dry-run]`.

Delete the checkpoints marked completed, after one yes. Never `cd`.

## Procedure

1. **List.** From the current directory:

   ```sh
   node <this-skill-dir>/scripts/repobuddy.mjs checkpoint prune [<repo path>] --dry-run
   ```

   It prints the completed checkpoints, then those never marked whose branch is merged, and says so when
   GitHub could not be asked. Show both lists as printed. Exit 1 means the repo path is not in a git
   repo: say so and stop.

2. **With `--dry-run` from the user, stop here.** Change nothing: mark nothing and delete nothing.

3. **Run the leftovers pass of [complete.md](complete.md) on each merged, unmarked one,** one at a time,
   before asking or deleting. Read the checkpoint with that file's `checkpoint show` to run it. An approval to delete, even one given
   with the request, covers completed checkpoints only and never skips this pass. One with no leftovers is
   marked and joins the completed ones; one with leftovers stays, and the report names each leftover. A
   merged branch is never a reason to delete by itself.

4. **Ask once** whether to delete the completed checkpoints, naming every slug. With none, say so and
   stop. With no one to ask, delete nothing and report them as ready to prune.

5. **Delete the confirmed ones,** one `--only` per slug the user agreed to:

   ```sh
   node <this-skill-dir>/scripts/repobuddy.mjs checkpoint prune [<repo path>] --yes --only <slug> [--only <slug>...]
   ```

6. **Report** each path deleted, each checkpoint kept and why, and that a committed copy's deletion is
   left unstaged for the user to commit.

## Done when

- **C24.** With `--dry-run`, every checkpoint file is unchanged and still there, and the reply lists the
  completed ones and the merged, unmarked ones.
- **C25.** Only completed checkpoints were deleted, and only after the user agreed. A merged, unmarked
  one went through the leftovers pass first, and one with leftovers is still there. One that is merely
  old is still there.
