# Interview and review notes (2026-11-30)

Recorded as reported by the builder (Alex) after the sessions. No names or employers. Anything not reported is left
blank rather than estimated. Confirm consent before quoting anyone in the PRD.

## I1 — interview: Hill staff member who follows the new members

Quote (as reported):

> "Right so, again. I need a product where I can pull something on my phone, sort of like quizlet but snappy and quick
> flashcards where I'm in transit and I can review congressmember's names, not too complicated, match to faces. Again I
> need to know about the new people coming to the hill and watching them. I could do Quizlet, I suppose, but there would
> be something nice that's much more tailored to exactly my problem, which is remembering all these new Congressmen"

What this gives the PRD (said, not assumed):
- **Context of use:** on a phone, in transit, in short sessions.
- **Job:** remember the new members by matching names to faces, and keep track of them ("watching them").
- **Constraints:** quick, "snappy", "not too complicated".
- **Existing alternative:** Quizlet (he could use it); the gap is a tool "much more tailored to exactly my problem".
- **Scope:** "the new people coming to the hill".

## Reviews: two reviewers ran through the prototype

| Reviewer | Who | What was reported |
| --- | --- | --- |
| R1 | The Hill staff member (I1) | Clarity "basically instant"; got the hang of it within 1–2 minutes. Wanted to isolate **only the new House members, not senators**. |
| R2 | Suburban tester | Clarity "basically instant"; got the hang of it within 1–2 minutes. Wanted **district lookup** (said in the session; not in her written review). |
| Both (as reported) | — | Also mentioned **broader coverage** of members of Congress ("broader congressmen"), beyond the new ones. |

Not reported (add if you have them): per-task times and pass/fail, quiz scores, a 1–5 clarity number, device used.

## Open question for the write-up
R1's "only the new House members": the home page already has a **House** filter, and the quiz follows it. Find out
whether he didn't notice it, or wants it to stay selected every time he opens the site in transit. Each points to a
different fix, so ask before building one.
