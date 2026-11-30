# Prototype 2 test fixture — Cases A–D (system checks)

**What this is:** an automated run of the fixture's Cases A–D against the built site, by the builder, on 2026-11-30 03:54 UTC
(commit `11ec97d`, headless Chromium, desktop 1280 × 860). Every “Actual” cell is text read from the page during the run.
**What this is not:** a user test. No people took part; the fixture's results log for reviewers stays blank until real sessions happen.

Records: `public/data/fixture-roster.json` (SYN-01 Avery Example, SYN-02 Jordan Sample, SYN-03 Casey Placeholder — fictional people,
places and parties, neutral avatar blocks). Adaptations to the app's format: districts "01"/"02" stored as 1/2; SYN-03 is a Senate seat,
so the fixture's district "At-large" is stored as none; entry status (not in the fixture) set to first-time.
Case D used `tests/fixtures/fixture-edge-cases.json` (the same three plus SYN-04…SYN-08) through the app's authoring path:
the roster file, the `npm run validate` curator report, and the page's own load-time checks.

**Result: 30 of 30 checks passed.**

| Case | Check | Expected (from the fixture) | Actual | Result |
| --- | --- | --- | --- | --- |
| A | Deck size | 3 records | 3 people in the deck | Pass |
| A | Synthetic status visible | Clearly marked as synthetic test data | Test fixture · synthetic records from the Prototype 2 test plan · not real people | Pass |
| A | Card 1 of 3 (SYN-02) | Jordan Sample, House, Fictional Party B, marked synthetic | Jordan Sample · U.S. House · Sample State's 2nd District · First-time member of Congress · Fictional Party B · chip “Synthetic demo · not a real person” | Pass |
| A | Card 2 of 3 (SYN-01) | Avery Example, House, Fictional Party A, marked synthetic | Avery Example · U.S. House · Example State's 1st District · First-time member of Congress · Fictional Party A · chip “Synthetic demo · not a real person” | Pass |
| A | Move backward | Previous returns to card 1 | Card 1 of 3 shows SYN-02 | Pass |
| A | Card 3 of 3 (SYN-03) | Casey Placeholder, Senate, Fictional Party A, marked synthetic | Casey Placeholder · U.S. Senate · Placeholder State · First-time member of Congress · Fictional Party A · chip “Synthetic demo · not a real person” | Pass |
| A | No dropped or duplicated cards | 3 distinct records | seen SYN-02, SYN-01, SYN-03 | Pass |
| A | Progress / end of set | Set ends after 3 cards | 3 cards · 0 marked “I know this” · 0 in Review again | Pass |
| B | Question 1: choices | All three unique names offered | Avery Example / Casey Placeholder / Jordan Sample | Pass |
| B | Question 1: answer key | SYN-02 → Jordan Sample is correct | picked Jordan Sample: “Correct” | Pass |
| B | Question 2: choices | All three unique names offered | Avery Example / Jordan Sample / Casey Placeholder | Pass |
| B | Question 2: answer key | SYN-03 → Casey Placeholder is correct | picked Casey Placeholder: “Correct” | Pass |
| B | Question 3: choices | All three unique names offered | Casey Placeholder / Jordan Sample / Avery Example | Pass |
| B | Question 3: answer key | SYN-01 → Avery Example is correct | picked Avery Example: “Correct” | Pass |
| B | Summary | Summary reached with 3 attempted questions | 3 of 3 correct | Pass |
| C | Wrong answer on SYN-02 | Marked incorrect; correct name revealed after the attempt | “Not quite”; revealed “Jordan Sample”; choice labels: Your answer / Correct answer | Pass |
| C | Score after one miss | 2 of 3, each question counted once | 2 of 3 correct | Pass |
| C | Missed queue | SYN-02 listed as missed and added to Review again | Jordan Sample — U.S. House · Sample State's 2nd District | Pass |
| C | Review missed card | Review opens SYN-02 only | Card 1 of 1: Jordan Sample | Pass |
| C | Review queue size | 1 card in Review again | 1 in Review again | Pass |
| C | Retry | New attempt scored on its own; the first attempt isn't double-counted | 3 of 3 correct | Pass |
| C | Review queue after retry | Still exactly 1 (no duplicate entry) | 1 in Review again | Pass |
| D | Only valid records reach the deck | Broken records excluded from study and quiz | 2 people in the deck (SYN-01, SYN-03) | Pass |
| D | Missing portrait asset (SYN-04) | Flagged; no broken image shown as authoritative | named under “Not in the cards yet” (no usable portrait yet); no card | Pass |
| D | Duplicate display name (SYN-02 / SYN-05) | Flagged | both IDs held back: duplicate full_name | Pass |
| D | Unknown chamber “Council” (SYN-06) | Flagged | held back: unsupported chamber "Council" | Pass |
| D | Missing state/district (SYN-07) | Flagged | held back: missing state; missing district | Pass |
| D | Record marked “unverified” (SYN-08) | Flagged | held back: unknown record_status "unverified" | Pass |
| D | No invented identity | No failed record's name shown as a card or fact | none of the failed records' names appear on the page | Pass |
| D | Excluded from the quiz | Quiz uses only the 2 valid records | choices: Avery Example / Casey Placeholder | Pass |

### Case D: curator report (`npm run validate -- --file tests/fixtures/fixture-edge-cases.json --kind demo`)

```
tests/fixtures/fixture-edge-cases.json  (synthetic deck)
  deck_id prototype-2-fixture-edge-cases · verified_through not set · entry statuses: first-time, returning-after-gap
  8 record(s): 2 in the deck, 6 held back
  ✓ all 2 local portrait files found
  – held back syn-02:
      · duplicate full_name in this deck (add a middle initial or suffix as officially listed)
  – held back syn-04:
      · no portrait (fixture case: missing portrait asset)
      · missing portrait_credit
      · missing portrait_use_rights
  – held back syn-05:
      · duplicate full_name in this deck (add a middle initial or suffix as officially listed)
  – held back syn-06:
      · unsupported chamber "Council" (use "House" or "Senate")
  – held back syn-07:
      · missing state
      · missing district
  – held back syn-08:
      · unknown record_status "unverified"

Roster check passed.
```

The curator fixes a record by editing the roster file and re-running the check; anything still failing stays out of
study and quiz. Only the record whose sole problem is its portrait is named (as “not in the cards yet”); the others
appear by ID only.

### Screenshots

- `screenshots/case-a-card-revealed.png` — a fixture card after “Show answer”, synthetic label visible
- `screenshots/case-b-summary.png` — 3 of 3 summary
- `screenshots/case-c-wrong-answer.png` — SYN-02 answered wrong: “Not quite”, correct name revealed
- `screenshots/case-c-results.png` — 2 of 3 with SYN-02 in the missed list
- `screenshots/case-d-flagged.png` — About this deck listing the flagged records
