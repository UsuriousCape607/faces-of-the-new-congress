# AI Prototype PRD — where each requirement stands (as of 2026-11-30)

The PRD (GBUS-4409/5409, Nov 9, 2026) asks for a Google Doc of **at most 2 pages** with five sections and a prototype
link, plus a **Data & Testing** subfolder. Grading is out of 10. Below: what already exists, what is still missing, and
who has to do it. Items marked **You** need real people and can't be produced by building or by Claude.

| Rubric item (points) | What exists now | Missing | Who |
| --- | --- | --- | --- |
| 1.1 Problem, target user, goals, pain points (1.0) | Product brief: students who must recognize the people entering the 120th Congress for a midterm | Grounding in what a real student said | You |
| 1.2 Research + ≥ 1 real user interview (1.0) | October interviews were on other concepts, so they don't count (the test fixture says so) | **One interview on this problem**: [INTERVIEW_GUIDE.md](INTERVIEW_GUIDE.md) | **You** |
| 2.1 Existing solutions, strengths/limits (1.0) | Candidate list below (verify before citing) | Short comparison using criteria your interviewee cares about | You (+ Claude can draft) |
| 2.2 Unmet needs grounded in research (1.0) | Hypotheses only | Tie each unmet need to something the interviewee or testers said | You |
| 3.1 Solution, features, journey (1.0) | Live site; README “What it does”; study → quiz → review loop; browse; name → face | Write-up | Claude can draft |
| 3.2 Tools and when AI is/isn't appropriate (1.0) | Claude Code built it; **no AI in the product** (fixed rules for cards and scoring, so no invented facts); Python pipeline for data; Wikimedia licences checked by rules | Write-up | Claude can draft |
| 4.1 Data sources, access, limits (0.5) | README “How the roster was built”, [SPOT_CHECKS.md](../../data/roster-build/SPOT_CHECKS.md) (13/14 confirmed, 0 contradicted), unofficial status, 2 people without licensed photos, 4 open seats | Write-up | Claude can draft |
| 4.2 Testing with ≥ 2 different target users (1.0) | Protocol ready: [USER_TEST_PROTOCOL.md](USER_TEST_PROTOCOL.md) | **Two sessions** | **You** |
| 4.3 Results: expected vs. actual, pass/fail, feedback (0.5) | System checks: [FIXTURE_RESULTS.md](FIXTURE_RESULTS.md) (30/30, Cases A–D); 99 browser checks in CI | The user rows of the results log | **You** |
| 5.1 One improvement from testing, before/after (1.0) | Nothing yet, on purpose: it has to come from what testers do | Observed problem → change → retest → screenshots | **You** observe, Claude builds |
| 5.2 Functional prototype / accessible demo (0.5) | https://usuriouscape607.github.io/faces-of-the-new-congress/ (public), repo on GitHub | — | Done |
| 5.3 Limitations and next steps (0.5) | README “What's not done” (certification, open seats, missing photos, Wikipedia-derived lines, TX-22 unconfirmed) | Add what testing shows | Claude can draft |

**Also in the PRD:** remove personal information from interviews and test notes (use I1, R1, R2); share the Drive folder
with the instructor and submit the link on Canvas.

## Fastest path today

1. **Interview one student** (15 min) with the interview guide. This fills 1.2 and gives 2.2 its grounding.
2. **Test with two students** (about 15 min each) using the protocol. The interviewee can be one of them; the PRD allows it.
3. **Pick one observed problem**, send it to Claude Code, retest that task, and save before/after screenshots (5.1).
4. **Bring the notes back**; Claude can then draft the two-page PRD from the evidence, keeping what people said
   separate from assumptions.

## Existing solutions to look at (verify each before citing)

| Option | What to check | Likely limits for this task (confirm with users) |
| --- | --- | --- |
| Wikipedia “List of new members of the 120th United States Congress” | Names, photos, seats, cited race calls | A table to read, not practice; unofficial; edits change it |
| News “meet the new members” pages and galleries | Photos and short bios | Scattered, paywalls, not built for recall |
| Official House/Senate and Congress.gov member pages | Authoritative profiles | Still show the 119th Congress until January 3, 2027 |
| House orientation photos (House Creative Services posts) | Recent photos of members-elect | Social posts, not a study tool |
| General flashcard apps (Quizlet, Anki) | Whether a deck for the 120th exists; how long making one takes | Someone has to build and verify the deck and find licensed photos |
| Google Images | How students find faces today | Wrong-person risk; no review of misses |

## Decisions the write-up should state plainly
- **Scope:** entrants to the 120th Congress after the 2026 midterms, both chambers; first-time and returning
  members; House → Senate movers off by default. If the course defines “new” differently, say so and filter.
- **Unofficial roster:** race calls, not certified results; labeled on every screen and card.
- **No AI in the product:** cards, questions and scoring are fixed rules over the roster file, because a model could
  invent or mismatch a face and a name, and that is the costliest error here.
