import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  answersCsv, buildTestSets, csvCell, isComplete, loadSessions, makeItem, newSession, nextTesterNumber, parseSessionsText, planFor, roundsCsv,
  saveSessions, scoreItems, sessionToText, summarize, testKey, TRANSFER_TAG, upsertSession, validateSession,
  type RoundResult, type TestSession,
} from "./abtest";
import { checkName, drillAnswer, drillChoices, drillCurrent, drillDone, GAP_AFTER_MISS, GAP_AFTER_PICK, newDrill, surnamesClash } from "./drill";
import { seededRng } from "./shuffle";
import { validateDeck } from "./validate";

const TODAY = "2026-11-28";
const realDeck = validateDeck(JSON.parse(readFileSync("public/data/roster.json", "utf8")), "real", TODAY);
const demoDeck = validateDeck(JSON.parse(readFileSync("public/data/demo-roster.json", "utf8")), "demo", TODAY);
const byId = new Map(realDeck.people.map((p) => [p.id, p]));

describe("typed name check", () => {
  it("counts the surname, with or without the first name, ignoring case and accents", () => {
    expect(checkName("Mendoza", "JoAnna Mendoza")).toBe(true);
    expect(checkName("joanna mendoza", "JoAnna Mendoza")).toBe(true);
    expect(checkName("  MENDOZA ", "JoAnna Mendoza")).toBe(true);
    expect(checkName("Jose Nunez", "José Núñez")).toBe(true);
  });
  it("accepts one wrong letter in surnames of five letters or more, not in shorter ones", () => {
    expect(checkName("Mendosa", "JoAnna Mendoza")).toBe(true);
    expect(checkName("Mendzoa", "JoAnna Mendoza")).toBe(false); // two letters off
    expect(checkName("Fard", "J. D. Ford")).toBe(false);
  });
  it("does not count a first name alone, or an empty answer", () => {
    expect(checkName("JoAnna", "JoAnna Mendoza")).toBe(false);
    expect(checkName("", "JoAnna Mendoza")).toBe(false);
    expect(checkName("   ", "JoAnna Mendoza")).toBe(false);
  });
  it("handles two-word surnames, suffixes and apostrophes", () => {
    expect(checkName("Wilpert", "Marni von Wilpert")).toBe(true);
    expect(checkName("von wilpert", "Marni von Wilpert")).toBe(true);
    expect(checkName("vonwilpert", "Marni von Wilpert")).toBe(true);
    expect(checkName("Smith", "Raymond Smith Jr.")).toBe(true);
    expect(checkName("Haynes", "Frederick Haynes III")).toBe(true);
    expect(checkName("O Brien", "Pat O'Brien")).toBe(true);
    expect(checkName("Gonzales-Torres", "Angela Gonzales-Torres")).toBe(true);
    expect(checkName("Torres", "Angela Gonzales-Torres")).toBe(true);
  });
  it("treats surnames one letter apart as clashing when either has five letters or more", () => {
    expect(surnamesClash("La Shawn Ford", "J. D. Ford")).toBe(true);
    expect(surnamesClash("A Ford", "B Forde")).toBe(true);
    expect(surnamesClash("A Ford", "B Lord")).toBe(false);
  });
});

describe("drill order", () => {
  const ids = ["a", "b", "c", "d", "e", "f"];
  it("asks every face, moves a right pick to typing, and counts a face learned only after it is typed right", () => {
    let s = newDrill(ids, seededRng(1));
    expect(new Set(s.queue)).toEqual(new Set(ids));
    const first = drillCurrent(s)!;
    s = drillAnswer(s, true);
    expect(s.stage[first]).toBe("type");
    expect(s.queue.indexOf(first)).toBe(GAP_AFTER_PICK);
    expect(s.learned).toEqual([]);
    while (drillCurrent(s) !== first) s = drillAnswer(s, true); // others get picked right in between
    s = drillAnswer(s, true);
    expect(s.learned).toContain(first);
    expect(s.queue).not.toContain(first);
  });
  it("sends a miss back to multiple choice and brings it back soon", () => {
    let s = newDrill(ids, seededRng(2));
    const first = drillCurrent(s)!;
    s = drillAnswer(s, true); // picked right → type
    while (drillCurrent(s) !== first) s = drillAnswer(s, true);
    s = drillAnswer(s, false); // typed wrong
    expect(s.stage[first]).toBe("choose");
    expect(s.queue.indexOf(first)).toBe(GAP_AFTER_MISS);
    expect(s.misses[first]).toBe(1);
  });
  it("ends once every face is learned; answering everything right takes two answers per face", () => {
    let s = newDrill(ids, seededRng(3));
    let guard = 0;
    while (!drillDone(s) && guard++ < 100) s = drillAnswer(s, true);
    expect(drillDone(s)).toBe(true);
    expect(s.answers).toBe(ids.length * 2);
    expect(new Set(s.learned)).toEqual(new Set(ids));
    expect(drillAnswer(s, true)).toBe(s); // nothing left to answer
  });
  it("offers the answer once among four names from the same set", () => {
    const c = drillChoices("c", ids, 4, seededRng(4));
    expect(c).toHaveLength(4);
    expect(c.filter((x) => x === "c")).toHaveLength(1);
    expect(c.every((x) => ids.includes(x))).toBe(true);
    expect(drillChoices("a", ["a", "b"], 4)).toHaveLength(2);
  });
});

describe("face sets and rotation", () => {
  const [a, b] = buildTestSets(realDeck.people);
  const people = (ids: string[]) => ids.map((id) => byId.get(id)!);
  const party = (ids: string[], re: RegExp) => people(ids).filter((p) => re.test(p.party ?? "")).length;
  it("builds two disjoint sets of 12 first-time House members", () => {
    expect(a).toHaveLength(12);
    expect(b).toHaveLength(12);
    expect(a.filter((id) => b.includes(id))).toEqual([]);
    expect(people([...a, ...b]).every((p) => p.chamber === "House" && p.entry_status === "first-time")).toBe(true);
  });
  it("gives both sets the same party mix and no surnames that could be confused", () => {
    expect(party(a, /^Democratic/)).toBe(party(b, /^Democratic/));
    expect(party(a, /^Republican/)).toBe(party(b, /^Republican/));
    const all = people([...a, ...b]);
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) expect(surnamesClash(all[i].full_name, all[j].full_name)).toBe(false);
  });
  it("is the same for every tester, whatever order the roster lists people in", () => {
    expect(buildTestSets([...realDeck.people].reverse())).toEqual([a, b]);
  });
  it("falls back to smaller sets for a small deck", () => {
    const [x, y] = buildTestSets(demoDeck.people);
    expect(x.length).toBe(y.length);
    expect(x.length).toBeGreaterThanOrEqual(3);
    expect(x.filter((id) => y.includes(id))).toEqual([]);
  });
  it("rotates order and sets over every four testers", () => {
    const plans = [1, 2, 3, 4].map(planFor);
    expect(plans.map((p) => p.map((r) => `${r.version}:${r.set}`).join(" "))).toEqual([
      "flashcards:0 drill:1", "drill:0 flashcards:1", "flashcards:1 drill:0", "drill:1 flashcards:0",
    ]);
    expect(planFor(5)).toEqual(planFor(1));
    for (const v of ["flashcards", "drill"] as const) {
      expect(plans.filter((p) => p[0].version === v)).toHaveLength(2); // goes first for half the testers
      expect(plans.filter((p) => p.some((r) => r.version === v && r.set === 0))).toHaveLength(2); // used with each set equally
    }
  });
});

// A complete session built from the real sets, with the given number of right answers per version.
function session(n: number, right: { flashcards: number; drill: number }, extra: Partial<TestSession> = {}): TestSession {
  const sets = buildTestSets(realDeck.people);
  const s = newSession(realDeck.meta.deck_id, n, sets, new Date("2026-12-13T15:00:00Z"));
  s.rounds = planFor(n).map((plan): RoundResult => ({
    version: plan.version, set: plan.set, ids: sets[plan.set], studyMs: 240_000, ended: "ready", steps: 20, hits: 12,
    test: sets[plan.set].map((id, i) => makeItem(id, i < right[plan.version] ? byId.get(id)!.full_name : "", byId.get(id)!.full_name, 4000)),
    testMs: 50_000, ease: 4, confidence: 3,
  }));
  s.completedAt = "2026-12-13T15:20:00Z";
  return { ...s, ...extra };
}

describe("scoring and summary", () => {
  it("scores typed answers, respects a moderator override, and can leave out faces known before", () => {
    const items = [makeItem("x", "Mendoza", "JoAnna Mendoza", 1000), makeItem("y", "nope", "Test Person", 1000), { ...makeItem("z", "Jones", "Ann Smith", 1000) }];
    expect(items.map((i) => i.auto)).toEqual([true, false, false]);
    items[2].override = true;
    expect(scoreItems(items)).toEqual({ right: 2, total: 3, rightNew: 2, totalNew: 3 });
    expect(scoreItems(items, ["x"])).toEqual({ right: 2, total: 3, rightNew: 1, totalNew: 2 });
  });
  it("summarizes complete sessions only, per version, with head-to-head counts and preferences", () => {
    const sessions = [
      session(1, { flashcards: 6, drill: 9 }, { preference: "drill" }),
      session(2, { flashcards: 7, drill: 7 }, { preference: "flashcards" }),
      session(3, { flashcards: 8, drill: 5 }),
      { ...session(4, { flashcards: 1, drill: 1 }), rounds: [] }, // abandoned: left out
    ];
    const sum = summarize(sessions);
    expect(sum.complete).toBe(3);
    expect(sum.byVersion.flashcards.right).toEqual([6, 7, 8]);
    expect(sum.byVersion.drill.right).toEqual([9, 7, 5]);
    expect(sum.better).toEqual({ flashcards: 1, drill: 1, same: 1 });
    expect(sum.preference).toEqual({ flashcards: 1, drill: 1, none: 0, unanswered: 1 });
    expect(sum.firstVersion).toEqual({ flashcards: 2, drill: 1 });
    expect(sum.byVersion.drill.medianStudySec).toBe(240);
    expect(sum.byVersion.drill.meanEase).toBe(4);
  });
  it("splits a retest by the version each face was learned with", () => {
    const s = session(1, { flashcards: 12, drill: 12 });
    s.retests = [{ at: "2026-12-14T15:00:00Z", items: [...s.sets[0], ...s.sets[1]].map((id) => makeItem(id, s.sets[0].includes(id) ? byId.get(id)!.full_name : "", byId.get(id)!.full_name, 2000)) }];
    const sum = summarize([s]);
    expect(sum.byVersion.flashcards.retest).toEqual({ right: 12, total: 12, testers: 1 }); // T1: flashcards had set 1
    expect(sum.byVersion.drill.retest).toEqual({ right: 0, total: 12, testers: 1 });
  });
  it("writes CSV that spreadsheets read safely", () => {
    expect(csvCell("a,b")).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    const s = session(1, { flashcards: 3, drill: 4 });
    const rounds = roundsCsv([s]).trim().split("\n");
    expect(rounds).toHaveLength(3);
    expect(rounds[1]).toContain("T1,");
    const answers = answersCsv([s], (id) => byId.get(id)!.full_name).trim().split("\n");
    expect(answers).toHaveLength(1 + 24);
  });
});

describe("moving results between phones, and storage", () => {
  const known = new Set(realDeck.people.map((p) => p.id));
  const deckId = realDeck.meta.deck_id;
  it("reads back a copied result exactly, including several pasted together", () => {
    const s1 = session(1, { flashcards: 5, drill: 8 }, { preference: "drill", note: "liked typing" });
    const s2 = session(2, { flashcards: 6, drill: 6 });
    const { sessions, errors } = parseSessionsText(`Here you go!\n${sessionToText(s1)}\n\n${sessionToText(s2)}`, deckId, known);
    expect(errors).toEqual([]);
    expect(sessions).toEqual([s1, s2]);
  });
  it("refuses results from another deck, with unknown people, or cut off", () => {
    const s = session(1, { flashcards: 5, drill: 8 });
    expect(parseSessionsText(sessionToText(s), "demo-deck", known).errors.join()).toMatch(/another deck/);
    const odd = JSON.parse(JSON.stringify(s));
    odd.rounds[0].test[0].id = "someone-else";
    expect(parseSessionsText(`${TRANSFER_TAG}\n${JSON.stringify(odd)}`, deckId, known).errors.join()).toMatch(/doesn't read right/);
    expect(parseSessionsText(sessionToText(s).slice(0, 200), deckId, known).errors.join()).toMatch(/cut off|no result/);
    expect(parseSessionsText("hello", deckId, known).errors.join()).toMatch(/no result|Nothing/);
  });
  it("drops fields it doesn't know and rejects ratings out of range", () => {
    const s = session(1, { flashcards: 5, drill: 8 });
    const extra = { ...JSON.parse(JSON.stringify(s)), surprise: "<script>" };
    expect(validateSession(extra, deckId, known)).toEqual(s);
    const bad = JSON.parse(JSON.stringify(s));
    bad.rounds[0].ease = 9;
    expect(() => validateSession(bad, deckId, known)).toThrow(/ratings/);
  });
  it("saves per deck, replaces a session by ID, and numbers the next tester", () => {
    const mem = new Map<string, string>();
    const st = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) };
    const s1 = session(1, { flashcards: 5, drill: 8 });
    let list = upsertSession([], s1);
    list = upsertSession(list, { ...s1, note: "updated" });
    list = upsertSession(list, session(2, { flashcards: 1, drill: 2 }));
    saveSessions(deckId, list, st);
    expect(mem.has(testKey(deckId))).toBe(true);
    const back = loadSessions(deckId, known, st);
    expect(back.map((s) => s.note ?? null)).toEqual(["updated", null]);
    expect(loadSessions("other-deck", known, st)).toEqual([]);
    expect(nextTesterNumber(back)).toBe(3);
    expect(nextTesterNumber([])).toBe(1);
    expect(isComplete(back[0])).toBe(true);
  });
});

