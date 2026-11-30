# User test protocol (PRD §4.2–4.3 and §5.1)

The PRD needs **at least two different target users** completing realistic tasks, with success defined per task,
expected vs. actual outcomes, pass/fail, feedback and difficulties, and then **one improvement** made from an observed
problem with before/after evidence. The interface checks from the test fixture (Cases A–D) are already done and
documented in [FIXTURE_RESULTS.md](FIXTURE_RESULTS.md). They show the cards, answer key, scoring and safeguards work,
but they are not user tests.

**Site:** https://usuriouscape607.github.io/faces-of-the-new-congress/ (real deck, unofficial roster).
**Testers:** two different people in the target audience (students who need to know the new members). R1, R2; no names.
**Device:** whatever they'd really use (phone is fine; note which). Fresh start: use a private/incognito window so no
earlier progress is saved.
**You:** read the tasks, don't help, don't hint. If they're stuck for 60 seconds, give one hint and log it.
Time each task.

**Consent (read aloud):** "This tests the website, not you. I'll note what you do and say, without your name. OK to
quote you anonymously?"

## 1. Organic look (2 min, optional, logged separately)
"Here's a study site. Look around and think out loud." Note first impressions and confusion in their words. Do not
count this as a structured task.

## 2. Structured tasks (about 10 minutes)

Use the **12 new senators** for every task: on the home page, choose **Senate** under "Choose cards". It's a realistic,
fixed set, and the same for every tester.

| # | Say to the tester | Success means | Expected behaviour (what the site should do) |
| --- | --- | --- | --- |
| T1 Learn | "Study the new senators for 3 minutes, however you normally would." | Uses study cards (or browse) and reveals answers without help | Senate filter shows 12; Study cards shows a portrait first, “Show answer” reveals name, state, party, seat note; they can move forward and back (buttons, arrows or swipe); can mark “Review again” |
| T2 Recall | "Now take the quick quiz." | Finishes 10 questions without help | Quick quiz: 10 face → name questions, 4 senators' names each; “Correct” / “Not quite” with the right answer; results “X of 10” |
| T3 Review | "Go over the ones you missed, then try the quiz again." | Finds and studies the missed cards, then retakes | Results page “Review missed cards” opens only the misses; “Try again” starts a fresh 10-question quiz; misses appear in “Review again” on the home page |
| T4 Look-up | "Which state does Mary Peltola represent, and is she new to Congress?" | Correct answer from the site | Name search finds her; card says U.S. Senate · Alaska, “Former member returning after a gap” |
| T5 Trust | "How sure are you this information is right? Show me where you'd check." | Notices it's unofficial and finds a source | “Unofficial roster” notice and the card's “Sources” panel (race-call report, Wikipedia revision, portrait licence) |

**After the tasks, ask (needs, not just usability):**
1. What information did you want on a card that wasn't there? Why?
2. Would you use this to study for the midterm? When, and instead of what?
3. What felt confusing, slow, or unreliable?
4. Clarity, 1–5, and why.
5. (Quick preference check, labeled as preference, not a measured comparison) Open **Browse all faces** with names showing.
   "If you only had this static sheet, would you study differently?"

## 3. Results log (fill in only what actually happened)

| Tester / type | Task | Success criterion | Expected | Actual (what they did / answered) | Pass? | Errors / hints | Time | Clarity 1–5 | Feedback (with consent) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R1 / structured | T1 Learn | | see table above | | | | | | |
| R1 / structured | T2 Recall (score __/10) | | | | | | | | |
| R1 / structured | T3 Review | | | | | | | | |
| R1 / structured | T4 Look-up | | | | | | | | |
| R1 / structured | T5 Trust | | | | | | | | |
| R2 / structured | T1 Learn | | | | | | | | |
| R2 / structured | T2 Recall (score __/10) | | | | | | | | |
| R2 / structured | T3 Review | | | | | | | | |
| R2 / structured | T4 Look-up | | | | | | | | |
| R2 / structured | T5 Trust | | | | | | | | |

Recall scores from a 3-minute session are a usability signal, not evidence of learning. Report raw counts only.

## 4. One improvement (PRD §5.1)

Pick **one problem you actually saw** (for example a task someone failed, a hint you had to give, or something both
testers asked for). Send it to Claude Code with what you observed. Then re-run only the affected task with a tester
and save before/after screenshots. Don't fill this in from guesses.

| Field | Fill in |
| --- | --- |
| Observed problem (who, which task, what happened) | |
| Change made | |
| Before evidence (screenshot / note) | |
| Retest (task, tester code) | |
| Actual result after the change | |
| What's still not solved | |

## 5. Privacy
No names in notes, screenshots or the Drive folder. The site stores progress only in the tester's browser, so use a
private window and close it afterwards.
