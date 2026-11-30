# Interview and review notes (2026-11-30)

Recorded as relayed by the project owner (Alex). No names or employers. Anything not supplied is left blank rather than
estimated. **Confirm permission before quoting anyone verbatim** in the PRD or other shared material.

## I1 — interview: a person who works on the Hill

Quote (as relayed):

> "Right so, again. I need a product where I can pull something on my phone, sort of like quizlet but snappy and quick
> flashcards where I'm in transit and I can review congressmember's names, not too complicated, match to faces. Again I
> need to know about the new people coming to the hill and watching them. I could do Quizlet, I suppose, but there would
> be something nice that's much more tailored to exactly my problem, which is remembering all these new Congressmen"

What this supports (said, not assumed):
- **Context of use:** on a phone, in transit, in short sessions.
- **Job:** remember the new members by matching names to faces, and keep track of them ("watching them").
- **Constraints:** quick, "snappy", "not too complicated".
- **Existing alternative:** Quizlet (he could use it); the gap is a tool "much more tailored to exactly my problem".
- **Scope:** "the new people coming to the hill".

## Reviews of the prototype

Source: the owner's written review notes, plus what the owner said in chat. The written notes don't give tasks, session
length, task outcomes, times or quiz scores, so none are recorded here.

### R1 — general-public reviewer (suburban)

Written feedback (as provided):

> "I liked your website very much . It would be a good way for media and staffers to get to know the incoming
> congressional representatives. I think that it would be also a good idea to put existing representatives in the
> system as well because may people may know who is currently a representative."

Also reported by the owner in chat (not in her written review): she wanted **district lookup**.

Supports: she liked the site; she names media and staffers as likely users; she suggests adding **current
representatives**. That is a request for broader coverage, not evidence that current and incoming members belong in one
deck; a separate current-members deck would be the way to do it.

### R2 — prospective Hill staffer (expects to work in the House this spring)

Written feedback (as provided):

> "This is actually gonna really help for when I'm on the hill and taking notes during hearings, it's important to just
> know these guys from heart, and all the new faces are gonna make it all the much harder. I think it would be helpful to
> have an option to separate the senators from the reps so you can just quiz on the reps, that's just my thoughts since
> most of the senators that are new, they're high profile and easy to remember but there's dozens of new reps, and I'm
> working in the house so :P"

Supports: face–name recall helps with **note-taking during hearings**; asks for a way to **quiz only House members**,
because new senators are high-profile and there are "dozens of new reps".

Whether R2 is the same person as I1 isn't stated, so they're kept apart.

### Both reviewers (as reported by the owner in chat)
Clarity "basically instant"; both got the hang of it within 1–2 minutes.

## What the current build already does about these
- **House-only quiz (R2):** this already worked when R2 reviewed the site (choose **House**, then **Quick quiz**), so the
  request suggests it wasn't easy to see. Since Nov 30 the choice reads **House reps** under “Who do you want to
  practice?” and the quiz button says “10 questions from 112 House reps”; see improvement 2 in
  [IMPROVEMENT.md](IMPROVEMENT.md). Retest task: "Quiz yourself on only the new House members", noting whether they find
  it without help.
- **District lookup (R1):** added after testing; see [IMPROVEMENT.md](IMPROVEMENT.md).
- **Current representatives (R1):** not included; the deck covers only people new to Congress. Possible next step.
