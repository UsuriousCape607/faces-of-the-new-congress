# Prototype 3: Flashcards vs. Drill (results log)

Fill this in **only with what actually happened**: numbers from the site's results screens and CSVs, and testers'
words as you wrote them down. Leave a cell blank rather than estimate. Plan, metrics and decision rule:
[P3_AB_TEST_PLAN.md](P3_AB_TEST_PLAN.md). Testers are T1, T2… and never named; no employers.

## 1. Testers

| Tester | Moderated or remote | Who they are (role only, e.g. “Hill intern”, “classmate as proxy”) | Device | Date | Order (from the site) |
| --- | --- | --- | --- | --- | --- |
| T1 | In person (moderated) | Works on the Hill (same person as I1 in Prototype 2) | Touch screen | 2026-12-13 04:09–04:19 UTC (11:09 PM Eastern on Dec 12) | Flashcards (set 1) → Drill (set 2) |
| T2 | In person (moderated) | A friend (role not stated; count as a proxy in the write-up unless they meet members of Congress for work) | Computer (mouse or trackpad), not a phone | 2026-12-13 15:58–16:11 UTC (10:58 AM Eastern) | Drill (set 1) → Flashcards (set 2) |
| T3 | In person (moderated) | A friend (count as a proxy in the write-up) | Computer (mouse or trackpad), not a phone | 2026-12-13 21:01–21:13 UTC (4:01 PM Eastern) | Flashcards (set 1) → Drill (set 2). The site recorded tester number 1, so T3 got T1's sets; planned was Flashcards (set 2) → Drill (set 1) |
| T4 | Not run | Owner decided on 2026-12-13 to stop after T3 | | | (would have been Drill, set 2 → Flashcards, set 1) |

## 2. Per-tester results (from each tester's results screen)

Scores are “right of total”. “New faces only” leaves out people the tester knew before.

| Tester | Version | Study time | Ended by | Practice (cards shown / questions, right, learned) | Test: all faces | Test: new faces only | Ease 1–5 | Sure 1–5 | Retest: new faces only (date) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | Flashcards | 0:48 | Tester (“I'm ready for the test”) | 16 card views, 11 answers shown | 2 of 12 | 2 of 12 | 5 | 3 | |
| T1 | Drill | 5:00 | Time ran out | 54 questions, 34 right, 9 of 12 learned | 9 of 12 | 9 of 12 | 5 | 4 | |
| T2 | Flashcards | 2:03 | Tester (“I'm ready for the test”) | 53 card views, 28 answers shown | 6 of 12 | 6 of 12 | 5 | 3 | |
| T2 | Drill | 4:31 | Learned all 12 | 55 questions, 37 right, 12 of 12 learned | 12 of 12 | 12 of 12 | 4 | 4 | |
| T3 | Flashcards | 5:00 | Time ran out | 42 card views, 41 answers shown | 10 of 12 | 10 of 12 | 3 | 2 | |
| T3 | Drill | 4:00 | Learned all 12 | 53 questions, 36 right, 12 of 12 learned | 12 of 12 | 12 of 12 | 5 | 3 | |
| T4 | Flashcards | | | | | | | | |
| T4 | Drill | | | | | | | | |

| Tester | Would open on the Metro | Why (their words, with consent) | Knew before (count) | Moderator overrides (count, why) | Hints given |
| --- | --- | --- | --- | --- | --- |
| T1 | Drill | “Drill, it really hammers you with repetition and tests your weaknesses.” (typed in the app; agreed to be quoted anonymously) | 0 | 0 (automatic scoring rechecked, no changes needed) | None |
| T2 | Drill | “Drill is a lot easier to use, and sort of force you to really do repetition. Flashcards has its own usages though. I want to say that there is a quality-of-life change you should make: in Blitz's Round 1 multiple choice, if you get an option correct, it barely gives you time to read over the response, whereas if you get it wrong, then you only get the option to read.” (typed in the app; “Blitz” means Drill; agreed to be quoted anonymously) | 0 | 0 (automatic scoring rechecked, no changes needed) | None |
| T3 | Drill | No note typed. Moderator's account: she had few comments and also liked Drill (relayed, not her words) | 0 | 0 (automatic scoring rechecked, no changes needed; see “Manbrough” below) | |
| T4 | Not run | | | | |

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

### What T3's numbers show (facts from the result)

- **Recorded as tester number 1.** The tester-number box starts at the next number *on that browser*, and this browser
  hadn't run the test before, so it showed 1. T3 therefore got T1's order and sets (Flashcards with set 1, then Drill
  with set 2). The order matches the plan for T3; only the sets differ. The raw file still says “T1”; this log calls
  the session T3.
- **T3 used the full 5:00 on Flashcards** (42 card views, the answer shown 41 times), unlike T1 and T2, and scored
  10 of 12. **Drill: 12 of 12, all faces learned in 4:00**, so less study time than Flashcards and a higher score.
- **Ease was lower for Flashcards** (3 vs. 5), and so was “sure” (2 vs. 3).
- **One borderline answer:** “Manbrough” for Jace Yarbrough is two letters off, and the rule allows one. It's kept as
  wrong, consistent with T1 and T2. Counting it would make Flashcards 11 of 12 and change no conclusion.
- **Device:** a computer, not a phone.
- Raw result: [p3-data/T3.txt](p3-data/T3.txt) and [p3-data/T3-rounds.csv](p3-data/T3-rounds.csv).

## 3. Summary (copy from “All results”): final, T1–T3

| | Flashcards | Drill |
| --- | --- | --- |
| Testers (complete sessions) | 3 | 3 |
| Names right per tester | T1 2 · T2 6 · T3 10 (of 12) | T1 9 · T2 12 · T3 12 (of 12) |
| Share right, new faces only | 18 of 36 (50%) | 33 of 36 (92%) |
| Median study time | 2:03 (0:48 and 2:03 stopped early; 5:00 time ran out) | 4:31 (5:00 time ran out; 4:31 and 4:00 all learned) |
| Average ease (1–5) | 4.3 (5, 5, 3) | 4.7 (5, 4, 5) |
| Average “sure” (1–5) | 2.7 (3, 3, 2) | 3.7 (4, 4, 3) |
| Latest retest, new faces only | not run | not run |

- Did better with (share of new faces right): Drill 3 · Flashcards 0 · same 0
- Would open on the Metro: Drill 3 · Flashcards 0 · no preference 0
- Went first: Flashcards 2 · Drill 1

**Study time, the main caveat, after three testers.** T1 and T2 stopped Flashcards early by their own choice and studied
with Drill about three times as long. T3 is the exception: she used all 5:00 on Flashcards and still did better with
Drill, which she finished in 4:00. Names right per minute of study were 2.5, 2.9 and 2.0 with Flashcards, and 1.8, 2.7
and 3.0 with Drill (a rough measure, since learning doesn't add up evenly by the minute). So these results show that
**all three recalled more after Drill. For two of them, much of the difference came from practising longer with
Drill, after stopping Flashcards early. T3 did better with Drill even with less time.** They don't show that Drill is
faster per minute in general. The testers' own words point the same way: T1 “overconfidence … went through all of them
and choked”, T2 “sort of force you to really do repetition”.

**Face sets don't explain it.** Drill beat Flashcards on both sets: on set 1, Drill 12 (T2) vs. Flashcards 2 (T1) and
10 (T3); on set 2, Drill 9 (T1) and 12 (T3) vs. Flashcards 6 (T2).

## 4. Expected vs. actual (PRD §4.3)

| Hypothesis | Expected | Actual | Held? |
| --- | --- | --- | --- |
| H1: more new faces right after Drill | Drill's share higher, for most testers | Higher for all three testers: 9 vs. 2, 12 vs. 6, 12 vs. 10 of 12 (92% vs. 50% pooled). T1 and T2 spent about three times as long on Drill; T3 spent less | Yes, with the study-time caveat |
| H2: Flashcards feel easier; confidence after Flashcards runs ahead of the score | Flashcards ease ≥ Drill ease; Flashcards “sure” ≥ Drill “sure” | Ease: Flashcards 5, 5, 3 vs. Drill 5, 4, 5 (averages 4.3 vs. 4.7). “Sure”: Flashcards 3, 3, 2 vs. Drill 4, 4, 3. The rating is asked after the test, so it can't show overconfidence during study; T1 described that in words, and T1 and T2 stopped Flashcards early | No on both ratings. Overconfidence during study: described by T1 |
| H3: the gap holds on the retest | Same direction a day or more later | Not tested: no retest was run (decided 2026-12-13, after T1) | — |

**Decision rule result** (from the plan, §6: Drill recommended / Flashcards recommended / no clear winner): **Drill
recommended** (final, three testers). All three conditions hold: Drill did better for 3 of 3 testers; the pooled share
is 42 points higher (10 needed); Drill's average ease is 4.7 (3 needed).

**What this does not show:** that Drill is faster per minute in general (see the study-time caveat in §3); anything
about recall a day or more later (no retest); results for a larger or broader group (three testers; one works on the
Hill, two are friends, so proxies; two used a computer, not a phone). The rotation is incomplete: Flashcards
went first for T1 and T3, Drill only for T2, and Drill had face set 2 twice (T3 was recorded as tester number 1). Two
Drill scores were 12 of 12, the maximum, so the test can't show how much further ahead Drill might be. The typed test
may also favour Drill, which practises typing (plan §12).

## 5. Problems observed (the source for the improvement)

| Tester | Version / screen | What happened (observed, not guessed) | Hint needed? | How often |
| --- | --- | --- | --- | --- |
| T1 | Flashcards, study | Ended study at 0:48 after about one pass (16 card views, 11 answers shown), rated ease 5, then typed 2 of 12 names. Asked why: “overconfidence … went through all of them and choked”; also tired | No | 2 of 3 testers stopped Flashcards early (T2 too; T3 used the full 5:00) |
| T1 | Drill, study | Ran out of time with 9 of 12 faces learned (54 questions, 34 right) | No | 1 of 3 (T2 and T3 learned all 12) |
| T1 | Drill, test | Typed “Gallrein” for Brent Taylor (and correctly for Ed Gallrein): two faces in the same set mixed up | No | 2 of 3 testers mixed up Taylor and Gallrein (T2 too; T3 got both right) |
| T2 | Drill, step 1 (pick the name) | Asked in the note for more time to read after a right answer: “if you get an option correct, it barely gives you time to read over the response, whereas if you get it wrong, then you only get the option to read.” Confirmed in the code: a right answer moves on by itself after 1.3 seconds; a wrong one waits for Continue | No | Raised by 1 of 3 |
| T2 | Flashcards, study | Ended study at 2:03 of 5:00 after about four quick passes (53 card views), then typed 6 of 12 names | No | 2 of 3 stopped early |
| T2 | Flashcards, test | Typed “Taylor” for Ed Gallrein and Bob Brooks, left Brent Taylor blank | No | 2 of 3 mixed up Taylor and Gallrein |
| T3 | Flashcards, test | Typed “Manbrough” for Jace Yarbrough (two letters off; scored wrong by the one-letter rule) and left Sam Forstag blank | | 1 of 3 |
| | | | | |

## 6. One improvement from this testing (PRD §5.1)

Pick **one problem from section 5** that you actually saw. Send it to Claude Code, then retest just that part with a
tester and save before/after screenshots.

**Drill waits for Continue after every answer (from T2).**

| Field | Record |
| --- | --- |
| Observed problem (tester, version, what happened) | T2 (in person, on a computer) wrote in the app: “in Blitz's Round 1 multiple choice, if you get an option correct, it barely gives you time to read over the response, whereas if you get it wrong, then you only get the option to read.” Confirmed in the code: a right answer moved on by itself after 1.3 seconds, while a wrong answer waited for Continue. Measured while checking it: on phones, the feedback and Continue appear 165–357 px below the screen after any answer (375 × 667: 357 px; 375 × 760: 249 px; 390 × 844: 165 px; they fit on a 1280 × 800 laptop). So on a phone, a right answer showed little more than the word “Correct” before the next face. |
| Change made | Every answer, right or wrong, waits for **Continue** (tap, Enter or Space). On a phone, the page glides down just far enough to show the feedback and Continue, never so far that the feedback goes under the header; with reduced motion it jumps instead; on a laptop, where it already fits, nothing moves. Continue brings the next face back to the top. Commit `28ffccc`. |
| Before (screenshot / commit) | Commit `4839bc1`, taken on a 375-px phone from the code before the change: [before-right-answer-0.3s.png](p3-before-after/before-right-answer-0.3s.png) (“Correct”, details below the screen), [before-right-answer-1.6s.png](p3-before-after/before-right-answer-1.6s.png) (the next face is already up), [before-wrong-answer-0.3s.png](p3-before-after/before-wrong-answer-0.3s.png) (a wrong answer, which stays). |
| After (screenshot / commit) | [after-right-answer-1.6s.png](p3-before-after/after-right-answer-1.6s.png) (still showing at 1.6 s, with the name, seat, details and Continue on screen; still there at 5 s), [after-right-answer-0.3s.png](p3-before-after/after-right-answer-0.3s.png), [after-wrong-answer-0.3s.png](p3-before-after/after-wrong-answer-0.3s.png) (a wrong answer behaves the same way). |
| Automated checks | 5 new browser checks: a right answer is still showing after 3 s; on a phone, the feedback and Continue are on screen; the next face starts at the top; with reduced motion it jumps at once; on a laptop the page doesn't move. All pass: 50/50 Prototype 3 browser checks, 106/106 other browser checks, 30/30 fixture checks, 64/64 unit tests. |
| Retest (what, who) | T2, remote by text (their choice), on 2026-12-13 after the change went live (deploy of commit `012492d`). T2 was asked to use a phone, refresh, answer about five faces at `#congress-drill`, then text back four answers. The device wasn't confirmed, and no one watched. |
| Actual result after the change | T2's replies, verbatim (agreed to be quoted anonymously): enough time to read the card after a right answer, “Yep!”; found Continue on their own or had to look for it, “Nope!” (read as: didn't have to look); tapping Continue every time slow or annoying, “Not at all”; better, worse or the same, “Better, I get to read a little bit more about this person like what seat they're in and where they're from”. **The problem T2 raised is solved for T2.** One remote tester, self-reported. |
| What's still not solved | Each right answer now costs one more tap, so Drill is a little slower and less “snappy” than I1 asked for. On a small phone the face scrolls mostly out of view while you read the details. The Quick quiz from Prototype 2 has the same below-the-screen Continue on phones and wasn't changed. All three test sessions used the old timing, so the A/B results describe the old Drill. |

**Retest script (about 3 minutes; T2 if possible).** Use a phone if you can, since the scrolling part only happens on
small screens. Note the device either way. Open `https://usuriouscape607.github.io/faces-of-the-new-congress/#congress-drill`
and refresh once, so the new version loads.

1. Say: “Last time you said Drill moved on too fast after a right answer. I changed it. Answer about five faces the way
   you normally would, and say what you notice.” Don't point out the Continue button.
2. Watch without helping: after a right answer, do they read the card (name, seat, background) before going on? Do
   they find Continue on their own, and how (tap, scroll, Enter)?
3. Then ask:
   - “After a right answer, did you have enough time to read the card?”
   - “Did tapping Continue every time feel slow or annoying?”
   - “Is this better, worse or about the same as before? Why?”
4. Write their answers in their words in the two rows above, with the device and whether they found Continue without help.
