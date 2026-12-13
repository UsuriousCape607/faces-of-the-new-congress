# Prototype 3: Flashcards vs. Drill (results log)

Fill this in **only with what actually happened**: numbers from the site's results screens and CSVs, and testers'
words as you wrote them down. Leave a cell blank rather than estimate. Plan, metrics and decision rule:
[P3_AB_TEST_PLAN.md](P3_AB_TEST_PLAN.md). Testers are T1, T2… and never named; no employers.

## 1. Testers

| Tester | Moderated or remote | Who they are (role only, e.g. “Hill intern”, “classmate as proxy”) | Device | Date | Order (from the site) |
| --- | --- | --- | --- | --- | --- |
| T1 | In person (moderated) | Works on the Hill (same person as I1 in Prototype 2) | Touch screen | 2026-12-13 04:09–04:19 UTC (11:09 PM Eastern on Dec 12) | Flashcards (set 1) → Drill (set 2) |
| T2 | | | | | Drill (set 1) → Flashcards (set 2) |
| T3 | | | | | Flashcards (set 2) → Drill (set 1) |
| T4 | | | | | Drill (set 2) → Flashcards (set 1) |

## 2. Per-tester results (from each tester's results screen)

Scores are “right of total”. “New faces only” leaves out people the tester knew before.

| Tester | Version | Study time | Ended by | Practice (cards shown / questions, right, learned) | Test: all faces | Test: new faces only | Ease 1–5 | Sure 1–5 | Retest: new faces only (date) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | Flashcards | 0:48 | Tester (“I'm ready for the test”) | 16 card views, 11 answers shown | 2 of 12 | 2 of 12 | 5 | 3 | |
| T1 | Drill | 5:00 | Time ran out | 54 questions, 34 right, 9 of 12 learned | 9 of 12 | 9 of 12 | 5 | 4 | |
| T2 | Flashcards | | | | | | | | |
| T2 | Drill | | | | | | | | |
| T3 | Flashcards | | | | | | | | |
| T3 | Drill | | | | | | | | |
| T4 | Flashcards | | | | | | | | |
| T4 | Drill | | | | | | | | |

| Tester | Would open on the Metro | Why (their words, with consent) | Knew before (count) | Moderator overrides (count, why) | Hints given |
| --- | --- | --- | --- | --- | --- |
| T1 | Drill | “Drill, it really hammers you with repetition and tests your weaknesses.” (typed in the app; agreed to be quoted anonymously) | 0 | 0 (automatic scoring rechecked, no changes needed) | None |
| T2 | | | | | |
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

## 3. Summary (copy from “All results”)

| | Flashcards | Drill |
| --- | --- | --- |
| Testers (complete sessions) | | |
| Names right per tester | | |
| Share right, new faces only | | |
| Median study time | | |
| Average ease (1–5) | | |
| Average “sure” (1–5) | | |
| Latest retest, new faces only | not run | not run |

- Did better with (share of new faces right): Drill __ · Flashcards __ · same __
- Would open on the Metro: Drill __ · Flashcards __ · no preference __
- Went first: Flashcards __ · Drill __

## 4. Expected vs. actual (PRD §4.3)

| Hypothesis | Expected | Actual | Held? |
| --- | --- | --- | --- |
| H1: more new faces right after Drill | Drill's share higher, for most testers | | |
| H2: Flashcards feel easier; confidence after Flashcards runs ahead of the score | Flashcards ease ≥ Drill ease; Flashcards “sure” ≥ Drill “sure” | | |
| H3: the gap holds on the retest | Same direction a day or more later | Not tested: no retest was run (decided 2026-12-13, after T1) | — |

**Decision rule result** (from the plan, §6: Drill recommended / Flashcards recommended / no clear winner):

**What this does not show:** (fill in. For example: number of testers, proxies or not, five-minute rounds, typed test.)

## 5. Problems observed (the source for the improvement)

| Tester | Version / screen | What happened (observed, not guessed) | Hint needed? | How often |
| --- | --- | --- | --- | --- |
| T1 | Flashcards, study | Ended study at 0:48 after about one pass (16 card views, 11 answers shown), rated ease 5, then typed 2 of 12 names. Asked why: “overconfidence … went through all of them and choked”; also tired | No | 1 of 1 testers so far |
| T1 | Drill, study | Ran out of time with 9 of 12 faces learned (54 questions, 34 right) | No | 1 of 1 |
| T1 | Drill, test | Typed “Gallrein” for Brent Taylor (and correctly for Ed Gallrein): two faces in the same set mixed up | No | 1 of 1 |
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
