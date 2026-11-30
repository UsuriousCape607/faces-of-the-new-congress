# Improvements made from testing (PRD §5.1)

The PRD asks for at least one. There are two, each tied to something a reviewer said. Neither has been retested with a
person yet; the retest rows say what to do.

## 1. District and state look-up (from R1)

| Field | Record |
| --- | --- |
| **Observed problem** | R1 (suburban reviewer) wanted to look someone up **by district**, which she said in the session but not in her written review (see [SESSION_NOTES.md](SESSION_NOTES.md)). The lookup box only matched names, so “AZ-6”, “Arizona 6th district” and even “Texas” returned “No one in this deck matches”. The test protocol had flagged the same gap in task T3 before the sessions. |
| **Change made** | The lookup (“Look up a name, state or district”) now understands names, states (code or full name), districts in the forms people type (“AZ-6”, “Arizona 6”, “Arizona's 6th District”, “SD at-large”), and chamber words (“Texas senate”, “TX house”). It says how many new members match. When a district has no new member, it explains that the deck only holds people new to Congress, so an empty result doesn't look like a bug. Names that start like a state still search as names (“Al Green…” is not Alabama). |
| **Before** | Commit `532c2b7`: `improvement/before-search-az-6.png`, `before-search-arizona-6th-district.png`, `before-search-texas.png` — each “No one in this deck matches”. |
| **After** | Commit with this file: `improvement/after-search-az-6.png` (JoAnna Mendoza, U.S. House · Arizona's 6th District), `after-search-arizona-6th-district.png` (same), `after-search-texas.png` (15 new members, Senate first). |
| **Automated checks** | 3 new unit tests (district forms, state/chamber lists, names vs. places) and 3 new browser checks (AZ-6, “Arizona's 6th District”, a district with no new member). All tests pass. |
| **Retest with a person** | *To do:* have R1 (or another tester) repeat the look-up task, for example “find the new member for AZ-6”, then her own state and district. Record what happens here. |
| **Actual result after the change** | *Fill in from the retest; don't estimate.* |
| **Still not solved** | You must know the state or district number. Typing a town or ZIP code doesn't work (that needs a district map, which would mean live lookups or a large dataset). Only new members are in the deck; R1's suggestion to add current representatives is still open. R2's House-only request is improvement 2 below. |

## 2. Say plainly when the quiz is House-only (from R2)

| Field | Record |
| --- | --- |
| **Observed problem** | R2, who will work in the House, wrote: “it would be helpful to have an option to separate the senators from the reps so you can just quiz on the reps” (see [SESSION_NOTES.md](SESSION_NOTES.md)). The build R2 reviewed could already do this: it has been there since the first commit (`a386cf6`), choose **House**, then **Quick quiz**. So R2 asked for something that existed, which suggests the option wasn't obvious. The screen gave little help: the choice sat under “Choose cards” as “House 112”, and the quiz button said only “10 questions · face → name”, so nothing said the quiz would be House-only. This is an inference from the request; what R2 clicked wasn't recorded. |
| **Change made** | The section asks **“Who do you want to practice?”** with **Everyone · House reps · Senators · Review again**. Both buttons now name who they cover: **Study cards — 112 House reps**, **Quick quiz — 10 questions from 112 House reps**. The quiz header repeats it (“Quick quiz · face → name · House reps”). State and party filters read the same way (“14 House reps in Texas”, “10 questions from 12 senators”). The direction stays on the Face → name / Name → face toggle right below. |
| **Before** | Commit `98b7008`: `improvement/before-scope-default.png`, `before-scope-house.png` (House chosen: “Quick quiz · 10 questions · face → name”), `before-scope-quiz.png` (header “… · House”). |
| **After** | Commit with this section: `improvement/after-scope-default.png`, `after-scope-house.png` (“Quick quiz · 10 questions from 112 House reps”), `after-scope-quiz.png` (header “… · House reps”). |
| **Automated checks** | 2 new unit tests (scope wording; header labels) and 3 new browser checks on the real deck (House reps → both buttons name the scope → the quiz header says “House reps”). Older checks updated to the new labels. 106/106 browser checks, 42/42 unit tests and 30/30 fixture checks pass. |
| **Retest with a person** | *To do:* give R2 (or another tester) a fresh private window and say “Quiz yourself on only the new House members.” Note whether they find it without help, how long it takes, and what they tap first. |
| **Actual result after the change** | *Fill in from the retest; don't estimate.* |
| **Still not solved** | The quiz picks 10 random House reps; there's no way yet to quiz on one committee or one state delegation in a single tap (committees aren't assigned until December–January). |
