# AI Prototype PRD — where each requirement stands (as of 2026-11-30)

The PRD (GBUS-4409/5409, Nov 9, 2026) asks for a Google Doc of **at most 2 pages** with five sections and a prototype
link, plus a **Data & Testing** subfolder. Grading is out of 10. Below: what exists, what is missing, and who has to do it.
Items marked **You** need real people and can't be produced by building.

**Target user (settled):** a professional who meets members of Congress for business and must get to know a large group
of new members after the 2026 midterm *elections*. The problem came from a contact of the instructor who has exactly
this need. That account is second-hand: it shows the problem is real to someone, but an interview with that person (or
someone in the same role) is what counts as evidence.

| Rubric item (points) | What exists now | Missing | Who |
| --- | --- | --- | --- |
| 1.1 Problem, target user, goals, pain points (1.0) | The problem as relayed by the instructor's contact; the product scope | Goals and pain points in the user's own words | You |
| 1.2 Research + ≥ 1 real user interview (1.0) | October interviews were on other concepts (don't count) | **Interview the contact, or someone in the same role**: [INTERVIEW_GUIDE.md](INTERVIEW_GUIDE.md) | **You** |
| 2.1 Existing solutions, strengths/limits (1.0) | Candidate list below (verify before citing) | Short comparison on the criteria the interviewee cares about (speed before a meeting, accuracy, cost) | You (+ Claude can draft) |
| 2.2 Unmet needs grounded in research (1.0) | Hypotheses only | Tie each unmet need to something the interviewee or testers said | You |
| 3.1 Solution, features, journey (1.0) | Live site: study by state/chamber, face → name and name → face quizzes, review misses, browse, search, sources on every card | Write-up | Claude can draft |
| 3.2 Tools and when AI is/isn't appropriate (1.0) | Claude Code built it; **no AI in the product** (fixed rules for cards and scoring, so no invented facts or mismatched faces); deterministic data pipeline; licences checked by rules | Write-up | Claude can draft |
| 4.1 Data sources, access, limits (0.5) | README “How the roster was built”; [SPOT_CHECKS.md](../../data/roster-build/SPOT_CHECKS.md) (13/14 confirmed, 0 contradicted); unofficial status; 2 people without licensed photos; 4 open seats; no committee data yet (assigned in December–January) | Write-up | Claude can draft |
| 4.2 Testing with ≥ 2 different target users (1.0) | Protocol with meeting-prep tasks: [USER_TEST_PROTOCOL.md](USER_TEST_PROTOCOL.md) | **Two sessions** with people who meet Congress for work (proxies only if necessary, stated as a limitation) | **You** |
| 4.3 Results: expected vs. actual, pass/fail, feedback (0.5) | System checks: [FIXTURE_RESULTS.md](FIXTURE_RESULTS.md) (30/30, Cases A–D); 99 browser checks in CI | The user rows of the results log | **You** |
| 5.1 One improvement from testing, before/after (1.0) | Nothing yet, on purpose: it must come from what testers do | Observed problem → change → retest → screenshots | **You** observe, Claude builds |
| 5.2 Functional prototype / accessible demo (0.5) | https://usuriouscape607.github.io/faces-of-the-new-congress/ (public) | — | Done |
| 5.3 Limitations and next steps (0.5) | README “What's not done” | Add what testing shows | Claude can draft |

**Also:** remove personal information from interviews and test notes (I1, R1, R2; no employers); share the Drive folder
with the instructor and submit the link on Canvas.

## What the clarified user settles, and what it doesn't

Settled:
- **Who it's for:** professionals preparing to meet new members, not students studying for an exam. The "midterms"
  are the elections.
- **Whose scope decisions count:** the user's needs, not a course syllabus. For example, which states matter, and whether
  a House member moving to the Senate counts as new.
- **That the problem exists for someone real.** That strengthens 1.1, as long as the write-up says it was relayed by the
  instructor and then confirmed (or not) in an interview.

Still open:
- **Evidence:** an interview and two tests with people in that role. The instructor's description is a lead, not an interview.
- **Which information matters most at a glance:** for example committee, pronunciation, issues or staff. Committee
  assignments aren't made until December–January, so they couldn't be shown yet in any case.
- **Whether testers can be the real audience.** Classmates are proxies, so say so if you use them.

## Fastest path today

1. **Ask Zara for a 15-minute call with her contact** (or reach anyone who meets members for work) and interview them.
2. **Test with two people** using the protocol. The interviewee can be one of them; the PRD allows it.
3. **Pick one problem you actually saw**, send it to Claude Code, retest that task, and save before/after screenshots.
4. **Bring the notes back**; Claude can draft the two-page PRD from the evidence, keeping said vs. assumed apart.

## Existing solutions for this user (verify each before citing; ask the interviewee which they use)

| Option | What it offers | Likely limits for this job (confirm with users) |
| --- | --- | --- |
| Paid government-affairs platforms with member profiles (e.g. Bloomberg Government, CQ, Politico Pro, Quorum, LegiStorm) | Profiles, photos, committees, staff, often early profiles of members-elect | Paid; built for reading, not for practising face recognition |
| Printed or app congressional directories with photos (pocket directories) | Photo + basic facts, portable | New editions after the new Congress is seated; no practice or review |
| Official House/Senate and Congress.gov member pages | Authoritative profiles | Show the 119th Congress until January 3, 2027 |
| Wikipedia “List of new members of the 120th United States Congress” | Names, photos, seats, cited race calls | A table to read; unofficial; changes with edits |
| News “meet the new members” pages; House orientation photos on social media | Photos and short bios | Scattered; not built for recall |
| General flashcard apps (Quizlet, Anki) | Practice and spaced review | Someone has to build and verify the deck and find licensed photos |

## Decisions the write-up should state plainly
- **Scope:** entrants to the 120th Congress after the 2026 elections, both chambers; first-time and returning members;
  House → Senate movers off by default, one click to include. Users can narrow to their states or chamber.
- **Unofficial roster:** race calls, not certified results; labeled on every screen and card. For people preparing
  before January, being early and clearly labeled beats waiting for official lists.
- **No AI in the product:** cards, questions and scoring are fixed rules over the roster file. A model could invent a fact or
  mismatch a face and a name, which is the costliest mistake before a meeting.
