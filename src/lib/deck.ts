import type { DeckKey, LoadedDeck } from "../types";
import { DeckError, validateDeck } from "./validate";

export const DECK_FILES: Record<DeckKey, string> = { real: "data/roster.json", demo: "data/demo-roster.json", fixture: "data/fixture-roster.json" };

/** Fetch a bundled roster file (same origin, no third-party requests) and validate it. */
export async function loadDeck(key: DeckKey): Promise<LoadedDeck> {
  const kind = key === "real" ? "real" : "demo"; // the test fixture is synthetic, so it gets the demo rules
  const file = DECK_FILES[key];
  let res: Response;
  try {
    res = await fetch(`${import.meta.env.BASE_URL}${file}`, { cache: "no-cache" });
  } catch {
    throw new DeckError(`Couldn't reach ${file}. Check your connection and reload.`);
  }
  if (!res.ok) throw new DeckError(`Couldn't load ${file} (HTTP ${res.status}).`);
  let json: unknown;
  try {
    json = await res.json();
  } catch {
    throw new DeckError(`${file} is not valid JSON. Run "npm run validate" to find the problem.`);
  }
  return validateDeck(json, kind);
}

/** Local portrait paths are relative to the site root; https URLs are used as given. */
export const portraitSrc = (url: string) => (/^https:\/\//i.test(url) ? url : `${import.meta.env.BASE_URL}${url}`);
