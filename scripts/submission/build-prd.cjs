// Builds the Prototype 3 PRD as a .docx. Usage: node prd.js <out.docx>
const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, ExternalHyperlink, Table, TableRow, TableCell, WidthType, ShadingType,
  AlignmentType, BorderStyle, LevelFormat } = require("docx");

const FONT = "Arial";
const SITE = "https://usuriouscape607.github.io/faces-of-the-new-congress/";
const body = (text, opts = {}) => new Paragraph({ spacing: { before: opts.before ?? 0, after: opts.after ?? 100 }, children: runs(text) });
// Light markup: **bold** and [link](url) only.
function runs(text) {
  const out = [];
  const re = /\*\*(.+?)\*\*|\[(.+?)\]\((.+?)\)/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(new TextRun(text.slice(last, m.index)));
    if (m[1]) out.push(new TextRun({ text: m[1], bold: true }));
    else out.push(new ExternalHyperlink({ link: m[3], children: [new TextRun({ text: m[2], style: "Hyperlink" })] }));
    last = re.lastIndex;
  }
  if (last < text.length) out.push(new TextRun(text.slice(last)));
  return out;
}
const h = (text) => new Paragraph({ style: "Heading1", children: [new TextRun(text)] });
const bullet = (text) => new Paragraph({ numbering: { reference: "dots", level: 0 }, spacing: { after: 40 }, children: runs(text) });

const border = { style: BorderStyle.SINGLE, size: 4, color: "C7C7CC" };
const borders = { top: border, bottom: border, left: border, right: border };
function table(widths, rows) {
  const total = widths.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: total, type: WidthType.DXA },
    columnWidths: widths,
    rows: rows.map((cells, r) => new TableRow({
      tableHeader: r === 0,
      children: cells.map((c, i) => new TableCell({
        borders,
        width: { size: widths[i], type: WidthType.DXA },
        shading: r === 0 ? { fill: "F2F2F7", type: ShadingType.CLEAR, color: "auto" } : undefined,
        margins: { top: 40, bottom: 40, left: 90, right: 90 },
        children: [new Paragraph({ children: [new TextRun({ text: c, bold: r === 0 || (r === rows.length - 1 && rows.isTotal), size: 20 })] })],
      })),
    })),
  });
}

const solutions = [
  ["Option", "How you study", "Limit for this user"],
  ["Quizlet flashcards", "Self-paced cards", "Someone has to build and check a deck of new members and find licensed photos"],
  ["Quizlet Learn mode", "App-led: multiple choice, then written answers", "Same deck problem; Drill's method is not new"],
  ["Anki", "Self-graded cards on a spaced schedule", "Setup effort; same deck problem"],
  ["Paid platforms (Bloomberg Government, CQ, Politico Pro, Quorum, LegiStorm)", "Profiles to read", "Built for reading, not recall practice; paid"],
  ["Pocket directories", "Read and flip", "No practice; new editions arrive after the Congress is seated"],
];
const results = [
  ["Tester", "Order", "Flashcards: names right (study time)", "Drill: names right (study time)", "Ease F / D", "Prefers"],
  ["T1", "Flashcards first", "2 of 12 (0:48, stopped early)", "9 of 12 (5:00)", "5 / 5", "Drill"],
  ["T2", "Drill first", "6 of 12 (2:03, stopped early)", "12 of 12 (4:31)", "5 / 4", "Drill"],
  ["T3", "Flashcards first", "10 of 12 (5:00)", "12 of 12 (4:00)", "3 / 5", "Drill"],
  ["All", "", "18 of 36 (50%)", "33 of 36 (92%)", "4.3 / 4.7", "Drill, 3 of 3"],
];
results.isTotal = true;

const children = [
  new Paragraph({ style: "Title", children: [new TextRun("Faces of the New Congress: Prototype 3 PRD")] }),
  body("GBUS-4409/5409, AI Prototype 3, an iteration of Prototype 2. [Your name]. December 2026.", { after: 40 }),
  body(`Prototype: [${SITE}](${SITE}) (Drill: add #congress-drill; user test: #congress-test). Data & Testing folder: [link].`, { after: 160 }),

  h("1. Problem, target user and research"),
  body("People who meet members of Congress for work, such as Hill, government-relations and advocacy staff, have to learn a large class of new members fast. After the 2026 midterms, 131 people won new seats in the 120th Congress. Prototype 2 built a checked deck of their faces with sources but did not show how people should study it. On December 8 the instructor suggested building two versions and having target users test both against set metrics."),
  body("In our Prototype 2 interview, a Hill staffer (I1) asked for something “sort of like quizlet but snappy and quick flashcards where I'm in transit,” and “much more tailored to exactly my problem, which is remembering all these new Congressmen.” A prospective House staffer (R2) wanted to “know these guys from heart” for note-taking in hearings. I1 then took this prototype's test as T1. The goal of this iteration was to find out which way of studying makes more new faces stick in about five minutes on a phone."),

  h("2. Existing solutions and unmet needs"),
  table([2800, 2900, 4380], solutions),
  body("No option offers a ready, sourced deck of the new members with a study method built in, which is the gap I1 described. Our open question was which method to build in.", { before: 100, after: 120 }),

  h("3. Solution, journey and tools"),
  bullet("**Version A, Flashcards** (from Prototype 2): look at a face, say the name, tap Show answer, mark “I know this” or “Review again.” The learner sets the pace."),
  bullet("**Version B, Drill** (new): pick the name from four; a few faces later, type it. A miss comes back two faces later. A face counts as learned once it is picked and then typed right. Rounds are 10 faces, starting with faces marked Review again."),
  bullet("**A user test inside the site:** two matched sets of 12 first-time House members, up to five minutes per version, a typed-name test with no feedback, then ease and confidence ratings and a preference question. Results export as CSV."),
  body("A typical session: before a hearing, a user opens the site on their phone, taps Drill and works through 10 faces in a few minutes. Missed faces go to Review again and lead the next round."),
  body("We built the site with Claude Code, an AI coding assistant, which also wrote the automated checks. The product uses no AI. Questions and scoring follow fixed rules: the answer key is the record ID, and a typed name counts if the last name matches, with one wrong letter allowed in names of five letters or more. A moderator can override a call, and the override is marked. We kept AI out because a model can invent a fact or put the wrong name on a face, the worst mistake before a meeting, and because test scores must be repeatable."),

  h("4. Data and testing"),
  body("The data is the same roster as Prototype 2, built from Wikipedia's list of new members pinned to one revision, with each race-call citation, prior service from the public congress-legislators dataset, and licensed portraits from Wikimedia Commons. These are race calls, not certified results, and every card says so. Two people have no usable photo and the five House members moving to the Senate are off by default, so the deck shows 124 people; four seats are still open."),
  body("We tested with three people on December 13, T1 and T2 in person. T1 works on the Hill (I1); T2 and T3 are friends, so they are proxies. Each learned one set with each version, and the order rotated. Before the first session we wrote three hypotheses and a decision rule: Drill wins if more testers do better with it, its pooled score is at least 10 points higher, and its average ease is at least 3 of 5."),
  table([820, 1440, 2600, 2300, 1300, 1620], results),
  body("How the hypotheses held up: H1, more names right after Drill, passed for all three testers. H2, Flashcards feel easier and people feel surer than their score justifies, was not shown by the ratings (ease 4.3 vs. 4.7, and testers felt surer after Drill), though T1 described it: “overconfidence when it came to flashcards I sort of like went through all of them and choked.” H3, the gap lasts a day later, was not tested because we skipped the retest. **Decision rule: Drill recommended** (3 of 3 testers, 42 points ahead, ease 4.7).", { before: 100, after: 60 }),
  body("One caveat: T1 and T2 stopped Flashcards early and spent about three times as long on Drill, so part of Drill's lead comes from practising longer. T3 used all five minutes on Flashcards and still did better with Drill, in four. Testers' words: T1, “it really hammers you with repetition and tests your weaknesses”; T2, “sort of force you to really do repetition.” All 250 automated checks pass before every deploy."),

  h("5. Improvement, prototype, limitations and next steps"),
  body("The improvement came from T2, who wrote that after a right answer “it barely gives you time to read over the response.” A right answer did move on after 1.3 seconds; a wrong one waited. On phones, the answer details and the Continue button also sat 165 to 357 pixels below the screen. Now every answer waits for Continue, and on a phone the page scrolls just far enough to show the answer and the button (before and after screenshots in the Data & Testing folder). T2 retested it by text: “Better, I get to read a little bit more about this person like what seat they're in and where they're from.” After testing we also gave the site a plainer, Apple-style look."),
  body(`The prototype is live at [${SITE}](${SITE}).`),
  body("Limitations: three testers, two of them proxies and two on computers rather than phones; unequal study time; no delayed retest; a typed test that may favour Drill, which practises typing; T3 was recorded as tester 1, so the rotation is incomplete; and the roster stays unofficial until official member lists come out after January 3, 2027."),
  body("Next steps: list Drill first on the home page; add the whole Congress with a new-or-returning filter once public data reflects the 120th Congress; add committees once assigned (December and January) and each member's first year elected; run a delayed retest with more people who meet members for work.", { after: 0 }),
];

const doc = new Document({
  styles: {
    default: { document: { run: { font: FONT, size: 22 } } },
    paragraphStyles: [
      { id: "Title", name: "Title", basedOn: "Normal", run: { font: FONT, size: 34, bold: true }, paragraph: { spacing: { before: 0, after: 80 }, keepNext: true } },
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 25, bold: true }, paragraph: { spacing: { before: 180, after: 70 }, keepNext: true, outlineLevel: 0 } },
    ],
    characterStyles: [{ id: "Hyperlink", name: "Hyperlink", run: { color: "0066CC", underline: { type: "single" } } }],
  },
  numbering: { config: [{ reference: "dots", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 240 } } } }] }] },
  sections: [{ properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1080, bottom: 1080, left: 1080, right: 1080 } } }, children }],
});
Packer.toBuffer(doc).then((b) => fs.writeFileSync(process.argv[2], b));
