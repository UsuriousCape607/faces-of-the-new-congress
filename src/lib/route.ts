import type { DeckKey } from "../types";

export type View = "home" | "study" | "quiz" | "drill" | "browse" | "credits" | "test";
export interface Route { deck: DeckKey; view: View }
const VIEWS: View[] = ["study", "quiz", "drill", "browse", "credits", "test"];

/**
 * Plain hash names (they survive being shared as links): "#congress", "#congress-study", "#demo", "#demo-quiz",
 * "#congress-drill", "#congress-test" (the Prototype 3 user test) …
 * Older "#/demo/quiz" links still work. Anything else (e.g. "#about") is the real deck's home.
 */
export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, "").split(/[/-]/).filter(Boolean);
  const deck: DeckKey = parts[0] === "demo" ? "demo" : parts[0] === "fixture" ? "fixture" : "real";
  const v = parts[0] === "demo" || parts[0] === "congress" || parts[0] === "fixture" ? parts[1] : parts[0];
  return { deck, view: VIEWS.includes(v as View) ? (v as View) : "home" };
}

export const toHash = (r: Route) => `#${r.deck === "real" ? "congress" : r.deck}${r.view === "home" ? "" : `-${r.view}`}`;
