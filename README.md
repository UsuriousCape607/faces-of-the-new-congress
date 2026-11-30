# Faces of the New Congress

A face-first study page for people who meet members of Congress for work. It helps them recognize the people joining
Congress after the 2026 midterm elections and recall each one's name, chamber, state or district, party and background.
Built for GBUS-4409 (AI Prototype 2). The problem came from a contact of the course instructor who meets with members of
Congress for business and faces a large class of new members after the midterms.

**Live site:** https://usuriouscape607.github.io/faces-of-the-new-congress/ (synthetic demo: add `#demo`)

**Status (2026-11-28):** the 120th Congress deck holds an **unofficial roster built from race calls**. It has 131 newly elected
people; each card cites the news report of the race call, and prior service is checked against an independent dataset.
Portraits are freely licensed or public-domain photos from Wikimedia Commons, credited on every card. Every card is
labeled **“race called · unofficial”** until states certify results and official member profiles come out (after
January 3, 2027). A separate **synthetic demo** with invented people is still there for practice and testing.

| Study card | Browse all faces | Phone |
| --- | --- | --- |
| ![A real study card with the answer shown](docs/screenshots/real-card.png) | ![Grid of new members' faces](docs/screenshots/real-browse.png) | ![Study card on a phone](docs/screenshots/phone-real-study.png) |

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
npm test             # unit tests: validation rules, quiz answer key, progress storage, filters, routes, the shipped rosters
npm run validate     # curator report on both roster files
npm run build && npm run test:e2e   # browser checks of the brief's acceptance criteria; refreshes docs/screenshots
npm run build && npm run test:fixture   # test fixture Cases A–D → docs/testing/FIXTURE_RESULTS.md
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
src/components/                  Home, StudyView, QuizView, BrowseView, CreditsView, AboutDeck …
tests/e2e/smoke.mjs              browser checks + screenshots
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
6. **User testing** has not been run; nothing here is test evidence for the PRD.

Dev-only note: `npm audit` flags the Vitest test runner (the same pinned major version as the parent repo); it is never
part of the built site.
