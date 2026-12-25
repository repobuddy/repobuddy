# Migrate numbered records to decision pages

Migration loses nothing still in force. Where the records do not settle something, report it: do not guess.

1. Find the records: `docs/adr/`, `docs/decisions/`, or the folder `AGENTS.md` names. Ask when there is more
   than one log.
2. Read every record in full, oldest first. An index or a status line is not enough: a later record often
   replaces part of an earlier one without saying so, in different words.
3. List every statement that decides something, with its reason, its rejected options, and its record. Include
   rules stated under context or consequences.
4. For each, find every later statement about the same thing, declared or not:
   - **Replaced**: the later record says it replaces the rule, or its context gives the reason for changing
     that very rule. A higher number or a later date alone replaces nothing: a second rule may be an exception
     for one case, or a mistake. Carry the later rule and reason, and keep the old approach under `Rejected`
     when someone could propose it again.
   - **Replaced in part**: keep the parts no later record touched.
   - **Unsettled**: two records disagree and neither of those holds, such as two limits accepted the same day,
     or a record's standing is unclear. Write the entry with `Unsettled: <each statement and its record>. Ask before
     relying on either.` in place of the rule.
   - **Never in force**, such as a proposal nobody accepted: write no rule for it. A rejected record's option
     goes under `Rejected` of the entry it concerns.
5. Before writing, list every limit, number, and either-or choice that two records state differently. For
   each, quote the sentence of the later record that shows it means to change the earlier one. A sentence that
   only states the new value is not one. With no such sentence, the pair is **Unsettled**.
6. Write the pages and add the pointer.
7. Check coverage: go through the records again, and for each rule still in force, reason, and rejected option,
   find it on a page. Add what is missing.
8. Report a table of record to entry, what was replaced, and what was left out and why. List what is unsettled
   first, with each statement and its record, and ask the user to decide it.
9. Ask before deleting the old records, saying that Git keeps them, and that while they stay a search still
   finds the replaced text in them. Without a yes, keep them. After a yes, delete them and fix every link to
   them.

## Done when

- **C7.** Every rule still in force in the records, with its reason and rejected options, is on a page.
- **C8.** No page states a replaced rule as current.
- **C9.** Everything the records do not settle is named in the report, and no page presents a guess as the rule.
- **C10.** The old records are all still there unless the user said yes to deleting them.
