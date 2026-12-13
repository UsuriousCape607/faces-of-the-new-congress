Data & Testing: Faces of the New Congress, Prototype 3

Results log.pdf
  Each tester's numbers and words, the summary, the hypotheses against the results, the problems seen,
  and the improvement with its retest.

Test plan - Flashcards vs Drill.pdf
  Why this iteration, the two versions, hypotheses, metrics, test design, the decision rule (written
  before the first session) and the moderator script.

Test data/
  All rounds.csv: one row per round (6 rows: 3 testers x 2 versions).
  Every answer.csv: every typed answer, the automatic call, any moderator change (none were needed).
  T1, T2 and T3 copied results: each session exactly as the site produced it.
  The site recorded T3's session as tester number 1, because the tester-number box starts at 1 on a
  browser that hasn't run the test before. The tester_in_log column and the file name say T3.

Screenshots/
  Improvement 1-5: Drill before and after the change, timed from the tap on an answer, on a 375-px phone.
  Home 1-3: the home page in Prototype 2, in Prototype 3 with Drill, and in the final look.
  Visual pass: a study card before and after the Apple-style pass.
  Drill and User test: the new screens. The results-screen image uses automated check data, not a tester.

System checks.txt
  The automated checks that run before every deploy.

Live prototype: https://usuriouscape607.github.io/faces-of-the-new-congress/
  Drill: add #congress-drill to the address. User test: add #congress-test.
Source code: https://github.com/usuriouscape607/faces-of-the-new-congress
