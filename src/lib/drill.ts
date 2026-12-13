// Drill (Prototype 3, version B): the app runs the practice. Each face is asked as a multiple-choice question first;
// a right pick moves it to "type the name"; typing it right counts it as learned. A miss at either step sends the face
// back to multiple choice and brings it back soon. Pure functions so the order rules can be unit-tested.

import { shuffle } from "./shuffle";

export type DrillStage = "choose" | "type";

export interface DrillState {
  /** Upcoming record IDs; the head is the face being asked now. */
  queue: string[];
  stage: Record<string, DrillStage>;
  /** Learned IDs, in the order they were learned. */
  learned: string[];
  answers: number;
  correct: number;
  /** Misses per ID. */
  misses: Record<string, number>;
}

/** Faces per drill from the home page (a round you can finish on a short ride). */
export const DRILL_ROUND = 10;

/** After a miss the face comes back after this many others (sooner, while the right answer is fresh). */
export const GAP_AFTER_MISS = 2;
/** After a right pick the face comes back after this many others, to be typed from memory. */
export const GAP_AFTER_PICK = 4;

export function newDrill(ids: readonly string[], rng: () => number = Math.random): DrillState {
  return {
    queue: shuffle([...new Set(ids)], rng),
    stage: Object.fromEntries(ids.map((id) => [id, "choose" as DrillStage])),
    learned: [],
    answers: 0,
    correct: 0,
    misses: {},
  };
}

export const drillCurrent = (s: DrillState): string | undefined => s.queue[0];
export const drillDone = (s: DrillState): boolean => s.queue.length === 0;

/** Apply the answer to the current face and return the next state (the input is not changed). */
export function drillAnswer(s: DrillState, correct: boolean): DrillState {
  const [id, ...rest] = s.queue;
  if (!id) return s;
  const next: DrillState = { ...s, answers: s.answers + 1, correct: s.correct + (correct ? 1 : 0), stage: { ...s.stage } };
  if (correct && s.stage[id] === "type") {
    next.queue = rest;
    next.learned = [...s.learned, id];
    return next;
  }
  next.stage[id] = correct ? "type" : "choose";
  if (!correct) next.misses = { ...s.misses, [id]: (s.misses[id] ?? 0) + 1 };
  const queue = rest.slice();
  queue.splice(Math.min(correct ? GAP_AFTER_PICK : GAP_AFTER_MISS, queue.length), 0, id);
  next.queue = queue;
  return next;
}

/** Four names for a multiple-choice question: the answer plus others from the same set, in a random order. */
export function drillChoices(answerId: string, setIds: readonly string[], n = 4, rng: () => number = Math.random): string[] {
  const others = shuffle(setIds.filter((id) => id !== answerId), rng).slice(0, Math.max(0, n - 1));
  return shuffle([answerId, ...others], rng);
}

// ---------- Typed names ----------

const SUFFIXES = new Set(["jr", "sr", "ii", "iii", "iv"]);

/** Lower case, accents and apostrophes/periods dropped, hyphens as spaces, generational suffixes removed. */
export function nameTokens(s: string): string[] {
  const t = s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/['’.]/g, "").replace(/[^a-z]+/g, " ").trim().split(" ").filter(Boolean);
  while (t.length > 1 && SUFFIXES.has(t[t.length - 1])) t.pop();
  return t;
}

export function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

/** Same word, or one letter off for words of five letters or more. */
const close = (typed: string, want: string) => typed === want || (want.length >= 5 && editDistance(typed, want) <= 1);

/**
 * Is a typed answer the right person? The surname is what counts: "Mendoza", "JoAnna Mendoza" and "mendosa" (one
 * letter off) are right; a first name alone is not. Two-word surnames count from either their last word or both words
 * ("Wilpert", "von Wilpert", "vonwilpert"). Accents, case, punctuation and "Jr."/"III" don't matter.
 */
export function checkName(typed: string, fullName: string): boolean {
  const T = nameTokens(typed);
  const N = nameTokens(fullName);
  if (!T.length || !N.length) return false;
  const tLast = T[T.length - 1];
  if (close(tLast, N[N.length - 1])) return true;
  const joined = T.join("");
  if (N.length >= 3) {
    const two = N.slice(-2).join("");
    if (close(joined, two) || close(T.slice(-2).join(""), two)) return true;
  }
  return close(joined, N.join(""));
}

/** The surname key used to keep two similar surnames out of the same test (so a typed surname can't fit two people). */
export const surnameKey = (fullName: string): string => nameTokens(fullName).slice(-1)[0] ?? "";

export const surnamesClash = (a: string, b: string): boolean => {
  const x = surnameKey(a), y = surnameKey(b);
  return x === y || (Math.max(x.length, y.length) >= 5 && editDistance(x, y) <= 1);
};
