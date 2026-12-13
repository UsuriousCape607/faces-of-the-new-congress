# Faces of the New Congress

A face-first study page for people who meet members of Congress for work. It helps them recognize the people joining
Congress after the 2026 midterm elections and recall each one's name, chamber, state or district, party and background.
Built for GBUS-4409 (AI Prototype 2). The problem came from a contact of the course instructor who meets with members of
Congress for business and faces a large class of new members after the midterms.

**Prototype 3 (iteration, Dec 2026):** a second way to study, **Drill**, and a built-in user test that compares it with
the original **Flashcards** on matched faces, the same five-minute limit and the same typed-name test. The plan, metrics
and decision rule are in [docs/testing/P3_AB_TEST_PLAN.md](docs/testing/P3_AB_TEST_PLAN.md); the user test is at
[`#congress-test`](https://usuriouscape607.github.io/faces-of-the-new-congress/#congress-test).

**Live site:** https://usuriouscape607.github.io/faces-of-the-new-congress/ (synthetic demo: add `#demo`)

**Status (2026-11-28):** the 120th Congress deck holds an **unofficial roster built from race calls**. It has 131 newly elected
people; each card cites the news report of the race call, and prior service is checked against an independent dataset.
Portraits are freely licensed or public-domain photos from Wikimedia Commons, credited on every card. Every card is
labeled **“race called · unofficial”** until states certify results and official member profiles come out (after
January 3, 2027). A separate **synthetic demo** with invented people is still there for practice and testing.

| Study card | Browse all faces | Phone |
| --- | --- | --- |
| ![A real study card with the answer shown](docs/screenshots/real-card.png) | ![Grid of new members' faces](docs/screenshots/real-browse.png) | ![Study card on a phone](docs/screenshots/phone-real-study.png) |

| Drill, step 1: pick the name | Drill, step 2: type it | User test results (automated check, not a real tester) |
| --- | --- | --- |
| ![Drill: a face with four names to choose from](docs/screenshots/drill-step1.png) | ![Drill: a face with a box to type the name](docs/screenshots/drill-step2.png) | ![Results of one tester: Flashcards vs Drill](docs/screenshots/test-results.png) |

## Run it

Needs Node.js 18 or newer.

```bash
npm install
npm run dev          # http://localhost:5180/   (synthetic demo: http://localhost:5180/#demo)
```

Production build: a static site in `dist/` that works from any host or folder.

```bash
npm run build
npm run preview      # http://localhost:4180/
```

Checks:

```bash
npm test             # unit tests: validation rules, quiz answer key, progress storage, filters, routes, the shipped rosters,
                     #   Drill order and name check, test sets, rotation, scoring, CSV, results transfer
npm run validate     # curator report on both roster files
npm run build && npm run test:e2e   # browser checks (study, quiz, Drill, the user test); refreshes docs/screenshots
npm run build && npm run test:fixture   # test fixture Cases A–D → docs/testing/FIXTURE_RESULTS.md
npm run test-sets    # print the two face sets and the tester rotation used by the user test
```

`test:e2e` needs Playwright with Chromium (`npm i --no-save playwright && npx playwright install chromium`).

## What it does

- **Home:** a scope line (`2026 midterms · 120th Congress · unofficial roster from race calls · checked <date>`) and a notice
  explaining the roster is unofficial. Counts: people in the deck, studied this session, in Review again. Filters:
  **All / House / Senate / Review again**; under *More filters*, state, party, and an opt-in for the House members moving to the
  Senate. Also **Study cards** (with “skip cards I know”), **Quick quiz**, **Browse all faces**, name lookup, **Reset
  progress…** with confirmation, and *About this deck* (scope, counts, open seats, people without a portrait yet, how cards are
  checked).
- **Study cards:** the portrait comes first with “Who is this?”. **Show answer** reveals the name, chamber and seat, then
  first-time or returning, party, who they replaced or defeated, and a short background line. A quiet **Sources** panel has
  the race-call report, the pinned Wikipedia revision, the prior-service source and the portrait's license. **I know this** /
  **Review again** toggles; keys ←/→, Space/Enter, K, R.
- **Quick quiz:** portrait → name by default, or **name → face** (“Which one is …?” with four faces, names revealed after
  answering). 10 questions, four choices each. Wrong options come from the same chamber first (senators
  against senators). Order and positions are shuffled each session, and answers are checked by record ID. Then **Correct** /
  **Not quite** with the right answer, misses go to Review again, and a results page offers **Review missed cards** / **Try again**.
- **Drill (Prototype 3):** the app leads. Each face first asks you to **pick the name from four**; a few faces later
  it asks you to **type it** (the last name is enough, and one wrong letter is fine in longer names). A miss comes back two
  faces later, starting again at step 1. A face counts as learned once it's picked and then typed right. A round is 10
  faces, with faces from Review again first; misses also go to Review again. Keys 1–4 pick a name. Every answer, right
  or wrong, waits for **Continue** so there's time to read the card; on a phone the page brings the answer and Continue
  into view (a change from user testing; see [P3_RESULTS.md](docs/testing/P3_RESULTS.md) §6).
- **User test (Prototype 3, `#congress-test`):** Flashcards vs. Drill for one tester at a time, about 20 minutes. Two matched
  sets of 12 first-time House members; the tester number rotates which version goes first and which set it gets. Each
  round has up to 5 minutes of study with a timer, then a typed-name test with no feedback, then ease and confidence
  ratings. At the end: which one they'd open on the Metro and why, and which faces they knew before. The results screen
  shows both scores side by side; the moderator can correct the automatic scoring, and every change is marked. A
  retest of both sets (no study) can be run later. **All results** pools testers. Results can be downloaded as CSV,
  or copied as text and pasted on another phone (for remote testers). Nothing leaves the browser otherwise, and the
  test never touches saved study progress.
- **Browse all faces:** a grid sorted by last name. **Hide names** turns it into a quick self-test.
- **Photo and text credits:** every portrait's author, license or permission and Commons file, plus the attribution for
  text adapted from Wikipedia.
- **Trust:** every card shows its status. Records that fail a check are held back and listed by ID only. A broken portrait
  shows “Portrait unavailable”, never someone else's photo. People with no reusable portrait are named under *About this
  deck* but get no card.
- **Feel:** cards follow your finger: drag or flick a study card left for the next face, right to go back. Release
  speed decides where it lands (momentum projection), the card keeps your finger's speed as it settles (spring with
  velocity hand-off), it can be caught mid-motion, and the first card resists a pull instead of stopping dead. Buttons and
  arrow keys use the same path (next arrives from the right). Controls react on press, there's no tap delay on phones,
  segmented controls slide their selection, and the top bar is a translucent layer the page scrolls under. Wrong/right
  quiz answers give a light haptic on phones that support it.
- **Accessibility and devices:** keyboard and touch, focus moved to each new view, screen-reader announcements, alt text
  that names the person only after the answer is shown (never in the quiz), light and dark themes, reduced motion, AA
  contrast, and no sideways scrolling at 375 px. Reduced motion swaps slides and springs for short cross-fades; reduced
  transparency makes the top bar solid; increased contrast firms up every edge.

There is no AI in the product. Cards, questions and scoring follow fixed rules over the roster file.

## Testing (Prototype 3)

- [docs/testing/P3_AB_TEST_PLAN.md](docs/testing/P3_AB_TEST_PLAN.md): why this iteration, the two versions, hypotheses, metrics,
  design and rotation, the decision rule (set before testing), the moderator script, retest, remote option, limitations.
- [docs/testing/P3_RESULTS.md](docs/testing/P3_RESULTS.md): the blank results log and improvement template. Fill it only with real sessions.
- [docs/testing/P3_PRD_CHECKLIST.md](docs/testing/P3_PRD_CHECKLIST.md): each PRD rubric item for Prototype 3, what exists, and what only people can supply.
- [submission/](submission/): the hand-in folder (two-page PRD plus a Data & Testing folder, also zipped) to drag into Google Drive.
  The PRD is generated by `scripts/submission/build-prd.cjs` (needs the `docx` npm package).

## Testing (Prototype 2)

- [docs/testing/PRD_CHECKLIST.md](docs/testing/PRD_CHECKLIST.md): each PRD rubric item, the evidence that exists, and what's still missing.
- [docs/testing/FIXTURE_RESULTS.md](docs/testing/FIXTURE_RESULTS.md): the test fixture's Cases A–D run against the site (`npm run test:fixture`), with
  what actually happened. These are system checks, not user tests. The fixture's three synthetic records live at `#fixture`.
- [docs/testing/SESSION_NOTES.md](docs/testing/SESSION_NOTES.md): the interview and two reviews as reported; [docs/testing/IMPROVEMENT.md](docs/testing/IMPROVEMENT.md): district look-up, with before/after.
- [docs/testing/INTERVIEW_GUIDE.md](docs/testing/INTERVIEW_GUIDE.md) and [docs/testing/USER_TEST_PROTOCOL.md](docs/testing/USER_TEST_PROTOCOL.md): the interview and
  the two-person user test, with a blank results log and improvement template. Fill these in only with what happens.

## How the roster was built

Everything is reproducible with the scripts in `scripts/roster/` (Python 3 with PyYAML and Pillow). Steps:

1. **Who won:** Wikipedia's *List of new members of the 120th United States Congress*, pinned to revision 1388323074
   (Nov 27, 2026). Each row there cites a race-call report (mostly AP-based). The citation goes on the card as the
   election source. Rows still marked TBD (Louisiana 5th and 6th, and two Senate seats to be filled by appointment) are
   listed as open seats, not invented.
2. **First-time vs. returning:** every name is matched against the public-domain
   [congress-legislators](https://github.com/unitedstates/congress-legislators) dataset by Wikipedia article. A match in the
   historical file means returning after a gap; a match in the current file in the other chamber means moving from the
   House to the Senate. One name-only match (an 1847 namesake) was overridden and is documented in `build_roster.py`.
3. **Portraits:** each row's photo file was checked on Wikimedia Commons. Only public-domain, CC0, CC BY, CC BY-SA or
   explicit-permission files were used. One photo with *permission pending* and one with no stated license were
   rejected, so those two people have no card yet. Images are Wikimedia's own thumbnails, resized to 560 px.
4. **Spot checks:** 14 entries (9 hand-picked, 5 random) were checked against other outlets: 13 confirmed, 1 not found
   either way, 0 contradicted. Details in [data/roster-build/SPOT_CHECKS.md](data/roster-build/SPOT_CHECKS.md).

To rebuild (for example after a newer Wikipedia revision, or once certified results are out), see
[scripts/roster/README.md](scripts/roster/README.md). The parsed inputs and decisions are saved in `data/roster-build/`
(the list snapshot, parsed rows, file-page licenses, entry-status matches, portrait log).

## Where things live

```
public/data/roster.json          real deck (generated by scripts/roster/build_roster.py)
public/data/demo-roster.json     synthetic demo deck (invented people only)
public/portraits/congress-120/   real portraits (Wikimedia Commons, credited per card)
public/portraits/demo/           drawn demo portraits (scripts/make-demo-portraits.mjs)
data/roster-build/               pinned inputs, intermediate files and spot checks behind roster.json
scripts/roster/                  roster pipeline (fetch → parse → entry status → licenses → portraits → build)
src/lib/validate.ts              load-time checks shared by the page and `npm run validate`
src/lib/quiz.ts                  quiz builder: answer key = record ID
src/lib/drill.ts                 Drill order (pick, then type; misses return) and the typed-name check
src/lib/abtest.ts                user test: matched sets, rotation, scoring, summary, CSV, copy/paste transfer
src/components/                  Home, StudyView, QuizView, DrillView, TestView, TestResults, BrowseView, CreditsView …
tests/e2e/smoke.mjs              browser checks + screenshots
tests/e2e/abtest.mjs             browser checks for Drill and the user test + screenshots
.github/workflows/deploy.yml     test + GitHub Pages deploy on push to main
```

See [ROSTER_GUIDE.md](ROSTER_GUIDE.md) for the record format, what counts as a source, and how to record portrait credits
and permission.

## Putting it online

**Hosted page:** https://claude.ai/artifact/54oChw4V6Wqx7YbRc61yWh (published 2026-11-28; private until the owner shares
it from the page's Share menu). To re-publish after changes, run `npm run build && npm run artifact`: it writes the page
fragment `dist/artifact.html` and `dist/artifact-files.json`, the list of files to publish beside it.

**GitHub Pages:** `.github/workflows/deploy.yml` runs the unit tests, the roster check, the build and the browser checks
on every push to `main`, and deploys `dist/` only if all pass. One-time setup: **Settings → Pages → Source: GitHub Actions**
(Pages on a private repo needs a paid plan). Live at https://usuriouscape607.github.io/faces-of-the-new-congress/.

History: the app was built in the `faces-of-the-new-congress/` folder of the course repo `how-unusual-is-my-county` and
moved here with its commit history on 2026-11-28.

## Choices made while building

- **Unofficial is allowed, and labeled.** At the owner's direction, race calls stand in for certification. The deck accepts
  `called` records (`accept_record_statuses`), and every place a person appears says so. When results are certified, records
  become `verified`.
- **House → Senate movers** (5 people) are already in Congress, so they are off by default, with a one-click opt-in.
- **Wrong-answer label:** the brief says “Try again”. The quiz says **“Not quite”** because it shows the answer and moves on.
- **Wrong options** come from the whole deck in scope, same chamber first. Quick quiz is 10 questions.
- **Marking a card** never jumps ahead; if the answer is hidden, marking shows it so you can check yourself.
- **Synthetic demo** uses real state names as placeholders so filters behave realistically. Every screen labels it as invented.
- **Drill checks the last name only.** First names have nicknames (“Bob” Brooks), so the last name is the fair thing
  to check. One wrong letter is allowed in names of five letters or more, so a spelling slip isn't scored as
  forgetting. Two people whose surnames are that close are never in the same test set, so a typed name can't fit both.
- **The user test has no feedback during the test** and the same test for both versions, so the comparison is fair.
  The site scores answers automatically; the moderator can change a call, and changes are marked in the results and the CSV.
- **Test results are stored per deck,** like progress, so practice runs on the synthetic demo (`#demo-test`) never mix
  with real results.

## What's not done

1. **Certification.** Every record is a race call, not a certified result. Re-check once states certify and the Clerk and
   Senate publish 120th Congress member lists (after January 3, 2027), then switch records to `verified`.
2. **Open seats.** Louisiana's 5th and 6th districts show no winner yet, and Minnesota's and Tennessee's appointed Senate
   seats have no appointee named. They are listed, not carded.
3. **Two people have no card** (no reusable portrait): Angela Gonzales-Torres (CA-34, Commons permission pending) and
   Rebecca Cooke (WI-3, no license stated). Official portraits after January should fix both.
4. **A few YouTube-still portraits** carry *Commons license review pending*, noted in their use-rights text.
5. **Wikipedia-derived lines** (seat notes, background) are only as good as that page. Spot checks found no errors, but
   they were a sample (see SPOT_CHECKS.md). One random check (TX-22) could not be independently confirmed.
6. **User testing:** the Prototype 3 test is built but no sessions have been run yet. Nothing here is test evidence
   for the PRD until [P3_RESULTS.md](docs/testing/P3_RESULTS.md) is filled in from real sessions.

## Next steps (from the instructor's feedback; checked for data, not built)

The instructor's Dec 8 note describes the fuller product: **House vs. Senate** and **freshman vs. not** filters, and
cards with **name, photo, party, district, committees and first year elected**. The deck already has the first four for
new members. What the rest would take:

- **The full Congress, with a “new vs. returning” filter.** The public-domain
  [congress-legislators](https://github.com/unitedstates/congress-legislators) dataset lists all current members
  (539 in `legislators-current.yaml` when checked on 2026-12-13, updated through Nov 30), and
  [unitedstates/images](https://github.com/unitedstates/images) serves public-domain official portraits by Bioguide ID.
  **Risk:** until January 3, 2027 these describe the 119th Congress. Districts for returning members must come from
  the 120th, because some states redrew their maps.
- **Committees.** `committee-membership-current.yaml` in the same dataset has 230 committees and subcommittees and
  3,915 seats, but for the 119th Congress. **Risk:** 120th Congress assignments are made by the parties in December
  and January, so committee cards would be wrong until they're published and the dataset is updated.
- **First year elected.** This can be worked out from each member's first term in the same dataset (current and
  historical files). It's 2026 for first-time members; people returning after a gap have an earlier first year.
- **Which study mode to lead with** depends on the Prototype 3 results.

Dev-only note: `npm audit` flags the Vitest test runner (the same pinned major version as the parent repo); it is never
part of the built site.
