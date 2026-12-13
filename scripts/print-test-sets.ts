// Prints the two face sets the Prototype 3 test uses (same for every tester while roster.json is unchanged).
// Usage: npm run test-sets
import { readFileSync } from "node:fs";
import { buildTestSets, planFor, VERSION_LABEL } from "../src/lib/abtest";
import { validateDeck } from "../src/lib/validate";
import { seatShort } from "../src/lib/states";

const deck = validateDeck(JSON.parse(readFileSync("public/data/roster.json", "utf8")), "real");
const byId = new Map(deck.people.map((p) => [p.id, p]));
buildTestSets(deck.people).forEach((set, i) => {
  console.log(`\nSet ${i + 1} (${set.length} faces)`);
  for (const id of set) { const p = byId.get(id)!; console.log(`  ${p.full_name} — ${seatShort(p)} · ${p.party ?? ""}`); }
});
console.log("\nRotation");
for (const n of [1, 2, 3, 4]) console.log(`  T${n}: ${planFor(n).map((r) => `${VERSION_LABEL[r.version]} with set ${r.set + 1}`).join(", then ")}`);
