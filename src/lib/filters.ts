import type { CardStatus, Person } from "../types";
import { STATE_NAMES, stateName } from "./states";
import { normalizeName } from "./validate";

export type ViewFilter = "all" | "House" | "Senate" | "review";
export interface Filters {
  view: ViewFilter;
  state: string;
  party: string;
  /** House members moving to the Senate are "continuing" members, so they are opt-in. */
  includeSwitch: boolean;
  /** Study only: leave out cards already marked “I know this”. */
  skipKnown: boolean;
  /** Quiz direction: show a face and pick the name (default), or show a name and pick the face. */
  quizDirection: QuizDirection;
}
export type QuizDirection = "face" | "name";
export const NO_FILTERS: Filters = { view: "all", state: "", party: "", includeSwitch: false, skipKnown: false, quizDirection: "face" };

/** The people the deck covers with the current scope choice (before chamber/state/party/review filters). */
export const inScope = (people: readonly Person[], f: Pick<Filters, "includeSwitch">): Person[] =>
  f.includeSwitch ? people.slice() : people.filter((p) => p.entry_status !== "chamber-switch");

export function applyFilters(people: readonly Person[], f: Filters, status: Record<string, CardStatus>): Person[] {
  return inScope(people, f).filter((p) =>
    (f.view === "all" || (f.view === "review" ? status[p.id] === "review" : p.chamber === f.view)) &&
    (!f.state || p.state === f.state) &&
    (!f.party || p.party === f.party));
}

export function filterLabel(f: Filters): string {
  const base = { all: "Everyone", House: "House reps", Senate: "Senators", review: "Review again" }[f.view];
  return [base, f.state ? stateName(f.state) : "", f.party].filter(Boolean).join(" · ");
}

/**
 * What the Study and Quiz buttons act on, in words: "112 House reps", "12 senators", "14 House reps in Texas",
 * "3 Republican senators". Added after a tester asked for a reps-only quiz that already existed but didn't say so.
 */
export function scopeCount(f: Filters, n: number): string {
  const [one, many] = ({ all: ["new member", "new members"], House: ["House rep", "House reps"],
    Senate: ["senator", "senators"], review: ["card to review", "cards to review"] } as const)[f.view];
  return `${n} ${f.party ? `${f.party} ` : ""}${n === 1 ? one : many}${f.state ? ` in ${stateName(f.state)}` : ""}`;
}

/**
 * Look up by name, state or district: "Mendoza", "Texas", "TX", "AZ-6", "Arizona 6", "Arizona's 6th District",
 * "SD at-large", "Texas senate". Seat matches come first (the exact district, then that state's members),
 * then name matches; accents, case and punctuation are ignored.
 */
export function searchPeople(people: readonly Person[], query: string, limit = 20): Person[] {
  const place = parsePlace(query);
  const seatHits = place ? people.filter((p) => p.state === place.state
    && (!place.chamber || p.chamber === place.chamber)
    && (place.district === undefined || (p.chamber === "House" && p.district === place.district))) : [];
  seatHits.sort((a, b) => (a.chamber === b.chamber ? 0 : a.chamber === "Senate" ? -1 : 1) || districtNum(a) - districtNum(b));
  const nameHits = searchByName(people, query, limit).filter((p) => !seatHits.includes(p));
  return [...seatHits, ...nameHits].slice(0, limit);
}
const districtNum = (p: Person) => (typeof p.district === "number" ? p.district : 0);

interface Place { state: string; district?: number | "AL"; chamber?: "House" | "Senate" }

/** Read a state (code or full name) and optional district / chamber from free text; null if there's no state. */
export function parsePlace(query: string): Place | null {
  const text = query.toLowerCase().replace(/['\u2019]s\b/g, "").replace(/([a-z])(\d)/g, "$1 $2").replace(/(\d)([a-z])/g, "$1 $2");
  const words = normalizeName(text).split(" ").filter(Boolean);
  if (!words.length) return null;
  const names = Object.keys(STATE_NAMES).map((code) => ({ code, words: normalizeName(STATE_NAMES[code]).split(" ") }));
  let state = "", used = 0;
  for (const n of names) { // longest full-name match at the start ("west virginia" beats "virginia")
    if (n.words.length > used && n.words.every((w, i) => words[i] === w)) { state = n.code; used = n.words.length; }
  }
  if (!state && words[0].length === 2 && STATE_NAMES[words[0].toUpperCase()]) { state = words[0].toUpperCase(); used = 1; }
  if (!state) return null;
  const rest = words.slice(used).filter((w) => !["district", "congressional", "cd", "the", "of"].includes(w));
  const place: Place = { state };
  for (let i = 0; i < rest.length; i++) {
    const w = rest[i];
    const num = w.match(/^(\d{1,2})(st|nd|rd|th)?$/);
    if (num) { place.district = Number(num[1]); place.chamber = "House"; }
    else if (w === "al" || w === "atlarge" || (w === "at" && rest[i + 1] === "large")) { place.district = "AL"; place.chamber = "House"; if (w === "at") i++; }
    else if (["senate", "senator", "senators", "sen"].includes(w)) place.chamber = "Senate";
    else if (["house", "rep", "reps", "representative", "representatives", "congressman", "congresswoman", "delegate"].includes(w)) place.chamber = "House";
    else if (["st", "nd", "rd", "th"].includes(w)) continue;
    else return null; // other words: not a place query (e.g. a name that starts like a state)
  }
  return place;
}

/** Name search: every word of the query must start a word of the name (accents ignored). */
export function searchByName(people: readonly Person[], query: string, limit = 8): Person[] {
  const q = normalizeName(query).split(" ").filter(Boolean);
  if (!q.length) return [];
  return people
    .filter((p) => {
      const words = normalizeName(p.full_name).split(" ");
      return q.every((t) => words.some((w) => w.startsWith(t)));
    })
    .sort((a, b) => a.full_name.localeCompare(b.full_name))
    .slice(0, limit);
}
