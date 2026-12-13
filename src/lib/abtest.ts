// Prototype 3: a two-version test of how to learn faces (Flashcards vs Drill), measured the same way for both.
// Each tester learns two matched sets of faces, one with each version; the order and the set each version gets rotate
// across testers so neither decides the result. After each round: a typed-name test, an ease rating and a confidence
// rating; at the end, a preference. Results stay in this browser unless someone copies or downloads them.

import type { Person } from "../types";
import { checkName, surnamesClash } from "./drill";
import { PREFIX, readJson, store, writeJson, type StorageLike } from "./progress";
import { seededRng, shuffle } from "./shuffle";

export type Version = "flashcards" | "drill";
export const VERSIONS: readonly Version[] = ["flashcards", "drill"];
export const VERSION_LABEL: Record<Version, string> = { flashcards: "Flashcards", drill: "Drill" };
export const VERSION_HOW: Record<Version, string> = {
  flashcards: "Look at each face, say the name to yourself, then show the answer. Mark “I know this” or “Review again”. Go through the cards as many times as you like.",
  drill: "The app asks the questions. First pick the name from four, then type it the next time that face comes up. Miss one and it comes back soon. A face counts as learned once you pick it and then type it right.",
};

/** Faces per set. Two sets per tester. */
export const SET_SIZE = 12;
/** Study time limit per round, the same for both versions. Testers can stop sooner. */
export const STUDY_SECONDS = 300;
/** Fixed seed: every tester gets the same two sets (as long as the roster file doesn't change). */
export const SET_SEED = 2027;

export type SetIndex = 0 | 1;

const partyGroup = (p: Person) => (/^Democratic/.test(p.party ?? "") ? "D" : /^Republican/.test(p.party ?? "") ? "R" : "other");

/**
 * Two disjoint sets of the same size, drawn from first-time House members (the people testers are least likely to know
 * already), with the same party mix in each set and no two surnames close enough to be confused when typed.
 * Decks too small for that (the synthetic demo) use everyone except chamber switchers. Deterministic for a given roster.
 */
export function buildTestSets(people: readonly Person[], size = SET_SIZE, seed = SET_SEED): [string[], string[]] {
  const sorted = [...people].sort((a, b) => a.id.localeCompare(b.id));
  const houseNew = sorted.filter((p) => p.chamber === "House" && p.entry_status === "first-time");
  const pool = houseNew.length >= size * 2 ? houseNew : sorted.filter((p) => p.entry_status !== "chamber-switch");
  const accepted: Person[] = [];
  for (const p of shuffle(pool, seededRng(seed))) {
    if (!accepted.some((q) => surnamesClash(q.full_name, p.full_name))) accepted.push(p);
  }
  const n = Math.min(size, Math.floor(accepted.length / 2));
  const groups = new Map<string, Person[]>();
  for (const p of accepted) groups.set(partyGroup(p), [...(groups.get(partyGroup(p)) ?? []), p]);
  const keys = [...groups.keys()].sort();
  // Seats per set for each party group: proportional (largest remainder), each limited to what the group can fill twice.
  const cap = keys.map((k) => Math.floor(groups.get(k)!.length / 2));
  const raw = keys.map((k) => (n * groups.get(k)!.length) / accepted.length);
  const quota = raw.map((r, i) => Math.min(Math.floor(r), cap[i]));
  const byRemainder = keys.map((_, i) => i).sort((a, b) => raw[b] - Math.floor(raw[b]) - (raw[a] - Math.floor(raw[a])) || a - b);
  let left = n - quota.reduce((s, q) => s + q, 0);
  for (let pass = 0; left > 0 && pass < 2 * n; pass++) {
    for (const i of byRemainder) if (left > 0 && quota[i] < cap[i]) { quota[i]++; left--; }
  }
  const a: string[] = [], b: string[] = [];
  keys.forEach((k, i) => groups.get(k)!.slice(0, quota[i] * 2).forEach((p, j) => (j % 2 ? b : a).push(p.id)));
  return [a, b];
}

export interface RoundPlan { version: Version; set: SetIndex }

/**
 * Rotation over every four testers: T1 Flashcards→Drill (set 1, then 2), T2 Drill→Flashcards (set 1, then 2),
 * T3 Flashcards→Drill (set 2, then 1), T4 Drill→Flashcards (set 2, then 1). Each version goes first equally often and
 * is used with each set equally often.
 */
export function planFor(testerNumber: number): [RoundPlan, RoundPlan] {
  const k = (Math.max(1, Math.floor(testerNumber)) - 1) % 4;
  const first: Version = k % 2 === 0 ? "flashcards" : "drill";
  const firstSet: SetIndex = k < 2 ? 0 : 1;
  return [{ version: first, set: firstSet }, { version: first === "flashcards" ? "drill" : "flashcards", set: firstSet === 0 ? 1 : 0 }];
}

// ---------- Session records ----------

export interface TestItem {
  id: string; // the answer key: the record ID of the face shown
  typed: string; // exactly what was typed ("" = “I don't know”)
  auto: boolean; // the automatic check (checkName)
  override?: boolean; // set only if the moderator changed the automatic check
  ms: number; // time on this face
}

export type RoundEnd = "ready" | "time" | "learned";

export interface RoundResult {
  version: Version;
  set: SetIndex;
  ids: string[];
  studyMs: number;
  ended: RoundEnd;
  /** Flashcards: cards shown (going through again counts again). Drill: questions answered. */
  steps: number;
  /** Flashcards: answers shown. Drill: right answers. */
  hits: number;
  /** Drill only: faces learned (picked, then typed right). */
  learned?: number;
  test: TestItem[];
  testMs: number;
  ease?: number; // 1–5
  confidence?: number; // 1–5
}

export interface Retest { at: string; items: TestItem[] }

export interface TestSession {
  schema: 1;
  id: string;
  deckId: string;
  tester: string; // a code like "T3", never a name
  testerNumber: number;
  createdAt: string;
  completedAt?: string;
  device: "touch" | "pointer";
  sets: [string[], string[]];
  rounds: RoundResult[];
  preference?: Version | "none";
  note?: string;
  knewBefore: string[];
  retests: Retest[];
}

export function newSession(deckId: string, testerNumber: number, sets: [string[], string[]], now = new Date(), device: TestSession["device"] = "touch"): TestSession {
  const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `s-${now.getTime()}-${Math.floor(Math.random() * 1e9)}`;
  return { schema: 1, id, deckId, tester: `T${testerNumber}`, testerNumber, createdAt: now.toISOString(), device, sets: [sets[0].slice(), sets[1].slice()], rounds: [], knewBefore: [], retests: [] };
}

export function makeItem(id: string, typed: string, fullName: string, ms: number): TestItem {
  return { id, typed, auto: checkName(typed, fullName), ms: Math.max(0, Math.round(ms)) };
}

export const itemRight = (i: TestItem): boolean => i.override ?? i.auto;

export interface Score { right: number; total: number; rightNew: number; totalNew: number }

/** Right answers, also counted without the faces the tester already knew before the session. */
export function scoreItems(items: readonly TestItem[], knewBefore: readonly string[] = []): Score {
  const knew = new Set(knewBefore);
  const kept = items.filter((i) => !knew.has(i.id));
  return { right: items.filter(itemRight).length, total: items.length, rightNew: kept.filter(itemRight).length, totalNew: kept.length };
}

export const isComplete = (s: TestSession) => s.rounds.length === 2 && s.rounds.every((r) => r.test.length > 0);
export const roundFor = (s: TestSession, v: Version) => s.rounds.find((r) => r.version === v);

/** The latest retest, split by the version each face was learned with. */
export function retestByVersion(s: TestSession): Partial<Record<Version, Score>> {
  const last = s.retests[s.retests.length - 1];
  if (!last) return {};
  const out: Partial<Record<Version, Score>> = {};
  for (const r of s.rounds) out[r.version] = scoreItems(last.items.filter((i) => r.ids.includes(i.id)), s.knewBefore);
  return out;
}

// ---------- Summary across testers ----------

export interface VersionSummary {
  version: Version;
  testers: number;
  right: number[]; // per tester, in session order
  total: number[];
  /** Share right, leaving out faces the tester knew before. null if nothing is left. */
  shareNew: number | null;
  medianStudySec: number | null;
  meanEase: number | null;
  meanConfidence: number | null;
  /** Latest retests only. */
  retest: { right: number; total: number; testers: number };
}

export interface Summary {
  complete: number;
  byVersion: Record<Version, VersionSummary>;
  /** Testers who recalled more names with each version (same faces-known rule as shareNew). */
  better: Record<Version | "same", number>;
  preference: Record<Version | "none" | "unanswered", number>;
  firstVersion: Record<Version, number>;
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null);
const median = (xs: number[]) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b), m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

export function summarize(sessions: readonly TestSession[]): Summary {
  const done = sessions.filter(isComplete);
  const byVersion = {} as Record<Version, VersionSummary>;
  for (const v of VERSIONS) {
    const rounds = done.map((s) => ({ s, r: roundFor(s, v)! }));
    const scores = rounds.map(({ s, r }) => scoreItems(r.test, s.knewBefore));
    const newRight = scores.reduce((t, x) => t + x.rightNew, 0), newTotal = scores.reduce((t, x) => t + x.totalNew, 0);
    const re = done.map((s) => retestByVersion(s)[v]).filter((x): x is Score => !!x);
    byVersion[v] = {
      version: v,
      testers: rounds.length,
      right: scores.map((x) => x.right),
      total: scores.map((x) => x.total),
      shareNew: newTotal ? newRight / newTotal : null,
      medianStudySec: median(rounds.map(({ r }) => r.studyMs / 1000)),
      meanEase: mean(rounds.flatMap(({ r }) => (r.ease ? [r.ease] : []))),
      meanConfidence: mean(rounds.flatMap(({ r }) => (r.confidence ? [r.confidence] : []))),
      retest: { right: re.reduce((t, x) => t + x.rightNew, 0), total: re.reduce((t, x) => t + x.totalNew, 0), testers: re.length },
    };
  }
  const better = { flashcards: 0, drill: 0, same: 0 };
  const preference = { flashcards: 0, drill: 0, none: 0, unanswered: 0 };
  const firstVersion = { flashcards: 0, drill: 0 };
  for (const s of done) {
    const f = scoreItems(roundFor(s, "flashcards")!.test, s.knewBefore), d = scoreItems(roundFor(s, "drill")!.test, s.knewBefore);
    // Compare shares, since leaving out faces known before can leave the two rounds with different totals.
    const fs = f.totalNew ? f.rightNew / f.totalNew : 0, ds = d.totalNew ? d.rightNew / d.totalNew : 0;
    better[fs > ds ? "flashcards" : ds > fs ? "drill" : "same"]++;
    preference[s.preference ?? "unanswered"]++;
    firstVersion[s.rounds[0].version]++;
  }
  return { complete: done.length, byVersion, better, preference, firstVersion };
}

// ---------- CSV (opens in Sheets or Excel) ----------

/** Quote when needed; typed answers that start like a formula get a leading apostrophe so a spreadsheet won't run them. */
export function csvCell(v: unknown): string {
  let s = v === undefined || v === null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
const csvRow = (cells: unknown[]) => cells.map(csvCell).join(",");

export function roundsCsv(sessions: readonly TestSession[]): string {
  const head = ["tester", "session_id", "round", "version", "face_set", "study_seconds", "study_ended", "cards_or_questions", "answers_shown_or_right",
    "drill_learned", "test_right", "test_total", "right_excluding_known_before", "total_excluding_known_before", "test_seconds", "ease_1_5",
    "confidence_1_5", "preference", "latest_retest_right_excluding_known_before", "latest_retest_total_excluding_known_before", "device", "started", "completed"];
  const rows = sessions.flatMap((s) => s.rounds.map((r, i) => {
    const sc = scoreItems(r.test, s.knewBefore);
    const re = retestByVersion(s)[r.version];
    return csvRow([s.tester, s.id, i + 1, r.version, r.set + 1, Math.round(r.studyMs / 1000), r.ended, r.steps, r.hits, r.learned ?? "", sc.right, sc.total,
      sc.rightNew, sc.totalNew, Math.round(r.testMs / 1000), r.ease ?? "", r.confidence ?? "", s.preference ?? "", re?.rightNew ?? "", re?.totalNew ?? "",
      s.device, s.createdAt, s.completedAt ?? ""]);
  }));
  return [csvRow(head), ...rows].join("\n") + "\n";
}

export function answersCsv(sessions: readonly TestSession[], nameOf: (id: string) => string): string {
  const head = ["tester", "session_id", "test", "version", "record_id", "name", "typed", "auto_check", "moderator_override", "counted_right", "knew_before", "seconds"];
  const rows: string[] = [];
  for (const s of sessions) {
    const versionOf = (id: string) => s.rounds.find((r) => r.ids.includes(id))?.version ?? "";
    const add = (label: string, items: TestItem[]) => items.forEach((i) => rows.push(csvRow([s.tester, s.id, label, versionOf(i.id), i.id, nameOf(i.id), i.typed,
      i.auto ? "right" : "wrong", i.override === undefined ? "" : i.override ? "right" : "wrong", itemRight(i) ? 1 : 0, s.knewBefore.includes(i.id) ? 1 : 0, (i.ms / 1000).toFixed(1)])));
    s.rounds.forEach((r, i) => add(`round ${i + 1}`, r.test));
    s.retests.forEach((r) => add(`retest ${r.at}`, r.items));
  }
  return [csvRow(head), ...rows].join("\n") + "\n";
}

// ---------- Moving results between phones (copy and paste) ----------

export const TRANSFER_TAG = "faces-test-results-v1";

export const sessionToText = (s: TestSession) => `${TRANSFER_TAG}\n${JSON.stringify(s)}`;

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const isInt = (v: unknown, lo: number, hi: number): v is number => typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi;
const isNum = (v: unknown, lo: number, hi: number): v is number => typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi;
const isStr = (v: unknown, max: number): v is string => typeof v === "string" && v.length <= max;
const isDate = (v: unknown): v is string => isStr(v, 40) && !Number.isNaN(Date.parse(v));

class Invalid extends Error {}
function need(ok: boolean, what: string): asserts ok {
  if (!ok) throw new Invalid(what);
}

function cleanIds(v: unknown, known: ReadonlySet<string>, max: number, what: string): string[] {
  need(Array.isArray(v) && v.length <= max && v.every((x) => isStr(x, 120)), `${what} isn't a list of record IDs`);
  const ids = v as string[];
  need(ids.every((id) => known.has(id)), `${what} names people who aren't in this deck (made with a different roster?)`);
  return ids.slice();
}

function cleanItems(v: unknown, known: ReadonlySet<string>, what: string): TestItem[] {
  need(Array.isArray(v) && v.length <= 60, `${what} isn't a list of answers`);
  return (v as unknown[]).map((x) => {
    need(isObj(x) && isStr(x.id, 120) && known.has(x.id) && isStr(x.typed, 120) && typeof x.auto === "boolean" && isNum(x.ms, 0, 3_600_000)
      && (x.override === undefined || typeof x.override === "boolean"), `${what} has an answer that doesn't read right`);
    const item: TestItem = { id: x.id as string, typed: x.typed as string, auto: x.auto as boolean, ms: x.ms as number };
    if (x.override !== undefined) item.override = x.override as boolean;
    return item;
  });
}

/** Check a stored or pasted session field by field and rebuild it, so nothing unexpected is kept. */
export function validateSession(raw: unknown, deckId: string, known: ReadonlySet<string>): TestSession {
  need(isObj(raw) && raw.schema === 1, "not a test result from this site");
  need(raw.deckId === deckId, raw.deckId === undefined ? "no deck named" : `it is from another deck (${String(raw.deckId).slice(0, 40)})`);
  need(isStr(raw.id, 64) && /^[A-Za-z0-9-]+$/.test(raw.id), "missing session ID");
  need(isStr(raw.tester, 16) && /^T\d{1,3}$/.test(raw.tester) && isInt(raw.testerNumber, 1, 999), "missing tester code");
  need(isDate(raw.createdAt) && (raw.completedAt === undefined || isDate(raw.completedAt)), "dates don't read right");
  need(raw.device === "touch" || raw.device === "pointer", "device doesn't read right");
  need(Array.isArray(raw.sets) && raw.sets.length === 2, "face sets missing");
  const sets: [string[], string[]] = [cleanIds(raw.sets[0], known, 50, "face set 1"), cleanIds(raw.sets[1], known, 50, "face set 2")];
  need(Array.isArray(raw.rounds) && raw.rounds.length <= 2, "rounds don't read right");
  const rounds = (raw.rounds as unknown[]).map((r, i): RoundResult => {
    const what = `round ${i + 1}`;
    need(isObj(r) && (r.version === "flashcards" || r.version === "drill") && (r.set === 0 || r.set === 1), `${what} doesn't read right`);
    need(isNum(r.studyMs, 0, 3_600_000) && (r.ended === "ready" || r.ended === "time" || r.ended === "learned") && isInt(r.steps, 0, 10000)
      && isInt(r.hits, 0, 10000) && isNum(r.testMs, 0, 3_600_000), `${what} has numbers out of range`);
    need((r.learned === undefined || isInt(r.learned, 0, 100)) && (r.ease === undefined || isInt(r.ease, 1, 5))
      && (r.confidence === undefined || isInt(r.confidence, 1, 5)), `${what} has ratings out of range`);
    const out: RoundResult = { version: r.version as Version, set: r.set as SetIndex, ids: cleanIds(r.ids, known, 50, `${what} faces`), studyMs: r.studyMs as number,
      ended: r.ended as RoundEnd, steps: r.steps as number, hits: r.hits as number, test: cleanItems(r.test, known, `${what} test`), testMs: r.testMs as number };
    if (r.learned !== undefined) out.learned = r.learned as number;
    if (r.ease !== undefined) out.ease = r.ease as number;
    if (r.confidence !== undefined) out.confidence = r.confidence as number;
    return out;
  });
  need(rounds.length < 2 || rounds[0].version !== rounds[1].version, "both rounds use the same version");
  need(raw.preference === undefined || raw.preference === "flashcards" || raw.preference === "drill" || raw.preference === "none", "preference doesn't read right");
  need(raw.note === undefined || isStr(raw.note, 1000), "note too long");
  need(Array.isArray(raw.retests) && raw.retests.length <= 10, "retests don't read right");
  const retests = (raw.retests as unknown[]).map((t, i) => {
    need(isObj(t) && isDate(t.at), `retest ${i + 1} has no date`);
    return { at: t.at as string, items: cleanItems(t.items, known, `retest ${i + 1}`) };
  });
  const s: TestSession = { schema: 1, id: raw.id, deckId, tester: raw.tester, testerNumber: raw.testerNumber, createdAt: raw.createdAt, device: raw.device,
    sets, rounds, knewBefore: cleanIds(raw.knewBefore, known, 100, "“knew before” list"), retests };
  if (raw.completedAt !== undefined) s.completedAt = raw.completedAt as string;
  if (raw.preference !== undefined) s.preference = raw.preference as TestSession["preference"];
  if (raw.note !== undefined) s.note = raw.note as string;
  return s;
}

/** Read one or more pasted results (each starts with the tag line). Bad pieces are reported, good ones kept. */
export function parseSessionsText(text: string, deckId: string, known: ReadonlySet<string>): { sessions: TestSession[]; errors: string[] } {
  const sessions: TestSession[] = [], errors: string[] = [];
  // Anything before the first tag line (a greeting typed in the message) is ignored.
  const parts = text.split(TRANSFER_TAG);
  const pieces = (parts.length > 1 ? parts.slice(1) : parts).map((p) => p.trim()).filter(Boolean);
  if (!pieces.length) return { sessions, errors: ["Nothing to read. Paste the text from “Copy results”."] };
  pieces.forEach((p, i) => {
    const start = p.indexOf("{"), end = p.lastIndexOf("}");
    const label = pieces.length > 1 ? `Result ${i + 1}: ` : "";
    if (start < 0 || end < start) { errors.push(`${label}no result found in the pasted text.`); return; }
    let raw: unknown;
    try { raw = JSON.parse(p.slice(start, end + 1)); } catch { errors.push(`${label}the text is cut off or changed. Copy it again.`); return; }
    try { sessions.push(validateSession(raw, deckId, known)); } catch (e) { errors.push(`${label}${e instanceof Invalid ? e.message : "couldn't be read"}.`); }
  });
  return { sessions, errors };
}

// ---------- Storage (this browser only, one list per deck) ----------

export const testKey = (deckId: string) => `${PREFIX}:abtest:${deckId}`;

export function loadSessions(deckId: string, known: ReadonlySet<string>, s: StorageLike | null = store("local")): TestSession[] {
  const raw = readJson(s, testKey(deckId));
  const list = isObj(raw) && Array.isArray(raw.sessions) ? raw.sessions : [];
  const out: TestSession[] = [];
  for (const item of list) {
    try { out.push(validateSession(item, deckId, known)); } catch { /* skip a damaged or out-of-date entry */ }
  }
  return out;
}

export function saveSessions(deckId: string, sessions: readonly TestSession[], s: StorageLike | null = store("local")): void {
  writeJson(s, testKey(deckId), { sessions, saved: new Date().toISOString() });
}

/** Can this browser keep the results after the tab closes? (Some private windows can't.) */
export function canSave(s: StorageLike | null = store("local")): boolean {
  if (!s) return false;
  try {
    s.setItem(`${PREFIX}:probe`, "1");
    s.removeItem(`${PREFIX}:probe`);
    return true;
  } catch {
    return false;
  }
}

export const upsertSession = (list: readonly TestSession[], s: TestSession): TestSession[] =>
  list.some((x) => x.id === s.id) ? list.map((x) => (x.id === s.id ? s : x)) : [...list, s];

export const nextTesterNumber = (sessions: readonly TestSession[]): number =>
  sessions.reduce((m, s) => Math.max(m, s.testerNumber), 0) + 1;
