# Prototype 2 → Prototype 3: before and after (for the PRD)

These are kept on purpose. The screenshots in `docs/screenshots/` are refreshed every time the browser checks run,
but these copies don't change.

| File | What it shows | From |
| --- | --- | --- |
| `before-home-prototype2.png` | Prototype 2 home page: **Study cards** and **Quick quiz** only | commit `a74ae1f` (last Prototype 2 deploy, Nov 30) |
| `after-home-prototype3.png` | Prototype 3 home page: **Drill** added between them | commit `d70ccd6` |
| `after-drill-step1.png` | Drill, step 1: pick the name from four (phone) | commit `d70ccd6` |
| `after-drill-step2.png` | Drill, step 2: type the name (phone) | commit `d70ccd6` |
| `after-test-setup.png` | The user test's start screen (phone) | commit `d70ccd6` |

The 12 before/after images for Prototype 2's two improvements (district look-up, House-only quiz) are in
[`../improvement/`](../improvement/) and haven't changed.

**The improvement from Prototype 3 testing** (PRD §5.1; details in [../P3_RESULTS.md](../P3_RESULTS.md) §6): Drill waits for
Continue after every answer, from T2's note. All shots are on a 375 × 760 phone, timed from the tap on an answer.

| File | What it shows | From |
| --- | --- | --- |
| `before-right-answer-0.3s.png` | A right answer: “Correct”, with the details below the screen | commit `4839bc1` (code before the change) |
| `before-right-answer-1.6s.png` | 1.6 s later: the next face is already up | commit `4839bc1` |
| `before-wrong-answer-0.3s.png` | A wrong answer, which waits for Continue | commit `4839bc1` |
| `after-right-answer-0.3s.png` | A right answer, as the page brings the details into view | commit `28ffccc` |
| `after-right-answer-1.6s.png` | 1.6 s later: still showing, with the details and Continue on screen | commit `28ffccc` |
| `after-wrong-answer-0.3s.png` | A wrong answer: same behaviour as a right one | commit `28ffccc` |

**Visual pass (2026-12-13, after testing; owner request).** The cream/orange/serif look read as AI-made, so the site
moved to an Apple-style look: neutral grays, white cards, system font, blue only for the main action. Same layout, text
and behaviour.

| Before (commit `28ec5ac`) | After (commit `1628ea4`) | Screen |
| --- | --- | --- |
| `visual-before-real-home.png` | `visual-after-real-home.png` | Home page, desktop |
| `visual-before-phone-real-study.png` | `visual-after-phone-real-study.png` | Study card, phone |
| `visual-before-drill-step1.png` | `visual-after-drill-step1.png` | Drill step 1, phone |
