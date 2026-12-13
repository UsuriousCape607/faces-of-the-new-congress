# Prototype 3: Flashcards vs. Drill (results log)

Fill this in **only with what actually happened**: numbers from the site's results screens and CSVs, and testers'
words as you wrote them down. Leave a cell blank rather than estimate. Plan, metrics and decision rule:
[P3_AB_TEST_PLAN.md](P3_AB_TEST_PLAN.md). Testers are T1, T2… and never named; no employers.

## 1. Testers

| Tester | Moderated or remote | Who they are (role only, e.g. “Hill intern”, “classmate as proxy”) | Device | Date | Order (from the site) |
| --- | --- | --- | --- | --- | --- |
| T1 | In person (moderated) | Works on the Hill (same person as I1 in Prototype 2) | Touch screen | 2026-12-13 04:09–04:19 UTC (11:09 PM Eastern on Dec 12) | Flashcards (set 1) → Drill (set 2) |
| T2 | In person (moderated) | A friend (role not stated; count as a proxy in the write-up unless they meet members of Congress for work) | Computer (mouse or trackpad), not a phone | 2026-12-13 15:58–16:11 UTC (10:58 AM Eastern) | Drill (set 1) → Flashcards (set 2) |
| T3 | | | | | Flashcards (set 2) → Drill (set 1) |
| T4 | Not run | Owner decided on 2026-12-13 to stop after T3 | | | (would have been Drill, set 2 → Flashcards, set 1) |

## 2. Per-tester results (from each tester's results screen)

Scores are “right of total”. “New faces only” leaves out people the tester knew before.

| Tester | Version | Study time | Ended by | Practice (cards shown / questions, right, learned) | Test: all faces | Test: new faces only | Ease 1–5 | Sure 1–5 | Retest: new faces only (date) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | Flashcards | 0:48 | Tester (“I'm ready for the test”) | 16 card views, 11 answers shown | 2 of 12 | 2 of 12 | 5 | 3 | |
| T1 | Drill | 5:00 | Time ran out | 54 questions, 34 right, 9 of 12 learned | 9 of 12 | 9 of 12 | 5 | 4 | |
| T2 | Flashcards | 2:03 | Tester (“I'm ready for the test”) | 53 card views, 28 answers shown | 6 of 12 | 6 of 12 | 5 | 3 | |
| T2 | Drill | 4:31 | Learned all 12 | 55 questions, 37 right, 12 of 12 learned | 12 of 12 | 12 of 12 | 4 | 4 | |
| T3 | Flashcards | | | | | | | | |
| T3 | Drill | | | | | | | | |
| T4 | Flashcards | | | | | | | | |
| T4 | Drill | | | | | | | | |

| Tester | Would open on the Metro | Why (their words, with consent) | Knew before (count) | Moderator overrides (count, why) | Hints given |
| --- | --- | --- | --- | --- | --- |
| T1 | Drill | “Drill, it really hammers you with repetition and tests your weaknesses.” (typed in the app; agreed to be quoted anonymously) | 0 | 0 (automatic scoring rechecked, no changes needed) | None |
| T2 | Drill | “Drill is a lot easier to use, and sort of force you to really do repetition. Flashcards has its own usages though. I want to say that there is a quality-of-life change you should make: in Blitz's Round 1 multiple choice, if you get an option correct, it barely gives you time to read over the response, whereas if you get it wrong, then you only get the option to read.” (typed in the app; “Blitz” means Drill; agreed to be quoted anonymously) | 0 | 0 (automatic scoring rechecked, no changes needed) | None |
| T3 | | | | | |
| T4 | | | | | |

### What T1's numbers show (facts from the result; no interpretation yet)

- **Study time wasn't equal.** T1 ended Flashcards after 0:48, about one pass through the 12 faces, and used the full
  5:00 on Drill. The rules allow stopping early (plan §5), so this is part of the result, not an error. But it means
  T1's gap (2 vs. 9 of 12) mixes the way of studying with the amount of studying.
- **Why T1 stopped early, in their words** (asked afterwards; agreed to be quoted anonymously): “overconfidence when it
  came to flashcards I sort of like went through all of them and choked... I was tired in all fairness so yeah...”
  The session was late in the evening. Both rounds were in the same sitting, with Drill second, so tiredness applies to
  both rounds; it doesn't by itself explain the gap.
- **Flashcards came first.** In round 2, T1 already knew the test meant typing names. T2 does Drill first, which is
  what separates order from version.
- **Drill didn't finish.** Time ran out with 9 of 12 faces learned. The 3 faces missed in the test (Sean McCann and Bob
  Brooks left blank, Brent Taylor typed as “Gallrein”) fit that, but the result doesn't record which 9 were learned.
- **Confidence vs. score:** “sure” was 3 after Flashcards (2 of 12 right) and 4 after Drill (9 of 12). Ease was 5 for both.
- Raw result: [p3-data/T1.txt](p3-data/T1.txt) (the “Copy results” text) and [p3-data/T1-rounds.csv](p3-data/T1-rounds.csv).

### What T2's numbers show (facts from the result)

- **Drill first this time,** so T1 and T2 together balance the order. Drill: 12 of 12, all faces learned at 4:31.
  Flashcards: 6 of 12.
- **T2 also stopped Flashcards early,** at 2:03 of 5:00, after going through the faces about four times quickly
  (53 card views, about 2.3 seconds each).
- **Wrong names in the Flashcards test were mostly other people's names:** “Taylor” for Bob Brooks and for Ed
  Gallrein (Brent Taylor himself was left blank), “Clark” for Jake Johnson (Jasmine Clark was in T2's round-1 set),
  and “Abbott” (no one in the deck has that name).
- **T2 took longer on the Drill test** (2:02 vs. 1:12), with several long pauses that ended in a right answer (for example,
  32 seconds before typing “Steinmann”).
- **Device:** a computer, not a phone. The product is meant for phones.
- Raw result: [p3-data/T2.txt](p3-data/T2.txt) and [p3-data/T2-rounds.csv](p3-data/T2-rounds.csv).

## 3. Summary (copy from “All results”): as of T1–T2; update if more testers run

| | Flashcards | Drill |
| --- | --- | --- |
| Testers (complete sessions) | 2 | 2 |
| Names right per tester | T1 2 of 12 · T2 6 of 12 | T1 9 of 12 · T2 12 of 12 |
| Share right, new faces only | 8 of 24 (33%) | 21 of 24 (88%) |
| Median study time | 1:25 (0:48, 2:03; both stopped early) | 4:46 (5:00 time ran out, 4:31 all learned) |
| Average ease (1–5) | 5.0 | 4.5 |
| Average “sure” (1–5) | 3.0 | 4.0 |
| Latest retest, new faces only | not run | not run |

- Did better with (share of new faces right): Drill 2 · Flashcards 0 · same 0
- Would open on the Metro: Drill 2 · Flashcards 0 · no preference 0
- Went first: Flashcards 1 · Drill 1

**Study time is the main caveat.** Both testers stopped Flashcards early by their own choice and studied with Drill
about three times as long. Per minute of study, the two were close: names right per minute were 2.5 and 2.9 with
Flashcards and 1.8 and 2.7 with Drill (a rough measure, since learning doesn't add up evenly by the minute). So these
results show that **testers kept practising with Drill until the names stuck, and stopped Flashcards before they had**.
They don't show that Drill teaches faster per minute. Both testers said the same in their own words: T1 “overconfidence
… went through all of them and choked”, T2 “sort of force you to really do repetition”.

## 4. Expected vs. actual (PRD §4.3)

| Hypothesis | Expected | Actual | Held? |
| --- | --- | --- | --- |
| H1: more new faces right after Drill | Drill's share higher, for most testers | Higher for both testers: 9 vs. 2 and 12 vs. 6 of 12 (88% vs. 33% pooled). Drill also got about three times the study time | Yes, with the study-time caveat |
| H2: Flashcards feel easier; confidence after Flashcards runs ahead of the score | Flashcards ease ≥ Drill ease; Flashcards “sure” ≥ Drill “sure” | Ease: Flashcards 5 and 5, Drill 5 and 4. “Sure”: Flashcards 3 and 3, Drill 4 and 4. The rating is asked after the test, so it can't show overconfidence during study; T1 described that in words | Ease: yes. Confidence rating: no. Overconfidence: described by T1 only |
| H3: the gap holds on the retest | Same direction a day or more later | Not tested: no retest was run (decided 2026-12-13, after T1) | — |

**Decision rule result** (from the plan, §6: Drill recommended / Flashcards recommended / no clear winner): **Drill
recommended**, as of T1–T2. All three conditions hold: Drill did better for 2 of 2 testers; the pooled share is 54 points
higher (10 needed); Drill's average ease is 4.5 (3 needed).

**What this does not show:** that Drill is faster per minute (see the study-time caveat in §3); anything about recall a
day or more later (no retest); results for a larger or broader group (two testers, one on a computer). With three testers in all, the rotation is
incomplete: Flashcards goes first for T1 and T3, Drill only for T2. The typed test
may also favour Drill, which practises typing (plan §12).

## 5. Problems observed (the source for the improvement)

| Tester | Version / screen | What happened (observed, not guessed) | Hint needed? | How often |
| --- | --- | --- | --- | --- |
| T1 | Flashcards, study | Ended study at 0:48 after about one pass (16 card views, 11 answers shown), rated ease 5, then typed 2 of 12 names. Asked why: “overconfidence … went through all of them and choked”; also tired | No | 2 of 2 testers stopped Flashcards early (see T2) |
| T1 | Drill, study | Ran out of time with 9 of 12 faces learned (54 questions, 34 right) | No | 1 of 1 |
| T1 | Drill, test | Typed “Gallrein” for Brent Taylor (and correctly for Ed Gallrein): two faces in the same set mixed up | No | 2 of 2 testers mixed up Taylor and Gallrein (see T2) |
| T2 | Drill, step 1 (pick the name) | Asked in the note for more time to read after a right answer: “if you get an option correct, it barely gives you time to read over the response, whereas if you get it wrong, then you only get the option to read.” Confirmed in the code: a right answer moves on by itself after 1.3 seconds; a wrong one waits for Continue | No | 1 of 2 |
| T2 | Flashcards, study | Ended study at 2:03 of 5:00 after about four quick passes (53 card views), then typed 6 of 12 names | No | 2 of 2 stopped early |
| T2 | Flashcards, test | Typed “Taylor” for Ed Gallrein and Bob Brooks, left Brent Taylor blank | No | 2 of 2 mixed up Taylor and Gallrein |
| | | | | |

## 6. One improvement from this testing (PRD §5.1)

Pick **one problem from section 5** that you actually saw. Send it to Claude Code, then retest just that part with a
tester and save before/after screenshots.

| Field | Fill in |
| --- | --- |
| Observed problem (tester, version, what happened) | |
| Change made | |
| Before (screenshot / commit) | |
| After (screenshot / commit) | |
| Retest (what, who) | |
| Actual result after the change | |
| What's still not solved | |
