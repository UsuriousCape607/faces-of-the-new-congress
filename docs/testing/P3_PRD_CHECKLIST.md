# Prototype 3 PRD: where each requirement stands (as of 2026-12-13)

Same rubric as Prototypes 1 and 2: a Google Doc of **at most 2 pages** with five sections and a prototype link, plus a
**Data & Testing** subfolder, graded out of 10. Prototype 3 is an **iteration** of Prototype 2. The write-up should say
plainly what changed and why: **a second way to study (Drill), tested against the first (Flashcards) with a target
user, on set metrics**, as the instructor suggested on Dec 8. Items marked **You** need real people and can't be
produced by building.

| Rubric item (points) | What exists now | Missing | Who |
| --- | --- | --- | --- |
| 1.1 Problem, target user, goals, pain points (1.0) | Same user as Prototype 2: someone who must learn a large class of new members fast. P3's question comes from I1 (“snappy and quick flashcards … in transit”), R2 (“know these guys from heart” for hearings) and the instructor's feedback | One paragraph stating the P3 question: which way of studying works in five spare minutes | Claude can draft |
| 1.2 Research + ≥ 1 real user interview (1.0) | I1 from Prototype 2 ([SESSION_NOTES.md](SESSION_NOTES.md)). New for this iteration: I1 took the test as T1 (works on the Hill), with a written preference note and an answer to “why did you stop Flashcards early?” ([P3_RESULTS.md](P3_RESULTS.md)) | More debrief answers from T2–T4, ideally at least one more person who meets members for work | **You** |
| 2.1 Existing solutions, strengths/limits (1.0) | Table below (verify before citing) | Which of these testers actually use | You (+ Claude can draft) |
| 2.2 Unmet needs grounded in research (1.0) | I1: tailored and quick; R2: House newcomers are the hard part | Tie each need to a tester quote or result | **You** |
| 3.1 Solution, features, journey (1.0) | Drill on the home page (`#congress-drill`); the user test (`#congress-test`); Flashcards, quiz, browse and look-up unchanged | Write-up with 2–3 screenshots: Prototype 2 vs. 3 before/after in [p3-before-after/](p3-before-after/) | Claude can draft |
| 3.2 Tools and when AI is/isn't appropriate (1.0) | Claude Code built it. **No AI in the product.** Drill and scoring are fixed rules: an answer is checked against the record ID and the last name, so the same answer always gets the same score, and a moderator can override. No generated faces | Write-up; one sentence on why a model shouldn't grade typed names in a test (scores must be repeatable and explainable) | Claude can draft |
| 4.1 Data sources, access, limits (0.5) | Same roster as Prototype 2 (unofficial, race calls, licensed portraits); the two test sets drawn from it with a fixed seed (`npm run test-sets`) | Write-up | Claude can draft |
| 4.2 Testing with ≥ 2 different target users (1.0) | A complete test inside the site: rotation, timer, typed test, ratings, preference, retest, CSV and copy/paste | Done: three testers on 2026-12-13. T1 works on the Hill (a target user); T2 is a friend and T3's role wasn't recorded, so call them proxies in the write-up unless they work around Congress | Done (state who's a proxy) |
| 4.3 Results: expected vs. actual, pass/fail, feedback (0.5) | Done: hypotheses and decision rule written before testing; results in [P3_RESULTS.md](P3_RESULTS.md) §3–4. Drill 33 of 36 vs. Flashcards 18 of 36; all three did better with Drill and would open it on the Metro; the rule says “Drill recommended”, with the study-time caveat. System checks: 64 unit tests, 156 browser checks (50 for Drill and the test), 30 fixture checks, all passing | — | Done |
| 5.1 One improvement from testing, before/after (1.0) | Done: Drill waits for Continue after every answer (T2's request), with before/after screenshots and browser checks; deployed; retested with T2 by text: “Better, I get to read a little bit more about this person” ([P3_RESULTS.md](P3_RESULTS.md) §6) | — | Done |
| 5.2 Functional prototype / accessible demo (0.5) | Done: live at https://usuriouscape607.github.io/faces-of-the-new-congress/ with Drill (`#congress-drill`), the user test (`#congress-test`) and the Drill fix | — | Done |
| 5.3 Limitations and next steps (0.5) | Plan §12; README “What's not done” and “Next steps”; [P3_RESULTS.md](P3_RESULTS.md) §4 “What this does not show” and §6 “What's still not solved” | Pull these together in the PRD | Claude can draft |

**Also:** keep tester notes free of names and employers; put both CSVs and P3_RESULTS into the Data & Testing folder;
share the folder with the instructor and submit the link on Canvas.

## Fastest path to Monday evening

1. **Sunday:** approve the merge to `main` so the live site has the test. Do a 5-minute practice run on `#demo-test`.
2. **Sunday evening or Monday morning:** run T1–T4 (about 20 minutes each). Two testers is the minimum; four gives a
   full rotation. Remote testers can do it on their own phones and send **Copy results** back.
3. **No delayed retest** (decided 2026-12-13). List it under limitations: scores show recall right after studying.
4. **Monday:** paste or export the results, fill [P3_RESULTS.md](P3_RESULTS.md), and pick one observed problem. Claude
   builds the fix; retest that one thing. Then Claude drafts the two-page PRD from the evidence, keeping what testers
   said apart from what's assumed.

## Existing solutions for this job (verify each before citing; ask testers which they use)

| Option | Way of studying | Strength | Limit for this user |
| --- | --- | --- | --- |
| Quizlet, flashcards | Self-paced cards, flip to check | Familiar; I1 named it | Someone has to build and verify the deck of new members and find licensed photos |
| Quizlet, Learn mode | App-led: multiple choice, then written answers; missed terms repeat | Close to Drill's method | Same deck problem. Drill's method isn't new; what's new is a ready, checked deck with the method built in |
| Anki | Self-graded cards on a spaced-repetition schedule | Strong long-term retention | Setup effort; self-grading; same deck problem |
| Paid government-affairs platforms (e.g. Bloomberg Government, CQ, Politico Pro, Quorum, LegiStorm) | Profiles to read | Rich profiles, staff, committees | Built for reading, not for practising recall; paid |
| Printed or app pocket directories | Read and flip | Portable | No practice or review; new editions come after the new Congress is seated |

## What to say plainly in the write-up

- **What changed from Prototype 2:** Drill, plus a two-version test with set metrics. The deck, data rules and
  “no AI in the product” are unchanged.
- **How the test is fair:** each tester does both versions on matched sets; the order and the sets rotate; both
  versions get the same time limit and the same typed test; the decision rule was written before testing.
- **What the result can and can't show:** a direction from a few people over five minutes, not proof. The typed test
  may favour Drill (plan §12).
- **Next steps the data supports** (README “Next steps”): the full Congress with a “new vs. returning” filter,
  committees once assigned, and first year elected.
