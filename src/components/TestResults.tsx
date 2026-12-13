import { useId, useRef, useState } from "react";
import type { LoadedDeck, Person } from "../types";
import {
  answersCsv, isComplete, itemRight, parseSessionsText, planFor, retestByVersion, roundFor, roundsCsv, scoreItems, sessionToText, summarize,
  VERSION_LABEL, VERSIONS, type RoundEnd, type TestItem, type TestSession, type Version,
} from "../lib/abtest";
import { plural } from "../lib/format";
import Icon from "./Icon";
import Portrait from "./Portrait";

const ENDED: Record<RoundEnd, string> = { ready: "tester was ready", time: "time ran out", learned: "learned every face" };
const mmss = (ms: number) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const when = (iso: string) => new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const one = (x: number | null) => (x === null ? "—" : x.toFixed(1));
const whole = (x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(1));
const pct = (r: number, t: number) => (t ? `${Math.round((100 * r) / t)}%` : "—");

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Copy, with a visible text box to select by hand when the clipboard isn't available. */
function CopyBox({ text, label, help }: { text: string; label: string; help: string }) {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const boxId = useId();
  return (
    <div className="copy-box">
      <button className="btn btn-primary" onClick={async () => {
        const ok = await copyText(text);
        setState(ok ? "copied" : "manual");
        if (!ok) requestAnimationFrame(() => boxRef.current?.select());
      }}>{label}</button>
      {state === "copied" && <p className="small" role="status"><Icon name="check" size={16} /> Copied. {help}</p>}
      {state === "manual" && (
        <>
          <label htmlFor={boxId} className="small">Copying didn’t work here. Select this text and copy it:</label>
          <textarea id={boxId} ref={boxRef} className="note-box" rows={4} readOnly value={text} />
        </>
      )}
    </div>
  );
}

// ---------- One tester ----------

export function SessionResults({ session, people, onChange, onRetest, onNew, onAll }: {
  session: TestSession; people: Map<string, Person>; onChange: (s: TestSession) => void;
  onRetest: () => void; onNew: () => void; onAll: () => void;
}) {
  const s = session;
  const rounds = s.rounds;
  const byV = (v: Version) => roundFor(s, v);
  const score = (v: Version) => { const r = byV(v); return r ? scoreItems(r.test, s.knewBefore) : null; };
  const retest = retestByVersion(s);
  const lastRetest = s.retests[s.retests.length - 1];
  const complete = isComplete(s);
  const plan = planFor(s.testerNumber);

  const toggle = (where: "round" | "retest", k: number, idx: number) => {
    const flip = (item: TestItem): TestItem => {
      const right = !itemRight(item);
      const { override: _drop, ...rest } = item;
      return right === item.auto ? rest : { ...rest, override: right };
    };
    if (where === "round") onChange({ ...s, rounds: s.rounds.map((r, i) => (i === k ? { ...r, test: r.test.map((it, j) => (j === idx ? flip(it) : it)) } : r)) });
    else onChange({ ...s, retests: s.retests.map((r, i) => (i === k ? { ...r, items: r.items.map((it, j) => (j === idx ? flip(it) : it)) } : r)) });
  };

  const f = score("flashcards"), d = score("drill");
  return (
    <section className="panel results test-results" aria-labelledby="session-title">
      <p className="eyebrow">Results · {s.tester} · {when(s.createdAt)}</p>
      <h2 id="session-title" className="view-focus" tabIndex={-1}>
        {f && d ? <>Flashcards {f.right} of {f.total} · Drill {d.right} of {d.total}</> : "Unfinished session"}
      </h2>
      <p className="muted small">Names typed right in the test after each round. A few minutes of practice is a usability signal, not proof that someone will recognize these people in person.</p>
      {!complete && <p className="note small">This session stopped before the end, so it isn’t counted in the comparison.</p>}

      {rounds.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th scope="col"><span className="sr-only">Measure</span></th>{rounds.map((_, i) => <th key={i} scope="col">Round {i + 1}</th>)}</tr></thead>
            <tbody>
              <tr><th scope="row">Way to learn</th>{rounds.map((r, i) => <td key={i}><strong>{VERSION_LABEL[r.version]}</strong></td>)}</tr>
              <tr><th scope="row">Faces</th>{rounds.map((r, i) => <td key={i}>Set {r.set + 1} ({r.ids.length})</td>)}</tr>
              <tr><th scope="row">Study time</th>{rounds.map((r, i) => <td key={i}>{mmss(r.studyMs)} <span className="muted">({ENDED[r.ended]})</span></td>)}</tr>
              <tr><th scope="row">Practice</th>{rounds.map((r, i) => <td key={i}>{r.version === "flashcards" ? `${plural(r.steps, "card")} shown, ${plural(r.hits, "answer")} revealed` : `${plural(r.steps, "question")}, ${r.hits} right, ${r.learned ?? 0} learned`}</td>)}</tr>
              <tr><th scope="row">Test: names right</th>{rounds.map((r, i) => { const sc = scoreItems(r.test, s.knewBefore); return <td key={i}><strong>{sc.right} of {sc.total}</strong></td>; })}</tr>
              {s.knewBefore.length > 0 && <tr><th scope="row">New faces only</th>{rounds.map((r, i) => { const sc = scoreItems(r.test, s.knewBefore); return <td key={i}>{sc.rightNew} of {sc.totalNew}</td>; })}</tr>}
              <tr><th scope="row">Test time</th>{rounds.map((r, i) => <td key={i}>{mmss(r.testMs)}</td>)}</tr>
              <tr><th scope="row">Ease (1–5)</th>{rounds.map((r, i) => <td key={i}>{r.ease ?? "—"}</td>)}</tr>
              <tr><th scope="row">Sure they’d recognize them (1–5)</th>{rounds.map((r, i) => <td key={i}>{r.confidence ?? "—"}</td>)}</tr>
              {lastRetest && <tr><th scope="row">Retest {when(lastRetest.at)}</th>{rounds.map((r, i) => { const sc = retest[r.version]; return <td key={i}>{sc ? `${sc.rightNew} of ${sc.totalNew}` : "—"}</td>; })}</tr>}
            </tbody>
          </table>
        </div>
      )}
      {rounds.length < 2 && <p className="small muted">Planned: {plan.map((p) => `${VERSION_LABEL[p.version]} with set ${p.set + 1}`).join(", then ")}.</p>}
      {s.preference && <p><strong>Would open on the Metro:</strong> {s.preference === "none" ? "no preference" : VERSION_LABEL[s.preference]}</p>}
      {s.note && <blockquote className="tester-note">“{s.note}”</blockquote>}
      {s.knewBefore.length > 0 && <p className="small">Knew before today: {s.knewBefore.map((id) => people.get(id)?.full_name ?? id).join(", ")}.</p>}

      {(rounds.length > 0 || s.retests.length > 0) && (
        <details className="scoring">
          <summary>Check the scoring</summary>
          <p className="small muted">The site counts an answer right when the last name matches (one wrong letter is allowed in names of five letters or more). If it got one wrong, for example a nickname or a two-part surname, change it here; the change is marked.</p>
          {rounds.map((r, k) => <ItemList key={`r${k}`} title={`Round ${k + 1} · ${VERSION_LABEL[r.version]}`} items={r.test} people={people} onToggle={(idx) => toggle("round", k, idx)} />)}
          {s.retests.map((r, k) => <ItemList key={`t${k}`} title={`Retest ${when(r.at)}`} items={r.items} people={people} onToggle={(idx) => toggle("retest", k, idx)} />)}
        </details>
      )}

      <div className="actions">
        <CopyBox text={sessionToText(s)} label="Copy results" help="Paste it into a message to the moderator, or into “Add results someone sent you”." />
        <button className="btn" onClick={() => download(`faces-test-${s.tester}-rounds.csv`, roundsCsv([s]))}>Download CSV</button>
      </div>
      <div className="actions">
        {complete && <button className="btn" onClick={onRetest}>Retest now: both sets, no study</button>}
        <button className="btn" onClick={onNew}>Next tester</button>
        <button className="btn btn-quiet" onClick={onAll}>All results</button>
      </div>
      {complete && <p className="tiny">A retest is best a day or more later, on the same device. It checks what stuck from each way of learning.</p>}
    </section>
  );
}

function ItemList({ title, items, people, onToggle }: { title: string; items: TestItem[]; people: Map<string, Person>; onToggle: (idx: number) => void }) {
  const right = items.filter(itemRight).length;
  return (
    <>
      <h3>{title} · {right} of {items.length}</h3>
      <ul className="person-list scoring-list">
        {items.map((it, i) => {
          const p = people.get(it.id);
          const ok = itemRight(it);
          return (
            <li key={`${it.id}-${i}`}>
              {p && <Portrait url={p.portrait_url} position={p.portrait_position} alt="" size="thumb" />}
              <div className="pl-text">
                <strong>{p?.full_name ?? it.id}</strong><br />
                <span className="small">{it.typed ? <>Typed “{it.typed}”</> : <span className="muted">“I don’t know”</span>}</span>{" "}
                <span className={`chip ${ok ? "chip-known" : "chip-review"}`}><Icon name={ok ? "check" : "x"} size={12} /> {ok ? "Right" : "Wrong"}</span>
                {it.override !== undefined && <span className="small muted"> · changed by moderator</span>}
              </div>
              <button className="btn btn-small" onClick={() => onToggle(i)} aria-label={`Count ${p?.full_name ?? "this answer"} as ${ok ? "wrong" : "right"}`}>{ok ? "Count as wrong" : "Count as right"}</button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

// ---------- Everyone ----------

export function AllResults({ deck, sessions, people, saving, onOpen, onImport, onClear, onSetup }: {
  deck: LoadedDeck; sessions: TestSession[]; people: Map<string, Person>; saving: boolean;
  onOpen: (id: string) => void; onImport: (s: TestSession[]) => void; onClear: () => void; onSetup: () => void;
}) {
  const sum = summarize(sessions);
  const [paste, setPaste] = useState("");
  const [msg, setMsg] = useState<{ ok: string[]; errors: string[] } | null>(null);
  const [confirming, setConfirming] = useState(false);
  const pasteId = useId();
  const known = new Set(deck.people.map((p) => p.id));
  const nameOf = (id: string) => people.get(id)?.full_name ?? id;
  const v = sum.byVersion;
  const demo = deck.meta.kind === "demo";

  const add = () => {
    const { sessions: got, errors } = parseSessionsText(paste, deck.meta.deck_id, known);
    if (got.length) onImport(got);
    setMsg({ ok: got.map((s) => `${s.tester} (${when(s.createdAt)})${sessions.some((x) => x.id === s.id) ? ", updated" : ""}`), errors });
    if (got.length && !errors.length) setPaste("");
  };

  return (
    <section className="panel results test-results" aria-labelledby="all-title">
      <p className="eyebrow">User test · all results on this device{demo ? " · synthetic demo" : ""}</p>
      <h2 id="all-title" className="view-focus" tabIndex={-1}>{plural(sum.complete, "complete session")}{sessions.length > sum.complete ? `, ${sessions.length - sum.complete} unfinished` : ""}</h2>
      {!saving && <p className="note small">This browser isn’t keeping data. Download or copy before closing the tab.</p>}

      {sum.complete > 0 ? (
        <>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th scope="col"><span className="sr-only">Measure</span></th>{VERSIONS.map((x) => <th key={x} scope="col">{VERSION_LABEL[x]}</th>)}</tr></thead>
              <tbody>
                <tr><th scope="row">Names right, each tester</th>{VERSIONS.map((x) => <td key={x}>{v[x].right.map((r, i) => `${r}/${v[x].total[i]}`).join(", ")}</td>)}</tr>
                <tr><th scope="row">Average names right</th>{VERSIONS.map((x) => <td key={x}><strong>{one(v[x].right.reduce((a, b) => a + b, 0) / v[x].testers)}</strong> of {whole(v[x].total.reduce((a, b) => a + b, 0) / v[x].testers)}</td>)}</tr>
                <tr><th scope="row">New faces only</th>{VERSIONS.map((x) => <td key={x}>{v[x].shareNew === null ? "—" : `${Math.round(v[x].shareNew * 100)}% right`}</td>)}</tr>
                <tr><th scope="row">Median study time</th>{VERSIONS.map((x) => <td key={x}>{v[x].medianStudySec === null ? "—" : mmss(v[x].medianStudySec * 1000)}</td>)}</tr>
                <tr><th scope="row">Average ease (1–5)</th>{VERSIONS.map((x) => <td key={x}>{one(v[x].meanEase)}</td>)}</tr>
                <tr><th scope="row">Average “sure I’d recognize them” (1–5)</th>{VERSIONS.map((x) => <td key={x}>{one(v[x].meanConfidence)}</td>)}</tr>
                <tr><th scope="row">Latest retest, new faces only</th>{VERSIONS.map((x) => <td key={x}>{v[x].retest.testers ? `${pct(v[x].retest.right, v[x].retest.total)} (${plural(v[x].retest.testers, "tester")})` : "none yet"}</td>)}</tr>
              </tbody>
            </table>
          </div>
          <ul className="summary-lines">
            <li><strong>Did better with (share of new faces right):</strong> Drill {sum.better.drill} · Flashcards {sum.better.flashcards} · same {sum.better.same}</li>
            <li><strong>Would open on the Metro:</strong> Drill {sum.preference.drill} · Flashcards {sum.preference.flashcards} · no preference {sum.preference.none}{sum.preference.unanswered ? ` · not asked ${sum.preference.unanswered}` : ""}</li>
            <li><strong>Went first:</strong> Flashcards {sum.firstVersion.flashcards} · Drill {sum.firstVersion.drill}</li>
          </ul>
          <p className="muted small">With a handful of testers, read this as a direction, not proof. Report the raw counts. “New faces only” leaves out people a tester knew before.</p>
        </>
      ) : <p>No complete sessions yet.</p>}

      {sessions.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th scope="col">Tester</th><th scope="col">Started</th><th scope="col">Order</th><th scope="col">Flashcards</th><th scope="col">Drill</th><th scope="col">Prefers</th><th scope="col"><span className="sr-only">Open</span></th></tr></thead>
            <tbody>
              {sessions.map((s) => {
                const sc = (x: Version) => { const r = roundFor(s, x); if (!r) return "—"; const k = scoreItems(r.test); return `${k.right}/${k.total}`; };
                return (
                  <tr key={s.id}>
                    <th scope="row">{s.tester}</th>
                    <td>{when(s.createdAt)}</td>
                    <td>{planFor(s.testerNumber).map((p) => VERSION_LABEL[p.version]).join(" → ")}</td>
                    <td>{sc("flashcards")}</td>
                    <td>{sc("drill")}</td>
                    <td>{s.preference ? (s.preference === "none" ? "none" : VERSION_LABEL[s.preference]) : isComplete(s) ? "—" : "unfinished"}</td>
                    <td><button className="btn btn-small" onClick={() => onOpen(s.id)}>Open</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {sessions.length > 0 && (
        <div className="actions">
          <button className="btn" onClick={() => download("faces-test-rounds.csv", roundsCsv(sessions))}>Download rounds (CSV)</button>
          <button className="btn" onClick={() => download("faces-test-answers.csv", answersCsv(sessions, nameOf))}>Download every answer (CSV)</button>
        </div>
      )}

      <details className="import">
        <summary>Add results someone sent you</summary>
        <label htmlFor={pasteId} className="small">Paste the text from their “Copy results” (several at once is fine):</label>
        <textarea id={pasteId} className="note-box" rows={4} value={paste} onChange={(e) => setPaste(e.target.value)} spellCheck={false} />
        <div className="actions"><button className="btn" disabled={!paste.trim()} onClick={add}>Add results</button></div>
        {msg && (
          <div role="status">
            {msg.ok.length > 0 && <p className="small"><Icon name="check" size={16} /> Added {msg.ok.join("; ")}.</p>}
            {msg.errors.map((e, i) => <p key={i} className="small error-text">Not added: {e}</p>)}
          </div>
        )}
      </details>

      <div className="actions">
        <button className="btn btn-primary" onClick={onSetup}>Back to test setup</button>
        {sessions.length > 0 && !confirming && <button className="btn btn-quiet" onClick={() => setConfirming(true)}>Delete all test results…</button>}
      </div>
      {confirming && (
        <div className="confirm" role="group" aria-labelledby="clear-q">
          <p id="clear-q">Delete all {plural(sessions.length, "session")} on this device? Download them first if you need them. This can’t be undone.</p>
          <div className="actions">
            <button className="btn btn-danger" onClick={() => { onClear(); setConfirming(false); }}>Delete results</button>
            <button className="btn" onClick={() => setConfirming(false)}>Keep them</button>
          </div>
        </div>
      )}
    </section>
  );
}
