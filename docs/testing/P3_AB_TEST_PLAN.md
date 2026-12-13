# Prototype 3: Flashcards vs. Drill (user test plan)

**Course:** GBUS-4409/5409, AI Prototype 3 (prototype iteration). **Site:** https://usuriouscape607.github.io/faces-of-the-new-congress/#congress-test
(practice run with invented people: `#demo-test`). **Results log:** [P3_RESULTS.md](P3_RESULTS.md). Fill it in only with what happens.

## 1. Why this iteration

Prototype 2 built a verified, clearly labeled deck of the 131 people entering the 120th Congress and a study page for
it. It showed the deck could be built, but not how people should study it.

The instructor's feedback (Dec 8) asked for exactly that: “align on two versions, and have a target user test both
against certain metrics and see which one works best against those metrics.” Earlier research points to the same
question:

- **I1** (works on the Hill) wanted “snappy and quick flashcards where I'm in transit”, “sort of like quizlet”.
- **R2** (prospective House staffer) needs to “know these guys from heart” for note-taking in hearings, and said the many
  new House members are the hard part.

**The meaningful change:** a second way to study, **Drill**, plus a built-in test that compares it with the existing
**Flashcards** on the same faces, the same time limit and the same test. The data, rules and deck are unchanged, and
there is still no AI in the product.

**The question:** with five minutes to spare, does an app-led drill make more new faces stick than self-paced flashcards?

## 2. The two versions

| | A: Flashcards (Prototype 2) | B: Drill (new) |
| --- | --- | --- |
| Who sets the pace | The learner | The app |
| What the learner does | Looks at a face, says the name to themselves, taps **Show answer**, marks **I know this** / **Review again** | Picks the name from four (step 1); a few faces later, types it (step 2) |
| Feedback | The card itself | Right / Not quite, with the answer and card facts |
| What happens to a miss | The learner decides (Review again pile) | It comes back two faces later, back at step 1 |
| When a face counts as done | When the learner says so | When it's picked right and then typed right |
| Home page | **Study cards** | **Drill** (10 faces a round; review faces first) |

Drill accepts the last name only and allows one wrong letter in names of five letters or more (“Mendosa” for Mendoza).
Two-word surnames count from their last word or from both (“Wilpert”, “von Wilpert”).

## 3. Hypotheses (written before any session)

- **H1 (primary):** testers type more names right after Drill than after Flashcards, counting only faces they didn't
  know before. Why we expect it: Drill makes people *retrieve* each name, twice, and brings misses back. Flashcards let
  people look at the answer and judge for themselves. Research on retrieval practice (the “testing effect”; for example,
  Roediger & Karpicke, 2006, *Psychological Science*) points the same way. **Verify the citation before using it in the PRD.**
- **H2:** Flashcards feel easier (higher ease rating), and testers feel at least as sure after Flashcards as after
  Drill, even if they score lower. If so, people's sense of “I know this” overstates what they'll recall.
- **H3:** the gap holds, or grows, on a retest a day or more later. **Not run: on 2026-12-13, after T1, the owner decided to skip the retest because of the Monday deadline, so H3 is untested.**
- **Could go the other way:** in five minutes Flashcards can show all 12 faces several times, while Drill is slower per
  face and may not get through all 12. Flashcards also suit I1's “snappy and quick”. If Flashcards win or tie, that is
  a real result, not a failed test.

## 4. Metrics

| Metric | How it's measured | Primary? |
| --- | --- | --- |
| **Names right, new faces only** | Typed test after each round: each of the 12 faces once, in random order, no feedback. Scored by the rule above; the moderator can override a wrong call (marked “changed by moderator”). Faces the tester knew before are left out. | **Primary** |
| Names right, all faces | Same test, including faces known before | Secondary |
| Retest, new faces only | Both sets, 24 faces, no study, a day or more later | Secondary (closest to “recognize them next week”). **Not run** (see H3) |
| Study time used | Minutes until the tester tapped **I'm ready for the test**, Drill finished, or 5:00 ran out | Secondary |
| Ease | “How easy was [version] to use?” 1 (very hard) to 5 (very easy) | Secondary |
| Confidence | “How sure are you that you'd recognize these 12 people next week?” 1–5 | Secondary; compared with the score |
| Preference | “If you had five minutes on the Metro to learn new faces, which would you open?” plus why, in their words | Secondary |
| Practice done | Flashcards: cards shown, answers revealed. Drill: questions, right answers, faces learned | Context |
| Hints and problems seen | Moderator notes | Feeds the improvement (PRD §5.1) |

## 5. Design

- **Within-subjects.** Every tester uses both versions, on two different sets of faces. With only a few testers, each
  person acts as their own comparison, so differences between people (memory, interest in politics) cancel out.
- **Two matched sets of 12 first-time House members.** These are the people R2 found hardest. Both sets have the same
  party mix (8 Democrats, 4 Republicans), and no two surnames in the test are within one letter of each other. They are
  drawn from the roster with a fixed seed, so every tester gets the same sets (`npm run test-sets` prints them):
  - **Set 1:** Jasmine Clark (GA-13), J. D. Ford (IN-5), Robert White (DC Delegate), Melat Kiros (CO-1), Sam Forstag (MT-1),
    Marni von Wilpert (CA-48), Darializa Avila Chevalier (NY-13), Randy Villegas (CA-22), Jace Yarbrough (TX-32),
    Jessica Steinmann (TX-8), Jon Bonck (TX-38), Mark Lamb (AZ-5).
  - **Set 2:** Sean McCann (MI-4), Katy Padilla Stout (TX-23), Adrian Boafo (MD-5), LaKesha Womack (NC-14), Amish Shah (AZ-1),
    Bob Brooks (PA-7), Micah Lasher (NY-12), Jake Johnson (MN-1), Brent Taylor (TN-9), Joe Strada (FL-11), Jim Kingston (GA-1),
    Ed Gallrein (KY-4).
- **Rotation.** The tester number sets the order, so each version goes first equally often and gets each set equally
  often. Use 1, 2, 3, 4 in order. Four testers make one full rotation; with two, T1 and T2 still balance which version
  goes first.

  | Tester | Round 1 | Round 2 |
  | --- | --- | --- |
  | T1 | Flashcards, set 1 | Drill, set 2 |
  | T2 | Drill, set 1 | Flashcards, set 2 |
  | T3 | Flashcards, set 2 | Drill, set 1 |
  | T4 | Drill, set 2 | Flashcards, set 1 |

- **Same limits for both.** Up to 5 minutes of study per round with a visible timer; the tester can stop early. The test
  is identical for both versions.
- **Kept apart from normal use.** The test doesn't touch the site's saved study progress. Results are stored only in the
  browser, under the deck, until someone copies or downloads them.

## 6. Decision rule (set now; don't change it after seeing results)

- **Drill becomes the recommended way to study** if (a) more testers did better with Drill than with Flashcards on the
  primary metric, (b) Drill's pooled share of new faces right is at least 10 points higher (about one extra name in
  12), and (c) Drill's average ease is 3 or more.
- **Flashcards stay the recommended way** if Flashcards win on the same three terms.
- **Anything else is “no clear winner”:** keep both and say so. Preference and testers' reasons decide which one the
  home page lists first.
- **If the retest disagrees with the same-day test,** report both. (No retest was run, so this clause doesn't apply.) The retest weighs more, because it is closer to
  recognizing someone at a hearing next week.
- **Sample size:** with 2–4 testers this shows a direction, not proof. Report raw counts per tester and no p-values.

## 7. Running a session (about 20 minutes)

**Before:** use the live site on a phone in a normal window, not a private one: a private window may not keep the
results for a retest (the site warns you if it can't save). Open `#congress-test`. Don't show the tester the faces
beforehand. Do one practice run yourself on `#demo-test` (invented people, kept separate from real results).

**Consent (read aloud):** “This tests two ways of learning faces, not you. I'll record your scores and what you say,
without your name or employer. You can stop at any time. OK to quote you anonymously?”

**Say:** “You'll learn twelve new House members one way for up to five minutes, then type the names you remember. Then
you'll do twelve different people the other way. Use the phone as you normally would. I'll stay quiet.”

**During:** enter the tester number and hand over the phone. Stay quiet. Each round starts with a short screen explaining
that version. If they're stuck for 60 seconds, give one hint and write it down. Give no help during the test.

**After each round, the app asks** for ease and confidence. **At the end** it asks the Metro preference: type their
reasons in the box, in their words, with no names or employers. Then the tester taps anyone they knew before.

**Debrief (optional, 3 minutes):**
1. In Flashcards, what did you do when you didn't know a face?
2. In Drill, did typing the name help, or get in the way?
3. Before which hearing, meeting or event would you open this, and on what device?
4. What would make you open it on the way in?

**Then:** on the results screen, open **Check the scoring**. Change any answer the rule got wrong (a nickname, or only
the first half of a two-part surname such as “Avila”). Tap **Download CSV** or **Copy results**, then **Next tester**.

**If a session is interrupted:** don't restart the same person, who has now seen some of the faces. Note it in the log
and give the next person the same tester number, so the rotation stays balanced. Only complete sessions count in the
summary.

## 8. Retest (a day or more later): optional, not run in this study

Not run: on 2026-12-13, after T1, the owner decided to skip the retest because of the Monday deadline. The decision rule rests on the same-day test, so it is unaffected.
The site still offers the retest if it's wanted later.

On the same phone: `#congress-test` → **Results on this device** → **Open** the tester → **Retest now: both sets, no study**.
They see all 24 faces once and type the names. Nothing is shown until the end. If the deadline doesn't allow a full day,
retest a few hours later and say so in the write-up.

## 9. Remote option (no moderator present)

Send the tester the link `https://usuriouscape607.github.io/faces-of-the-new-congress/#congress-test` and a tester number.
They do the test on their own phone. At the end they tap **Copy results** and paste the text into a message to you.
On your phone: **Results on this device** → **Add results someone sent you** → paste. Several at once is fine. If they
retest later and send the text again, the same session is updated.

Mark remote sessions as unmoderated in the log. No one watched them, so there are no observation notes or hints.

## 10. What to keep (PRD Data & Testing folder)

- From **All results**: **Download rounds (CSV)** (one row per round) and **Download every answer (CSV)** (every typed
  answer, the automatic call, any override, “knew before”).
- [P3_RESULTS.md](P3_RESULTS.md) filled in from those numbers.
- Screenshots of the results screens, with nothing that identifies the tester.

After exporting, **Delete all test results…** clears the phone.

## 11. Privacy

Testers are T1, T2… and never named. Notes contain no names or employers. Nothing is sent anywhere: results stay in
the browser until someone copies or downloads them.

## 12. Limitations known in advance

- **Few testers, possibly proxies.** If testers are classmates rather than people who meet members for work, say so.
- **The test is typed, which is closer to Drill's step 2 than to Flashcards.** Flashcards also ask “Who is this?”, but
  the answer is said silently, not typed. Typing is still the most direct check of recall that the site can score.
  The rules go easy on spelling (last name only, one letter off, moderator overrides), but this may favour Drill.
- **No delayed retest.** Scores show recall right after studying, not a day or a week later.
- **Five minutes and 12 faces** is a small slice of 131 people and of real study time.
- **Novelty:** Drill is new, while flashcards are familiar from Quizlet. Preference may reflect that.
- **Sets aren't identical in difficulty.** Set 1 has two two-word surnames, set 2 has one, and some faces are better
  known (for example, someone who held office locally). The rotation and the “knew before” rule reduce this but don't
  remove it.
- **Unofficial roster.** Faces come from race calls, labeled as such. This doesn't affect the comparison, since both
  versions use the same people.
