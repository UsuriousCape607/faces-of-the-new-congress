// Browser checks for Prototype 3: Drill on the home page, and the two-version user test at #congress-test.
// Usage: npm run build && node tests/e2e/abtest.mjs   (also run by `npm run test:e2e`). Saves phone screenshots to docs/screenshots.
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const PORT = 4184;
const BASE = `http://127.0.0.1:${PORT}/`;
const SHOTS = "docs/screenshots";
mkdirSync(SHOTS, { recursive: true });

const roster = JSON.parse(readFileSync("public/data/roster.json", "utf8"));
const byPortrait = new Map(roster.records.filter((r) => r.portrait_url).map((r) => [r.portrait_url, r]));
const houseN = roster.records.filter((r) => r.portrait_url && r.chamber === "House" && r.entry_status !== "chamber-switch").length;
const results = [];
function check(name, ok, detail = "") {
  results.push({ name, ok: !!ok });
  console.log(`[${ok ? "PASS" : "FAIL"}] ${name}${detail ? ` — ${detail}` : ""}`);
}
const lastName = (full) => full.replace(/,?\s+(Jr\.|Sr\.|II|III|IV)$/, "").split(" ").slice(-1)[0];
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const personAt = async (page, sel) => byPortrait.get((await page.getAttribute(sel, "src")).replace(/^\.?\//, ""));

/** Answer the drill until it ends. `plan(n, person, stage)` returns "right", "wrong" or "typo". Returns the answers given. */
async function playDrill(page, plan = () => "right", until = async () => false) {
  let n = 0;
  for (; n < 200; n++) {
    if (await until()) break;
    const card = await page.$(".drill .card");
    if (!card) break;
    const p = await personAt(page, ".drill .portrait img");
    const how = plan(n, p, (await page.$(".drill .choices")) ? "choose" : "type");
    if (await page.$(".drill .choices")) {
      const choice = page.locator(".drill .choice", { has: page.locator(".choice-name", { hasText: new RegExp(`^${esc(p.full_name)}$`) }) });
      if (how === "wrong") await page.locator(".drill .choice").filter({ hasNot: page.locator(".choice-name", { hasText: new RegExp(`^${esc(p.full_name)}$`) }) }).first().click();
      else await choice.click();
    } else {
      const ln = lastName(p.full_name);
      await page.fill(".drill .typed-input", how === "wrong" ? "Nobody" : how === "typo" && ln.length >= 5 ? `${ln.slice(0, -1)}x` : p.full_name);
      await page.click(".drill .typed-actions .btn-primary");
    }
    await page.locator(".drill .btn-wide").click({ timeout: 3000 }).catch(() => {});
    await page.waitForFunction(() => !document.querySelector(".drill .feedback"), null, { timeout: 5000 }).catch(() => {});
  }
  return n;
}

/** Type every name in the recall test. `plan(i, person)` returns the text to type ("" = I don't know). */
async function playRecall(page, plan) {
  const typed = [];
  for (let i = 0; i < 60 && (await page.$(".recall")); i++) {
    const p = await personAt(page, ".recall .portrait img");
    const text = plan(i, p);
    typed.push({ p, text });
    if (text) { await page.fill(".recall .typed-input", text); await page.click(".recall .typed-actions .btn-primary"); }
    else await page.click(".recall .typed-actions .btn-quiet");
    await page.waitForTimeout(20);
  }
  return typed;
}

const noSideScroll = async (page, label) => {
  const [sw, iw] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  check(`375px: no horizontal scroll on ${label}`, sw <= iw, `${sw} vs ${iw}`);
};

const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--port", String(PORT), "--strictPort", "--host", "127.0.0.1"], { stdio: "pipe" });
await new Promise((resolve, reject) => {
  const t = setTimeout(() => reject(new Error("preview server did not start")), 30000);
  server.stdout.on("data", (d) => { if (String(d).includes(String(PORT))) { clearTimeout(t); resolve(); } });
});

const browser = await chromium.launch();
const errors = [];
const watch = (page) => {
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
};
try {
  const phoneOpts = { viewport: { width: 375, height: 760 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

  // 1. Drill from the home page (version B as an everyday mode).
  const ctx = await browser.newContext(phoneOpts);
  const page = await ctx.newPage();
  watch(page);
  await page.goto(`${BASE}#congress`);
  await page.waitForSelector(".start-actions");
  check("home has a Drill button that says how many faces", /Learn 10 of \d+ new members/.test(await page.textContent(".start-actions")));
  await page.click(".segmented label:has-text('House reps')");
  check("Drill button follows the scope (House reps)", (await page.textContent(".start-actions")).includes(`Learn 10 of ${houseN} House reps`));
  await page.click(".start-actions button:has-text('Drill')");
  await page.waitForSelector(".drill .choices");
  check("drill starts at step 1: pick the name, Learned 0 of 10", (await page.textContent(".drill .chip-step")).includes("Step 1 of 2") && (await page.textContent(".drill .counter")).includes("Learned 0 of 10"));
  await page.waitForTimeout(500); // let the card finish arriving
  await page.screenshot({ path: `${SHOTS}/drill-step1.png` });
  await noSideScroll(page, "#congress-drill");
  const firstRound = new Set();
  let missedId = null;
  let sawWrong = false, sawTypo = false, typoStayed = false, sawType = false;
  const answers = await playDrill(page, (n, p, stage) => {
    firstRound.add(p.id);
    if (n === 0) { missedId = p.id; return "wrong"; }
    if (stage === "type" && !sawTypo && lastName(p.full_name).length >= 5) { sawTypo = true; return "typo"; }
    return "right";
  }, async () => {
    if (!sawWrong && (await page.$(".drill .feedback.bad"))) sawWrong = true;
    if (!sawType && (await page.$(".drill .typed-input"))) {
      sawType = true;
      check("step 2 asks to type the name, with a visible label", (await page.textContent(".drill .chip-step")).includes("Step 2 of 2") && (await page.textContent(".drill .typed-label")) === "Type the name");
      await page.waitForTimeout(500); // let the card finish arriving
      await page.screenshot({ path: `${SHOTS}/drill-step2.png` });
    }
    return false;
  });
  check("drill ends when every face is learned (10 faces × 2 steps + 1 miss = 21 answers)", (await page.textContent(".end-panel h2")).includes("You learned all 10 faces") && answers === 21, `${answers} answers`);
  check("drilled faces are the 10 shown", firstRound.size === 10);
  await page.click("text=Back to home");
  await page.waitForSelector(".summary");
  check("a drill miss goes to Review again", Number((await page.textContent(".summary .stat:nth-child(3) strong")).trim()) === 1);
  await page.click(".segmented label:has-text('House reps')");
  await page.click(".start-actions button:has-text('Drill')");
  await page.waitForSelector(".drill .choices");
  const secondRound = new Set();
  await playDrill(page, (n, p) => { secondRound.add(p.id); return "right"; });
  check("the next drill from home includes the face missed last time (Review again comes first)", secondRound.size === 10 && secondRound.has(missedId));

  // A near-miss spelling is right but stays up so the spelling can be read.
  const ctx2 = await browser.newContext(phoneOpts);
  const p2 = await ctx2.newPage();
  watch(p2);
  await p2.goto(`${BASE}#congress-drill`);
  await p2.waitForSelector(".drill .choices");
  for (let i = 0; i < 30 && !(await p2.$(".drill .typed-input")); i++) {
    await playDrill(p2, () => "right", async () => !!(await p2.$(".drill .typed-input")));
  }
  let typoPerson = await personAt(p2, ".drill .portrait img");
  while (lastName(typoPerson.full_name).length < 5 && (await p2.$(".drill .typed-input"))) {
    await p2.fill(".drill .typed-input", typoPerson.full_name);
    await p2.click(".drill .typed-actions .btn-primary");
    await p2.locator(".drill .btn-wide").click({ timeout: 3000 }).catch(() => {});
    await playDrill(p2, () => "right", async () => !!(await p2.$(".drill .typed-input")));
    typoPerson = await personAt(p2, ".drill .portrait img");
  }
  const ln = lastName(typoPerson.full_name);
  await p2.fill(".drill .typed-input", `${ln.slice(0, -1)}x`);
  await p2.click(".drill .typed-actions .btn-primary");
  await p2.waitForSelector(".drill .feedback");
  check("one wrong letter in a long surname counts as right, with a spelling note", (await p2.textContent(".drill .feedback")).includes("Correct") && (await p2.textContent(".drill .feedback")).includes("check the spelling"));
  await p2.waitForTimeout(1800);
  typoStayed = !!(await p2.$(".drill .feedback"));
  check("…and doesn't move on by itself, so the spelling can be read", typoStayed);
  await ctx2.close();

  // Every answer waits for Continue (a tester asked for time to read after a right answer), and on a phone the
  // feedback and Continue are brought on screen; the next face starts at the top. Laptops don't move.
  const rightAnswer = async (pg) => {
    await pg.goto(`${BASE}#congress-drill`);
    await pg.waitForSelector(".drill .choices");
    await pg.waitForTimeout(500);
    const who = await personAt(pg, ".drill .portrait img");
    await pg.locator(".drill .choice", { has: pg.locator(".choice-name", { hasText: new RegExp(`^${esc(who.full_name)}$`) }) }).click();
  };
  const inView = (pg) => pg.evaluate(() => {
    const b = document.querySelector(".drill .btn-wide").getBoundingClientRect();
    const f = document.querySelector(".drill .feedback").getBoundingClientRect();
    const h = document.querySelector(".site-header").getBoundingClientRect().bottom;
    return b.bottom <= innerHeight && f.top >= h - 1;
  });
  const ctx3 = await browser.newContext(phoneOpts);
  const p3 = await ctx3.newPage();
  watch(p3);
  await rightAnswer(p3);
  await p3.waitForTimeout(3000);
  check("a right answer waits for Continue (still showing after 3 s)", !!(await p3.$(".drill .feedback.ok")));
  check("on a phone, the answer and Continue are brought on screen", await inView(p3), `scrolled ${await p3.evaluate(() => scrollY)}px`);
  await p3.click(".drill .btn-wide");
  await p3.waitForFunction(() => !document.querySelector(".drill .feedback"));
  check("Continue brings the next face back to the top", (await p3.evaluate(() => scrollY)) === 0);
  await ctx3.close();
  const ctx4 = await browser.newContext({ ...phoneOpts, reducedMotion: "reduce" });
  const p4 = await ctx4.newPage();
  watch(p4);
  await rightAnswer(p4);
  await p4.waitForTimeout(60);
  check("with reduced motion, the answer is brought on screen at once (no glide)", await inView(p4));
  await ctx4.close();
  const ctx5 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const p5 = await ctx5.newPage();
  watch(p5);
  await rightAnswer(p5);
  await p5.waitForTimeout(600);
  check("on a laptop the page doesn't move after an answer (it already fits)", (await p5.evaluate(() => scrollY)) === 0 && (await inView(p5)));
  await ctx5.close();

  // 2. The user test, on a phone, with a fake clock so the 5-minute limit can be checked.
  const tctx = await browser.newContext({ ...phoneOpts, permissions: ["clipboard-read", "clipboard-write"], acceptDownloads: true });
  const t = await tctx.newPage();
  watch(t);
  await t.clock.install();
  await t.goto(`${BASE}#congress-test`);
  await t.waitForSelector(".test-setup");
  const setupText = await t.textContent(".test-setup");
  check("test setup explains both ways and the 5-minute rounds", setupText.includes("Flashcards") && setupText.includes("Drill") && setupText.includes("up to 5 minutes"));
  check("tester 1 gets Flashcards with set 1, then Drill with set 2", (await t.textContent(".plan-line")).replace(/\s+/g, " ").includes("Round 1: Flashcards with face set 1 · Round 2: Drill with face set 2"));
  await t.fill(".tester-input input", "2");
  check("tester 2 starts with Drill (the order rotates)", (await t.textContent(".plan-line")).replace(/\s+/g, " ").includes("Round 1: Drill with face set 1"));
  await t.fill(".tester-input input", "1");
  await t.screenshot({ path: `${SHOTS}/test-setup.png`, fullPage: true });
  await noSideScroll(t, "#congress-test setup");
  await t.click("text=Start the test for T1");
  await t.waitForSelector(".round-intro");
  check("round 1 intro names the version and the time limit", (await t.textContent(".round-intro h2")) === "Flashcards" && (await t.textContent(".round-intro")).includes("Up to 5 minutes"));
  await t.click("text=Start round 1");
  await t.waitForSelector(".test-bar");
  check("round timer starts at 5:00", (await t.textContent(".timer")).includes("5:00 left"));
  await t.waitForSelector(".swipe-card");
  await t.click(".mark-row button:has-text('Review again')");
  await t.click(".card-nav button:has-text('Next')");
  await t.clock.fastForward("05:01");
  await t.waitForSelector(".recall");
  check("when time runs out the test starts by itself", (await t.textContent(".test-note")).includes("Time’s up"));
  check("the test asks to type the name, and shows no answers", (await t.textContent(".recall")).includes("No answers are shown until the end") && !(await t.$(".recall .person-name")));
  const r1 = await playRecall(t, (i, p) => (i === 0 ? "" : lastName(p.full_name)));
  check("test 1 has 12 faces, each once", r1.length === 12 && new Set(r1.map((x) => x.p.id)).size === 12);
  await t.waitForSelector(".scale");
  check("ratings must be chosen before going on", await t.isDisabled("text=On to round 2"));
  await t.click(".scale:nth-of-type(1) label:nth-child(4)");
  await t.click(".scale:nth-of-type(2) label:nth-child(3)");
  await t.click("text=On to round 2");
  await t.waitForSelector(".round-intro");
  check("round 2 is Drill", (await t.textContent(".round-intro h2")) === "Drill");
  await t.click("text=Start round 2");
  await t.waitForSelector(".drill .choices");
  const r2faces = new Set();
  await playDrill(t, (n, p) => { r2faces.add(p.id); return "right"; });
  await t.waitForSelector(".recall");
  check("when Drill has every face learned, the test starts", (await t.textContent(".test-note")).includes("All 12 faces learned"));
  check("round 2 uses 12 different faces from round 1", r2faces.size === 12 && [...r2faces].every((id) => !r1.some((x) => x.p.id === id)));
  let typoDone = false;
  const r2 = await playRecall(t, (i, p) => { const l = lastName(p.full_name); if (!typoDone && l.length >= 5) { typoDone = true; return `${l.slice(0, -1)}x`; } return p.full_name; });
  await t.click(".scale:nth-of-type(1) label:nth-child(3)");
  await t.click(".scale:nth-of-type(2) label:nth-child(4)");
  await t.click("text=Continue");
  await t.waitForSelector(".pick");
  check("preference must be chosen before going on", await t.isDisabled(".actions .btn-primary"));
  await t.click(".pick-option:has-text('Drill')");
  await t.fill(".note-box", "Automated browser check: not a real tester.");
  await t.click("text=Continue");
  await t.waitForSelector(".knew-grid");
  check("“knew before” lists all 24 faces with names", (await t.locator(".knew-grid li").count()) === 24);
  const knewName = (await t.textContent(".knew-grid li:first-child .tile-name")).trim();
  await t.click(".knew-grid li:first-child button");
  await t.click("text=See results");
  await t.waitForSelector(".test-results");
  const head = (await t.textContent(".test-results h2")).replace(/\s+/g, " ");
  check("results: Flashcards 11 of 12 (one “I don't know”), Drill 12 of 12 (one typo accepted)", head.includes("Flashcards 11 of 12") && head.includes("Drill 12 of 12"), head);
  const table = (await t.textContent(".test-results .data-table")).replace(/\s+/g, " ");
  check("results show the study time ended by the clock at 5:00", table.includes("5:00 (time ran out)"));
  check("results show both ratings and the preference and note", table.includes("Ease (1–5)") && (await t.textContent(".test-results")).includes("Would open on the Metro: Drill") && (await t.textContent(".tester-note")).includes("Automated browser check: not a real tester."));
  check("results name the person known before and score new faces separately", (await t.textContent(".test-results")).includes(`Knew before today: ${knewName}`) && table.includes("New faces only"));
  await t.click(".scoring summary");
  await t.click(".scoring-list li:has-text('“I don’t know”') button");
  check("the moderator can override a mark, and it is labeled", (await t.textContent(".test-results h2")).includes("Flashcards 12 of 12") && (await t.textContent(".scoring")).includes("changed by moderator"));
  await t.evaluate(() => window.scrollTo(0, 0));
  await t.waitForTimeout(300);
  await t.screenshot({ path: `${SHOTS}/test-results.png`, fullPage: true, clip: { x: 0, y: 0, width: 375, height: 1300 } });
  await noSideScroll(t, "test results");
  await t.click("text=Copy results");
  await t.waitForSelector(".copy-box [role=status]");
  const copied = await t.evaluate(() => navigator.clipboard.readText());
  check("Copy results puts the tagged result on the clipboard", copied.startsWith("faces-test-results-v1") && copied.includes('"tester":"T1"'));

  await t.click("text=All results");
  await t.waitForSelector("#all-title");
  check("all results: 1 complete session, with each version's scores", (await t.textContent("#all-title")).includes("1 complete session") && (await t.textContent(".data-table")).includes("12/12"));
  const [dl] = await Promise.all([t.waitForEvent("download"), t.click("text=Download rounds (CSV)")]);
  const csv = readFileSync(await dl.path(), "utf8");
  check("rounds CSV downloads with one row per round", dl.suggestedFilename() === "faces-test-rounds.csv" && csv.split("\n").filter(Boolean).length === 3 && csv.startsWith("tester,session_id"));
  const [dl2] = await Promise.all([t.waitForEvent("download"), t.click("text=Download every answer (CSV)")]);
  check("answers CSV has all 24 typed answers", readFileSync(await dl2.path(), "utf8").split("\n").filter(Boolean).length === 25);
  await t.click("text=Delete all test results…");
  await t.click(".confirm .btn-danger");
  check("results can be deleted (with a confirmation)", (await t.textContent(".test-results")).includes("No complete sessions yet"));
  await t.click(".import summary");
  await t.fill(".import textarea", "hello there");
  await t.click(".import .actions .btn");
  check("pasting something else is refused with a reason", (await t.textContent(".import")).includes("Not added"));
  await t.fill(".import textarea", `Here you go:\n${copied}`);
  await t.click(".import .actions .btn");
  check("pasting copied results adds the session back", (await t.textContent(".import")).includes("Added T1") && (await t.textContent("#all-title")).includes("1 complete session"));

  await t.goto(`${BASE}#congress`);
  await t.waitForSelector(".summary");
  check("marks made during a test round don't touch the saved study progress", Number((await t.textContent(".summary .stat:nth-child(3) strong")).trim()) === 0);
  await t.goto("about:blank");
  await t.goto(`${BASE}#congress-test`);
  await t.waitForSelector(".test-setup");
  check("results survive a reload, and the next tester is T2", (await t.textContent(".test-setup")).includes("1 complete") && (await t.inputValue(".tester-input input")) === "2");
  await t.goto(`${BASE}#demo-test`);
  await t.waitForSelector(".test-setup");
  check("the synthetic demo has its own practice test with smaller sets", (await t.textContent(".test-setup")).includes("6 invented people") && (await t.textContent(".test-setup")).includes("practice run"));
  check("demo results are kept apart from the real deck's", !(await t.textContent(".test-setup")).includes("complete"));
  await t.goto(`${BASE}#congress`);
  await t.waitForSelector(".site-footer");
  check("footer links to the user test", (await t.getAttribute(".site-footer a[href='#congress-test']", "href")) === "#congress-test");

  check("no console errors", errors.length === 0, errors.join(" | "));
} finally {
  await browser.close();
  server.kill();
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} Prototype 3 checks passed`);
process.exit(failed.length ? 1 : 0);
