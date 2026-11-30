# Improvement made from testing (PRD §5.1)

| Field | Record |
| --- | --- |
| **Observed problem** | R1 (suburban reviewer) wanted to look someone up **by district**, which she said in the session but not in her written review (see [SESSION_NOTES.md](SESSION_NOTES.md)). The lookup box only matched names, so “AZ-6”, “Arizona 6th district” and even “Texas” returned “No one in this deck matches”. The test protocol had flagged the same gap in task T3 before the sessions. |
| **Change made** | The lookup (“Look up a name, state or district”) now understands names, states (code or full name), districts in the forms people type (“AZ-6”, “Arizona 6”, “Arizona's 6th District”, “SD at-large”), and chamber words (“Texas senate”, “TX house”). It says how many new members match. When a district has no new member, it explains that the deck only holds people new to Congress, so an empty result doesn't look like a bug. Names that start like a state still search as names (“Al Green…” is not Alabama). |
| **Before** | Commit `532c2b7`: `improvement/before-search-az-6.png`, `before-search-arizona-6th-district.png`, `before-search-texas.png` — each “No one in this deck matches”. |
| **After** | Commit with this file: `improvement/after-search-az-6.png` (JoAnna Mendoza, U.S. House · Arizona's 6th District), `after-search-arizona-6th-district.png` (same), `after-search-texas.png` (15 new members, Senate first). |
| **Automated checks** | 3 new unit tests (district forms, state/chamber lists, names vs. places) and 3 new browser checks (AZ-6, “Arizona's 6th District”, a district with no new member). All tests pass. |
| **Retest with a person** | *To do:* have R1 (or another tester) repeat the look-up task, for example “find the new member for AZ-6”, then her own state and district. Record what happens here. |
| **Actual result after the change** | *Fill in from the retest; don't estimate.* |
| **Still not solved** | You must know the state or district number. Typing a town or ZIP code doesn't work (that needs a district map, which would mean live lookups or a large dataset). Only new members are in the deck; R1's suggestion to add current representatives is still open. R2's House-only quiz already works (House → Quick quiz), but nobody has checked whether that option is easy to find (see SESSION_NOTES.md). |
