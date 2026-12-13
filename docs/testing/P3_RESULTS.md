# Prototype 3: Flashcards vs. Drill (results log)

Fill this in **only with what actually happened**: numbers from the site's results screens and CSVs, and testers'
words as you wrote them down. Leave a cell blank rather than estimate. Plan, metrics and decision rule:
[P3_AB_TEST_PLAN.md](P3_AB_TEST_PLAN.md). Testers are T1, T2… and never named; no employers.

## 1. Testers

| Tester | Moderated or remote | Who they are (role only, e.g. “Hill intern”, “classmate as proxy”) | Device | Date | Order (from the site) |
| --- | --- | --- | --- | --- | --- |
| T1 | | | | | Flashcards (set 1) → Drill (set 2) |
| T2 | | | | | Drill (set 1) → Flashcards (set 2) |
| T3 | | | | | Flashcards (set 2) → Drill (set 1) |
| T4 | | | | | Drill (set 2) → Flashcards (set 1) |

## 2. Per-tester results (from each tester's results screen)

Scores are “right of total”. “New faces only” leaves out people the tester knew before.

| Tester | Version | Study time | Ended by | Practice (cards shown / questions, right, learned) | Test: all faces | Test: new faces only | Ease 1–5 | Sure 1–5 | Retest: new faces only (date) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | Flashcards | | | | | | | | |
| T1 | Drill | | | | | | | | |
| T2 | Flashcards | | | | | | | | |
| T2 | Drill | | | | | | | | |
| T3 | Flashcards | | | | | | | | |
| T3 | Drill | | | | | | | | |
| T4 | Flashcards | | | | | | | | |
| T4 | Drill | | | | | | | | |

| Tester | Would open on the Metro | Why (their words, with consent) | Knew before (count) | Moderator overrides (count, why) | Hints given |
| --- | --- | --- | --- | --- | --- |
| T1 | | | | | |
| T2 | | | | | |
| T3 | | | | | |
| T4 | | | | | |

## 3. Summary (copy from “All results”)

| | Flashcards | Drill |
| --- | --- | --- |
| Testers (complete sessions) | | |
| Names right per tester | | |
| Share right, new faces only | | |
| Median study time | | |
| Average ease (1–5) | | |
| Average “sure” (1–5) | | |
| Latest retest, new faces only | | |

- Did better with (share of new faces right): Drill __ · Flashcards __ · same __
- Would open on the Metro: Drill __ · Flashcards __ · no preference __
- Went first: Flashcards __ · Drill __

## 4. Expected vs. actual (PRD §4.3)

| Hypothesis | Expected | Actual | Held? |
| --- | --- | --- | --- |
| H1: more new faces right after Drill | Drill's share higher, for most testers | | |
| H2: Flashcards feel easier; confidence after Flashcards runs ahead of the score | Flashcards ease ≥ Drill ease; Flashcards “sure” ≥ Drill “sure” | | |
| H3: the gap holds on the retest | Same direction a day or more later | | |

**Decision rule result** (from the plan, §6: Drill recommended / Flashcards recommended / no clear winner):

**What this does not show:** (fill in. For example: number of testers, proxies or not, five-minute rounds, typed test.)

## 5. Problems observed (the source for the improvement)

| Tester | Version / screen | What happened (observed, not guessed) | Hint needed? | How often |
| --- | --- | --- | --- | --- |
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
