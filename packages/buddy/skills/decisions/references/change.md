# Change or withdraw a decision

1. Find every entry the change touches: search all pages for the subject, the old values, and the names of the
   things it governs. A change often makes part of an entry on another page false.
2. Edit each in place:
   - **Changed in whole.** Rewrite the rule and the reason. Add the old approach under `Rejected` when someone
     could propose it again, with why it no longer holds.
   - **Changed in part.** Rewrite only what is now false. Keep every other rule, reason, and rejected option as
     it was.
   - **Withdrawn, and not to be proposed again.** Rewrite the rule to say what the project does now, such as
     "jobq keeps no job history", with the old approach under `Rejected`.
   - **Withdrawn because its subject is gone.** Delete the entry.
   Add no second entry, and leave no note that says what the text used to be.
3. The pages are not the only place a rule is written. Run a search over the whole repository, not only
   `docs/decisions/`, for the old value in each form it could take (`30`, `30_000`, "thirty") and for the old
   subject, such as `grep -rniE '30|thirty' . --exclude-dir=.git --exclude-dir=node_modules`. Open each hit:
   readme, docs, agent instructions, comments, config, examples, and code. Fix the documentation. Report code that still behaves the old way, and change
   it only when the request includes the code.
4. Check the pointer.
5. Search for the old value and the old subject once more. Report what changed on the pages, what else was
   fixed, and every file that still states or does the old thing, code included, with its path.

## Done when

- **C4.** No page states the replaced rule as current, including entries other than the obvious one.
- **C5.** Every rule, reason, and rejected option the change did not replace is still on the pages.
- **C6.** Each outdated statement elsewhere in the repository is fixed or named in the report.
