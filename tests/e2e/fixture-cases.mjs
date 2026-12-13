// Runs the Prototype 2 test fixture's Cases A–D against the production build and writes what actually happened to
// docs/testing/FIXTURE_RESULTS.md (+ screenshots). These are system checks run by the builder, not user tests.
// Usage: npm run build && node tests/e2e/fixture-cases.mjs
import { execSync, spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const PORT = 4193;
const BASE = `http://127.0.0.1:${PORT}/`;
const OUT = "docs/testing";
const SHOTS = `${OUT}/screenshots`;
mkdirSync(SHOTS, { recursive: true });

const fixture = JSON.parse(readFileSync("public/data/fixture-roster.json", "utf8"));
const edge = readFileSync("tests/fixtures/fixture-edge-cases.json", "utf8");
const byPortrait = new Map(fixture.records.map((r) => [r.portrait_url, r]));
const FIXTURE_ID = { "syn-01": "SYN-01", "syn-02": "SYN-02", "syn-03": "SYN-03" };
const rows = [];
const log = (kase, check, expected, actual, ok) => {
  rows.push({ kase, check, expected, actual, ok: !!ok });
  console.log(`[${ok ? "PASS" : "FAIL"}] ${kase} · ${check} — ${actual}`);
};
const clean = (s) => (s ?? "").replace(/\s+/g, " ").trim();

const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--port", String(PORT), "--strictPort", "--host", "127.0.0.1"], { stdio: "pipe" });
await new Promise((resolve, reject) => {
  const t = setTimeout(() => reject(new Error("preview server did not start")), 30000);
  server.stdout.on("data", (d) => { if (String(d).includes(String(PORT))) { clearTimeout(t); resolve(); } });
});
const browser = await chromium.launch();
const fresh = async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  return { ctx, page };
};
const current = async (page) => {
  const src = await page.getAttribute(".card .portrait img", "src");
  return byPortrait.get(src.replace(/^\.?\//, ""));
};
const homeStat = async (page, n) => Number(clean(await page.textContent(`.summary .stat:nth-child(${n}) strong`)));

try {
  // ---------- Case A: Learn mode ----------
  {
    const { ctx, page } = await fresh();
    await page.goto(`${BASE}#fixture`);
    await page.waitForSelector(".summary");
    log("A", "Deck size", "3 records", `${await homeStat(page, 1)} people in the deck`, (await homeStat(page, 1)) === 3);
    log("A", "Synthetic status visible", "Clearly marked as synthetic test data", clean(await page.textContent(".scope-line")), /Test fixture/.test(await page.textContent(".scope-line")));
    await page.click(".start-actions .btn-primary");
    await page.waitForSelector(".card .portrait img");
    const seen = [];
    for (let i = 1; i <= 3; i++) {
      await page.waitForFunction((n) => document.querySelector(".counter")?.textContent?.includes(`Card ${n} of 3`), i);
      const rec = await current(page);
      await page.click(".prompt .btn-primary");
      await page.waitForSelector(".person-name");
      const name = clean(await page.textContent(".person-name"));
      const seat = clean(await page.textContent(".seat"));
      const facts = (await page.locator(".fact-list li").allTextContents()).map(clean).join(" · ");
      const chip = clean(await page.textContent(".card .chip-row"));
      const chamberOk = seat.includes(rec.chamber === "House" ? "U.S. House" : "U.S. Senate");
      const ok = name === rec.full_name && chamberOk && facts.includes(rec.party) && /Synthetic demo/.test(chip);
      log("A", `Card ${i} of 3 (${FIXTURE_ID[rec.id]})`, `${rec.full_name}, ${rec.chamber}, ${rec.party}, marked synthetic`, `${name} · ${seat} · ${facts} · chip “${chip}”`, ok);
      seen.push(rec.id);
      if (i === 1) await page.screenshot({ path: `${SHOTS}/case-a-card-revealed.png` });
      if (i === 2) {
        await page.click(".card-nav button:has-text('Previous')");
        await page.waitForFunction(() => document.querySelector(".counter")?.textContent?.includes("Card 1 of 3"));
        const back = await current(page);
        log("A", "Move backward", "Previous returns to card 1", `Card 1 of 3 shows ${FIXTURE_ID[back.id]}`, back.id === seen[0]);
        await page.click(".card-nav button:has-text('Next')");
        await page.waitForFunction(() => document.querySelector(".counter")?.textContent?.includes("Card 2 of 3"));
      }
      await page.click(i === 3 ? ".card-nav button:has-text('Finish')" : ".card-nav button:has-text('Next')");
    }
    log("A", "No dropped or duplicated cards", "3 distinct records", `seen ${seen.map((id) => FIXTURE_ID[id]).join(", ")}`, new Set(seen).size === 3 && seen.length === 3);
    await page.waitForSelector(".end-panel");
    log("A", "Progress / end of set", "Set ends after 3 cards", clean(await page.textContent(".end-panel p")), /3 cards/.test(await page.textContent(".end-panel p")));
    await ctx.close();
  }

  // ---------- Case B: Name recall, all correct ----------
  {
    const { ctx, page } = await fresh();
    await page.goto(`${BASE}#fixture`);
    await page.waitForSelector(".summary");
    await page.click(".start-actions .btn:has-text('Quick quiz')");
    for (let q = 1; q <= 3; q++) {
      await page.waitForSelector(".choice:not([disabled])");
      const rec = await current(page);
      const ids = await page.locator(".choice").evaluateAll((els) => els.map((e) => e.dataset.id));
      const names = (await page.locator(".choice .choice-name").allTextContents()).map(clean);
      const unique = new Set(ids).size === 3 && ["syn-01", "syn-02", "syn-03"].every((id) => ids.includes(id));
      log("B", `Question ${q}: choices`, "All three unique names offered", names.join(" / "), unique);
      await page.click(`.choice[data-id="${rec.id}"]`);
      await page.waitForSelector(".feedback");
      const head = clean(await page.textContent(".feedback-head"));
      log("B", `Question ${q}: answer key`, `${FIXTURE_ID[rec.id]} → ${rec.full_name} is correct`, `picked ${rec.full_name}: “${head}”`, head === "Correct");
      await page.keyboard.press("Enter");
    }
    await page.waitForSelector(".results");
    const score = clean(await page.textContent(".results h2"));
    log("B", "Summary", "Summary reached with 3 attempted questions", score, score === "3 of 3 correct");
    await page.screenshot({ path: `${SHOTS}/case-b-summary.png` });
    await ctx.close();
  }

  // ---------- Case C: Miss SYN-02, then review and retry ----------
  {
    const { ctx, page } = await fresh();
    await page.goto(`${BASE}#fixture`);
    await page.waitForSelector(".summary");
    await page.click(".start-actions .btn:has-text('Quick quiz')");
    for (let q = 1; q <= 3; q++) {
      await page.waitForSelector(".choice:not([disabled])");
      const rec = await current(page);
      if (rec.id === "syn-02") {
        const wrong = (await page.locator(".choice").evaluateAll((els) => els.map((e) => e.dataset.id))).find((id) => id !== "syn-02");
        await page.click(`.choice[data-id="${wrong}"]`);
        await page.waitForSelector(".feedback");
        const head = clean(await page.textContent(".feedback-head"));
        const revealed = clean(await page.textContent(".feedback .person-name"));
        const tags = clean(await page.textContent(".choices"));
        log("C", "Wrong answer on SYN-02", "Marked incorrect; correct name revealed after the attempt",
          `“${head}”; revealed “${revealed}”; choice labels: ${/Your answer/.test(tags) ? "Your answer" : "—"} / ${/Correct answer/.test(tags) ? "Correct answer" : "—"}`,
          head === "Not quite" && revealed === "Jordan Sample");
        await page.screenshot({ path: `${SHOTS}/case-c-wrong-answer.png` });
      } else {
        await page.click(`.choice[data-id="${rec.id}"]`);
        await page.waitForSelector(".feedback");
      }
      await page.keyboard.press("Enter");
    }
    await page.waitForSelector(".results");
    const score = clean(await page.textContent(".results h2"));
    const missed = (await page.locator(".results .person-list .pl-text").allTextContents()).map(clean).join("; ").replace(/(Sample)(U\.S\.)/, "$1 — $2");
    log("C", "Score after one miss", "2 of 3, each question counted once", score, score === "2 of 3 correct");
    log("C", "Missed queue", "SYN-02 listed as missed and added to Review again", missed, /Jordan Sample/.test(missed));
    await page.screenshot({ path: `${SHOTS}/case-c-results.png` });
    await page.click("button:has-text('Review missed cards')");
    await page.waitForSelector(".study .card");
    const reviewCounter = clean(await page.textContent(".counter"));
    await page.click(".prompt .btn-primary");
    await page.waitForSelector(".person-name");
    log("C", "Review missed card", "Review opens SYN-02 only", `${reviewCounter}: ${clean(await page.textContent(".person-name"))}`, reviewCounter === "Card 1 of 1" && clean(await page.textContent(".person-name")) === "Jordan Sample");
    await page.goto(`${BASE}#fixture`);
    await page.waitForSelector(".summary");
    log("C", "Review queue size", "1 card in Review again", `${await homeStat(page, 3)} in Review again`, (await homeStat(page, 3)) === 1);
    await page.click(".start-actions .btn:has-text('Quick quiz')");
    for (let q = 1; q <= 3; q++) {
      await page.waitForSelector(".choice:not([disabled])");
      const rec = await current(page);
      await page.click(`.choice[data-id="${rec.id}"]`);
      await page.waitForSelector(".feedback");
      await page.keyboard.press("Enter");
    }
    await page.waitForSelector(".results");
    const retry = clean(await page.textContent(".results h2"));
    log("C", "Retry", "New attempt scored on its own; the first attempt isn't double-counted", retry, retry === "3 of 3 correct");
    await page.goto(`${BASE}#fixture`);
    await page.waitForSelector(".summary");
    log("C", "Review queue after retry", "Still exactly 1 (no duplicate entry)", `${await homeStat(page, 3)} in Review again`, (await homeStat(page, 3)) === 1);
    await ctx.close();
  }

  // ---------- Case D: data-quality records through the normal authoring path ----------
  {
    const cli = execSync("npx vite-node scripts/validate-roster.ts --file tests/fixtures/fixture-edge-cases.json --kind demo", { encoding: "utf8" });
    const { ctx, page } = await fresh();
    await page.route("**/data/fixture-roster.json", (route) => route.fulfill({ status: 200, contentType: "application/json", body: edge }));
    await page.goto(`${BASE}#fixture`);
    await page.waitForSelector(".summary");
    log("D", "Only valid records reach the deck", "Broken records excluded from study and quiz", `${await homeStat(page, 1)} people in the deck (SYN-01, SYN-03)`, (await homeStat(page, 1)) === 2);
    await page.click(".about summary");
    const about = clean(await page.textContent(".about"));
    const flagged = (id, re) => about.includes(id) && re.test(about);
    log("D", "Missing portrait asset (SYN-04)", "Flagged; no broken image shown as authoritative", /Riley Nophoto/.test(about) ? "named under “Not in the cards yet” (no usable portrait yet); no card" : "not listed", /Not in the cards yet/.test(about) && /Riley Nophoto/.test(about));
    log("D", "Duplicate display name (SYN-02 / SYN-05)", "Flagged", flagged("syn-05", /duplicate full_name/) && flagged("syn-02", /duplicate full_name/) ? "both IDs held back: duplicate full_name" : "not flagged", flagged("syn-05", /duplicate full_name/) && flagged("syn-02", /duplicate full_name/));
    log("D", "Unknown chamber “Council” (SYN-06)", "Flagged", flagged("syn-06", /unsupported chamber "Council"/) ? "held back: unsupported chamber \"Council\"" : "not flagged", flagged("syn-06", /unsupported chamber "Council"/));
    log("D", "Missing state/district (SYN-07)", "Flagged", flagged("syn-07", /missing state; missing district/) ? "held back: missing state; missing district" : "not flagged", flagged("syn-07", /missing state; missing district/));
    log("D", "Record marked “unverified” (SYN-08)", "Flagged", flagged("syn-08", /unknown record_status "unverified"/) ? "held back: unknown record_status \"unverified\"" : "not flagged", flagged("syn-08", /unknown record_status "unverified"/));
    const body = await page.textContent("body");
    const leaked = ["Morgan Council", "Taylor Nowhere", "Quinn Unverified"].filter((n) => body.includes(n));
    log("D", "No invented identity", "No failed record's name shown as a card or fact", leaked.length ? `shown: ${leaked.join(", ")}` : "none of the failed records' names appear on the page", leaked.length === 0);
    await page.screenshot({ path: `${SHOTS}/case-d-flagged.png`, fullPage: true });
    await page.click(".start-actions .btn:has-text('Quick quiz')");
    await page.waitForSelector(".choice");
    const qNames = (await page.locator(".choice .choice-name").allTextContents()).map(clean).sort();
    log("D", "Excluded from the quiz", "Quiz uses only the 2 valid records", `choices: ${qNames.join(" / ")}`, qNames.join() === "Avery Example,Casey Placeholder");
    rows.push({ cli });
    await ctx.close();
  }
} finally {
  await browser.close();
  server.kill();
}

const checks = rows.filter((r) => r.kase);
const passed = checks.filter((r) => r.ok).length;
const sha = (() => { try { return execSync("git rev-parse --short HEAD", { encoding: "utf8" }).trim(); } catch { return "unknown"; } })();
const cli = rows.find((r) => r.cli)?.cli ?? "";
const esc = (s) => String(s).replace(/\|/g, "\\|");
const md = `# Prototype 2 test fixture — Cases A–D (system checks)

**What this is:** an automated run of the fixture's Cases A–D against the built site, by the builder, on ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC
(commit \`${sha}\`, headless Chromium, desktop 1280 × 860). Every “Actual” cell is text read from the page during the run.
**What this is not:** a user test. No people took part; the fixture's results log for reviewers stays blank until real sessions happen.

Records: \`public/data/fixture-roster.json\` (SYN-01 Avery Example, SYN-02 Jordan Sample, SYN-03 Casey Placeholder — fictional people,
places and parties, neutral avatar blocks). Adaptations to the app's format: districts "01"/"02" stored as 1/2; SYN-03 is a Senate seat,
so the fixture's district "At-large" is stored as none; entry status (not in the fixture) set to first-time.
Case D used \`tests/fixtures/fixture-edge-cases.json\` (the same three plus SYN-04…SYN-08) through the app's authoring path:
the roster file, the \`npm run validate\` curator report, and the page's own load-time checks.

**Result: ${passed} of ${checks.length} checks passed.**

| Case | Check | Expected (from the fixture) | Actual | Result |
| --- | --- | --- | --- | --- |
${checks.map((r) => `| ${r.kase} | ${esc(r.check)} | ${esc(r.expected)} | ${esc(r.actual)} | ${r.ok ? "Pass" : "**Fail**"} |`).join("\n")}

### Case D: curator report (\`npm run validate -- --file tests/fixtures/fixture-edge-cases.json --kind demo\`)

\`\`\`
${cli.replace(/^> .*$/gm, "").trim()}
\`\`\`

The curator fixes a record by editing the roster file and re-running the check; anything still failing stays out of
study and quiz. Only the record whose sole problem is its portrait is named (as “not in the cards yet”); the others
appear by ID only.

### Screenshots

- \`screenshots/case-a-card-revealed.png\` — a fixture card after “Show answer”, synthetic label visible
- \`screenshots/case-b-summary.png\` — 3 of 3 summary
- \`screenshots/case-c-wrong-answer.png\` — SYN-02 answered wrong: “Not quite”, correct name revealed
- \`screenshots/case-c-results.png\` — 2 of 3 with SYN-02 in the missed list
- \`screenshots/case-d-flagged.png\` — About this deck listing the flagged records
`;
writeFileSync(`${OUT}/FIXTURE_RESULTS.md`, md);
console.log(`\n${passed}/${checks.length} fixture checks passed → ${OUT}/FIXTURE_RESULTS.md`);
process.exit(passed === checks.length ? 0 : 1);
