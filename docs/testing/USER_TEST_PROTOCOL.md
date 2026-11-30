# User test protocol (PRD §4.2–4.3 and §5.1)

The PRD needs **at least two different target users** completing realistic tasks, with success defined per task,
expected vs. actual outcomes, pass/fail, feedback and difficulties, then **one improvement** made from an observed
problem with before/after evidence. The interface checks from the test fixture (Cases A–D) are already done and
documented in [FIXTURE_RESULTS.md](FIXTURE_RESULTS.md); they show the cards, answer key, scoring and safeguards work,
but they are not user tests.

**Site:** https://usuriouscape607.github.io/faces-of-the-new-congress/ (real deck, unofficial roster from race calls).
**Testers:** two different people who meet members of Congress for work (the instructor's contact, colleagues of theirs,
government relations or advocacy staff, former Hill staff). If you can only reach proxies (for example classmates), test
anyway, and say so in the PRD as a limitation. Codes R1, R2; no names or employers.
**Device:** what they'd really use before a meeting (often a phone; note which). Use a private/incognito window so no
earlier progress carries over.
**You:** read each task, then stay quiet. If they are stuck for 60 seconds, give one hint and log it. Time each task.

**Consent (read aloud):** "This tests the website, not you. I'll note what you do and say, without your name or
employer. OK to quote you anonymously?"

## 1. Organic look (2 min, optional, logged separately)
"Here's a site for getting to know the new members of Congress. Look around and think out loud." Note first impressions
and confusion in their words. Don't count this as a structured task.

## 2. Structured tasks (about 12 minutes)

| # | Say to the tester | Success means | Expected path on the site today |
| --- | --- | --- | --- |
| T1 Prep for a state | "Next month you have meetings with the new members from Texas. Use the site to get ready." | Narrows to Texas and studies those cards without help | Home → **More filters** → State: Texas → **Study cards** (15 cards: 14 House, 1 Senate) → “Show answer”, Next/swipe |
| T2 Reception | "Tonight you're at a reception where the new senators will be. Check you'd recognize them." | Finishes a quiz on the senators without help | Under “Who do you want to practice?” choose **Senators** (12) → **Quick quiz** (“10 questions from 12 senators”): face → name questions, 4 senators' names each, results “X of 10”. *Watch:* the Texas filter from T1 stays on until cleared (More filters → Clear); note whether they notice. |
| T3 Meeting in 10 minutes | "In ten minutes you meet the new member for Arizona's 6th District. What should you know?" | Says the right name, party, and one background or seat fact | **Since Nov 30 (after testing):** type “AZ-6” or “Arizona 6” in the look-up box → **JoAnna Mendoza** → Open card: Democratic, defeated Juan Ciscomani (R), background U.S. Marine Corps. *Before the change* there was no district search: More filters → State: Arizona → Browse (3 people) → find the AZ-6 card. |
| T4 Fix your misses | "Go over the ones you missed in the quiz, then try it again." | Studies only the missed faces, then retakes | Results → **Review missed cards** (only the misses) → back → **Try again** (fresh 10 questions); misses also collect under **Review again** on the home page |
| T5 Trust | "Would you rely on this before a meeting? Show me how you'd check a card." | Notices it's unofficial and finds a source | “Unofficial roster” notice on the home page; the card's **Sources** panel (race-call report, pinned Wikipedia revision, prior-service record, photo licence) |

**After the tasks, ask about needs, not only usability:**
1. What did you want on a card that wasn't there (pronunciation, committee, issues, staff, office)? Why does it matter in a meeting?
2. Before which kind of meeting or event would you actually open this? On what device?
3. What would you use instead today, and what would make this worth switching to?
4. What felt confusing, slow, or unreliable?
5. Clarity, 1–5, and why.

## 3. Results log (fill in only what actually happened)

| Tester / type | Task | Success criterion | Expected | Actual (what they did / said) | Pass? | Errors / hints | Time | Clarity 1–5 | Feedback (with consent) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R1 / structured | T1 Prep for a state | | see table above | | | | | | |
| R1 / structured | T2 Reception (score __/10) | | | | | | | | |
| R1 / structured | T3 Meeting in 10 minutes | | | | | | | | |
| R1 / structured | T4 Fix your misses | | | | | | | | |
| R1 / structured | T5 Trust | | | | | | | | |
| R2 / structured | T1 Prep for a state | | | | | | | | |
| R2 / structured | T2 Reception (score __/10) | | | | | | | | |
| R2 / structured | T3 Meeting in 10 minutes | | | | | | | | |
| R2 / structured | T4 Fix your misses | | | | | | | | |
| R2 / structured | T5 Trust | | | | | | | | |

A quiz score after a few minutes is a usability signal, not evidence that someone will recognize members in person.
Report raw counts only.

## 4. One improvement (PRD §5.1)

Pick **one problem you actually saw**: a failed task, a hint you had to give, or something both testers asked for.
Send it to Claude Code with what you observed, then re-run only that task with a tester and save before/after
screenshots. Candidates are whatever the testers hit; don't pick from guesses.

| Field | Fill in |
| --- | --- |
| Observed problem (tester code, task, what happened) | |
| Change made | |
| Before evidence (screenshot / note) | |
| Retest (task, tester code) | |
| Actual result after the change | |
| What's still not solved | |

## 5. Privacy
No names, employers or meeting details in notes, screenshots or the Drive folder. The site stores progress only in the
tester's browser; use a private window and close it afterwards.
