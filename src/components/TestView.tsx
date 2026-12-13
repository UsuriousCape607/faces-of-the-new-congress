import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { LoadedDeck, Person } from "../types";
import {
  buildTestSets, canSave, isComplete, loadSessions, newSession, nextTesterNumber, planFor, saveSessions, STUDY_SECONDS, upsertSession,
  VERSION_HOW, VERSION_LABEL, type RoundEnd, type TestItem, type TestSession, type Version,
} from "../lib/abtest";
import type { DrillState } from "../lib/drill";
import { plural } from "../lib/format";
import { shuffle, studyOrder } from "../lib/shuffle";
import { useMemoryProgress } from "../lib/useProgress";
import DrillView from "./DrillView";
import Icon from "./Icon";
import Portrait from "./Portrait";
import RecallTest from "./RecallTest";
import StudyView, { type StudySession } from "./StudyView";
import { AllResults, SessionResults } from "./TestResults";

type Round = 0 | 1;
type Phase =
  | { at: "setup" }
  | { at: "intro"; round: Round }
  | { at: "study"; round: Round; startedAt: number }
  | { at: "test"; round: Round; studyMs: number; ended: RoundEnd; steps: number; hits: number; learned?: number }
  | { at: "rate"; round: Round }
  | { at: "prefer" }
  | { at: "knew" }
  | { at: "results"; id: string }
  | { at: "retest"; id: string }
  | { at: "all" };

interface Props {
  deck: LoadedDeck;
  people: Map<string, Person>;
  announce: (msg: string) => void;
  onHome: () => void;
}

/**
 * Prototype 3 user test (#congress-test): the same tester learns one set of faces with Flashcards and another with
 * Drill, each followed by the same typed-name test. See docs/testing/P3_AB_TEST_PLAN.md.
 */
export default function TestView({ deck, people, announce, onHome }: Props) {
  const deckId = deck.meta.deck_id;
  const known = useMemo(() => new Set(deck.people.map((p) => p.id)), [deck]);
  const sets = useMemo(() => buildTestSets(deck.people), [deck]);
  const [sessions, setSessions] = useState<TestSession[]>(() => loadSessions(deckId, known));
  const [current, setCurrent] = useState<TestSession | null>(null);
  const [phase, setPhase] = useState<Phase>({ at: "setup" });
  const [saving] = useState(() => canSave());
  const stats = useRef<{ steps: number; hits: number; learned?: number }>({ steps: 0, hits: 0 });

  const commit = useCallback((s: TestSession) => {
    setCurrent(s);
    setSessions((list) => {
      const next = upsertSession(list, s);
      saveSessions(deckId, next);
      return next;
    });
  }, [deckId]);

  const go = useCallback((p: Phase) => {
    setPhase(p);
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() => document.querySelector<HTMLElement>("main .view-focus")?.focus({ preventScroll: true }));
  }, []);

  const start = (testerNumber: number) => {
    const s = newSession(deckId, testerNumber, sets, new Date(), window.matchMedia?.("(pointer: coarse)").matches ? "touch" : "pointer");
    setCurrent(s);
    go({ at: "intro", round: 0 });
  };

  const plan = current ? planFor(current.testerNumber) : null;

  // The timer, the "ready" button and the drill finishing can all end a round; only the first one counts.
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const endStudy = useCallback((ended: RoundEnd) => {
    const p = phaseRef.current;
    if (p.at !== "study") return;
    const next: Phase = { at: "test", round: p.round, studyMs: Math.min(Date.now() - p.startedAt, STUDY_SECONDS * 1000), ended, ...stats.current };
    phaseRef.current = next;
    announce(ended === "time" ? "Time is up. Now the test: type each name." : "Now the test: type each name.");
    go(next);
  }, [announce, go]);

  const finishTest = (items: TestItem[], testMs: number) => {
    if (!current || !plan || phase.at !== "test") return;
    const r = plan[phase.round];
    const rounds = current.rounds.slice(0, phase.round);
    rounds[phase.round] = { version: r.version, set: r.set, ids: current.sets[r.set], studyMs: phase.studyMs, ended: phase.ended, steps: phase.steps,
      hits: phase.hits, ...(phase.learned !== undefined ? { learned: phase.learned } : {}), test: items, testMs };
    commit({ ...current, rounds });
    go({ at: "rate", round: phase.round });
  };

  const view = (() => {
    switch (phase.at) {
      case "setup":
        return <Setup deck={deck} sets={sets} sessions={sessions} saving={saving} onStart={start} onAll={() => go({ at: "all" })} onHome={onHome} />;
      case "intro": {
        if (!current || !plan) return null;
        const r = plan[phase.round];
        return <RoundIntro round={phase.round} tester={current.tester} version={r.version} faces={current.sets[r.set].length}
          onStart={() => { stats.current = { steps: r.version === "flashcards" ? 1 : 0, hits: 0, ...(r.version === "drill" ? { learned: 0 } : {}) }; go({ at: "study", round: phase.round, startedAt: Date.now() }); }} />;
      }
      case "study": {
        if (!current || !plan) return null;
        const r = plan[phase.round];
        const ids = current.sets[r.set];
        const label = `Round ${phase.round + 1} of 2`;
        return (
          <>
            <StudyBar label={`${label} · ${VERSION_LABEL[r.version]}`} startedAt={phase.startedAt} announce={announce} onExpire={() => endStudy("time")} onReady={() => endStudy("ready")} />
            {r.version === "flashcards" ? (
              <FlashRound key={`${current.id}-${phase.round}`} ids={ids} people={people} label={label} announce={announce}
                onStats={(steps, hits) => { stats.current = { steps, hits }; }} onReady={() => endStudy("ready")} />
            ) : (
              <DrillView key={`${current.id}-${phase.round}`} ids={ids} people={people} label={label} mode="test" announce={announce}
                onAnswered={(d: DrillState) => { stats.current = { steps: d.answers, hits: d.correct, learned: d.learned.length }; }}
                onComplete={(d: DrillState) => { stats.current = { steps: d.answers, hits: d.correct, learned: d.learned.length }; endStudy("learned"); }} />
            )}
          </>
        );
      }
      case "test": {
        if (!current || !plan) return null;
        const r = plan[phase.round];
        const why = phase.ended === "time" ? "Time’s up." : phase.ended === "learned" ? `All ${plural(current.sets[r.set].length, "face")} learned.` : "";
        return (
          <>
            <p className="test-note" role="status">{why} Now the test for round {phase.round + 1}: type each name. The last name is enough.</p>
            <RecallTest key={`${current.id}-test-${phase.round}`} ids={current.sets[r.set]} people={people} title={`Test · round ${phase.round + 1} of 2`} onDone={finishTest} />
          </>
        );
      }
      case "rate": {
        if (!current || !plan) return null;
        const round = phase.round;
        return <RateRound round={round} version={plan[round].version} faces={current.sets[plan[round].set].length}
          onDone={(ease, confidence) => {
            const rounds = current.rounds.slice();
            rounds[round] = { ...rounds[round], ease, confidence };
            commit({ ...current, rounds });
            go(round === 0 ? { at: "intro", round: 1 } : { at: "prefer" });
          }} />;
      }
      case "prefer":
        if (!current) return null;
        return <Prefer onDone={(preference, note) => { commit({ ...current, preference, ...(note ? { note } : {}) }); go({ at: "knew" }); }} />;
      case "knew":
        if (!current) return null;
        return <KnewBefore ids={[...current.sets[0], ...current.sets[1]]} people={people}
          onDone={(knewBefore) => { const s = { ...current, knewBefore, completedAt: new Date().toISOString() }; commit(s); go({ at: "results", id: s.id }); }} />;
      case "results": {
        const s = sessions.find((x) => x.id === phase.id) ?? current;
        if (!s) return null;
        return <SessionResults session={s} people={people} onChange={commit} onRetest={() => go({ at: "retest", id: s.id })}
          onNew={() => { setCurrent(null); go({ at: "setup" }); }} onAll={() => go({ at: "all" })} />;
      }
      case "retest": {
        const s = sessions.find((x) => x.id === phase.id);
        if (!s) return null;
        return <RecallTest key={`retest-${s.id}-${s.retests.length}`} ids={[...s.sets[0], ...s.sets[1]]} people={people} title={`Retest · ${s.tester} · both sets`}
          onDone={(items) => { commit({ ...s, retests: [...s.retests, { at: new Date().toISOString(), items }] }); go({ at: "results", id: s.id }); }} />;
      }
      case "all":
        return <AllResults deck={deck} sessions={sessions} people={people} saving={saving}
          onOpen={(id) => go({ at: "results", id })}
          onImport={(added) => setSessions((list) => { const next = added.reduce(upsertSession, list); saveSessions(deckId, next); return next; })}
          onClear={() => { setSessions([]); saveSessions(deckId, []); }}
          onSetup={() => go({ at: "setup" })} />;
    }
  })();

  return <div className="test-view">{view}</div>;
}

// ---------- Setup ----------

function Setup({ deck, sets, sessions, saving, onStart, onAll, onHome }: {
  deck: LoadedDeck; sets: [string[], string[]]; sessions: TestSession[]; saving: boolean;
  onStart: (n: number) => void; onAll: () => void; onHome: () => void;
}) {
  const [num, setNum] = useState(() => nextTesterNumber(sessions));
  const inputId = useId();
  const valid = Number.isInteger(num) && num >= 1 && num <= 999;
  const plan = planFor(valid ? num : 1);
  const used = sessions.some((s) => s.testerNumber === num);
  const complete = sessions.filter(isComplete).length;
  const demo = deck.meta.kind === "demo";
  const faces = sets[0].length;
  if (faces < 2) {
    return (
      <section className="panel" aria-labelledby="test-none">
        <h2 id="test-none" className="view-focus" tabIndex={-1}>Not enough people for a test</h2>
        <p>This deck needs at least four people with portraits to make two sets.</p>
        <button className="btn" onClick={onHome}><Icon name="home" /> Back to home</button>
      </section>
    );
  }
  return (
    <section className="panel test-setup" aria-labelledby="test-title">
      <p className="eyebrow">User test · two ways to learn faces{demo ? " · practice run with invented people" : ""}</p>
      <h2 id="test-title" className="view-focus" tabIndex={-1}>Flashcards or Drill: which helps new faces stick?</h2>
      <p>
        You’ll learn two small sets of {faces} {demo ? "invented people" : "new House members"}: one set with <strong>Flashcards</strong>, the
        other with <strong>Drill</strong>. Each round lasts up to {STUDY_SECONDS / 60} minutes, then you type the names you remember.
        Then a few quick questions. About 20 minutes in all.
      </p>
      <div className="note small">
        <strong>Moderator:</strong> read the consent line first (docs/testing/P3_AB_TEST_PLAN.md). Testers get a number, never a
        name. Hand over the phone and stay quiet; give one hint only after 60 seconds stuck, and write it down.
      </div>
      {!saving && <p className="note small" role="status">This browser isn’t keeping data (a private window?). Results will show at the end; copy them before you close the tab.</p>}

      <div className="tester-row">
        <label htmlFor={inputId} className="field-label">Tester number</label>
        <div className="tester-input">
          <span aria-hidden="true">T</span>
          <input id={inputId} type="number" inputMode="numeric" min={1} max={999} value={Number.isNaN(num) ? "" : num}
            onChange={(e) => setNum(e.target.value === "" ? NaN : Number(e.target.value))} aria-describedby={`${inputId}-plan`} />
        </div>
        <p id={`${inputId}-plan`} className="small plan-line">
          {valid ? <>Round 1: <strong>{VERSION_LABEL[plan[0].version]}</strong> with face set {plan[0].set + 1} · Round 2: <strong>{VERSION_LABEL[plan[1].version]}</strong> with face set {plan[1].set + 1}</>
            : "Enter a number from 1 to 999."}
        </p>
        <p className="tiny">Numbers rotate which way goes first and which set each way gets, so use 1, 2, 3, 4… in order. Testing on your own phone? Use the number the moderator gave you.</p>
        {valid && used && <p className="note small">T{num} already has a session on this device. Starting again adds another one.</p>}
      </div>

      <div className="actions">
        <button className="btn btn-primary btn-big" disabled={!valid} onClick={() => onStart(num)}>
          <span>Start the test{valid ? ` for T${num}` : ""}</span><span className="btn-sub">2 rounds · up to {STUDY_SECONDS / 60} minutes each</span>
        </button>
      </div>
      <div className="actions">
        <button className="btn" onClick={onAll}>Results on this device{sessions.length ? ` (${complete} complete${sessions.length > complete ? `, ${sessions.length - complete} unfinished` : ""})` : ""}</button>
        <button className="btn btn-quiet" onClick={onHome}><Icon name="home" /> Back to home</button>
      </div>
      <p className="tiny">Results stay in this browser until you copy or download them. Nothing is sent anywhere.</p>
    </section>
  );
}

function RoundIntro({ round, tester, version, faces, onStart }: { round: Round; tester: string; version: Version; faces: number; onStart: () => void }) {
  return (
    <section className="panel round-intro" aria-labelledby="intro-title">
      <p className="eyebrow">Round {round + 1} of 2 · {tester}</p>
      <h2 id="intro-title" className="view-focus" tabIndex={-1}>{VERSION_LABEL[version]}</h2>
      <p>{VERSION_HOW[version]}</p>
      <ul className="intro-list">
        <li>{plural(faces, "face")}{round === 1 ? ", all different from round 1" : ""}.</li>
        <li>Up to {STUDY_SECONDS / 60} minutes. If you feel ready sooner, tap “I’m ready for the test”.</li>
        <li>Then a short test: see each face and type the name. The last name is enough.</li>
      </ul>
      <button className="btn btn-primary btn-big" onClick={onStart}><span>Start round {round + 1}</span><span className="btn-sub">{VERSION_LABEL[version]} · the timer starts now</span></button>
    </section>
  );
}

// ---------- Study round ----------

function StudyBar({ label, startedAt, announce, onExpire, onReady }: { label: string; startedAt: number; announce: (m: string) => void; onExpire: () => void; onReady: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  const left = Math.max(0, STUDY_SECONDS * 1000 - (now - startedAt));
  const expired = left <= 0;
  const warned = useRef(false);
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(t);
  }, []);
  useEffect(() => {
    if (!warned.current && left <= 60_000 && STUDY_SECONDS > 60) { warned.current = true; announce("One minute left."); }
  }, [left, announce]);
  useEffect(() => { if (expired) onExpire(); }, [expired, onExpire]);
  const secs = Math.ceil(left / 1000);
  return (
    <div className="test-bar" role="group" aria-label="Round timer">
      <span className="test-bar-label">{label}</span>
      <span className={`timer ${secs <= 60 ? "is-low" : ""}`} aria-hidden="true">{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")} left</span>
      <button className="btn btn-small" onClick={onReady}>I’m ready for the test</button>
    </div>
  );
}

/** Version A: the existing study cards, unchanged, with marks kept in memory only. */
function FlashRound({ ids, people, label, announce, onStats, onReady }: {
  ids: string[]; people: Map<string, Person>; label: string; announce: (m: string) => void;
  onStats: (steps: number, hits: number) => void; onReady: () => void;
}) {
  const progress = useMemoryProgress();
  const [session, setSession] = useState<StudySession>(() => ({ ids: shuffle(ids), index: 0, revealed: false, finished: false, label }));
  const counts = useRef({ steps: 1, hits: 0 });
  const [laps, setLaps] = useState(1);
  const onChange = (s: StudySession) => {
    if (!s.finished && s.index !== session.index) counts.current.steps++;
    if (s.revealed && !session.revealed && s.index === session.index) counts.current.hits++;
    onStats(counts.current.steps, counts.current.hits);
    setSession(s);
  };
  const again = () => {
    counts.current.steps++;
    onStats(counts.current.steps, counts.current.hits);
    setLaps(laps + 1);
    setSession({ ids: studyOrder(ids, progress.status), index: 0, revealed: false, finished: false, label });
    announce("Going through again, cards marked Review again first.");
  };
  if (session.finished) {
    const review = ids.filter((id) => progress.status[id] === "review").length;
    return (
      <section className="panel end-panel" aria-labelledby="lap-done">
        <h2 id="lap-done" className="view-focus" tabIndex={-1}>You’ve been through all {plural(ids.length, "face")}{laps > 1 ? ` (${laps} times)` : ""}</h2>
        <p>{review ? `${plural(review, "card")} marked Review again. ` : ""}Go through again while there’s time, or take the test now.</p>
        <div className="actions">
          <button className="btn btn-primary" onClick={again}><Icon name="review" /> Go through again</button>
          <button className="btn" onClick={onReady}>I’m ready for the test</button>
        </div>
      </section>
    );
  }
  return <StudyView session={session} people={people} progress={progress} announce={announce} onChange={onChange}
    onRestart={again} onQuiz={onReady} onHome={onReady} />;
}

// ---------- Questions ----------

function Scale({ legend, low, high, value, onChange }: { legend: string; low: string; high: string; value: number | null; onChange: (n: number) => void }) {
  const name = useId();
  return (
    <fieldset className="scale">
      <legend>{legend}</legend>
      <div className="scale-row">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={value === n ? "is-on" : ""}>
            <input type="radio" name={name} value={n} checked={value === n} onChange={() => onChange(n)} />
            <span>{n}</span>
          </label>
        ))}
      </div>
      <div className="scale-ends" aria-hidden="true"><span>1 = {low}</span><span>5 = {high}</span></div>
      <span className="sr-only">1 means {low}, 5 means {high}.</span>
    </fieldset>
  );
}

function RateRound({ round, version, faces, onDone }: { round: Round; version: Version; faces: number; onDone: (ease: number, confidence: number) => void }) {
  const [ease, setEase] = useState<number | null>(null);
  const [conf, setConf] = useState<number | null>(null);
  return (
    <section className="panel" aria-labelledby="rate-title">
      <p className="eyebrow">Round {round + 1} of 2 · {VERSION_LABEL[version]} · done</p>
      <h2 id="rate-title" className="view-focus" tabIndex={-1}>Two quick questions</h2>
      <Scale legend={`How easy was ${VERSION_LABEL[version]} to use?`} low="very hard" high="very easy" value={ease} onChange={setEase} />
      <Scale legend={`How sure are you that you’d recognize these ${faces} people next week?`} low="not at all sure" high="very sure" value={conf} onChange={setConf} />
      <div className="actions">
        <button className="btn btn-primary" disabled={!ease || !conf} onClick={() => ease && conf && onDone(ease, conf)}>
          {round === 0 ? "On to round 2" : "Continue"} <Icon name="right" />
        </button>
      </div>
      <p className="tiny">Scores are shown at the end, after both rounds.</p>
    </section>
  );
}

function Prefer({ onDone }: { onDone: (p: Version | "none", note: string) => void }) {
  const [pref, setPref] = useState<Version | "none" | null>(null);
  const [note, setNote] = useState("");
  const name = useId();
  const noteId = useId();
  return (
    <section className="panel" aria-labelledby="prefer-title">
      <p className="eyebrow">Last questions</p>
      <h2 id="prefer-title" className="view-focus" tabIndex={-1}>Which would you use?</h2>
      <fieldset className="pick">
        <legend>If you had five minutes on the Metro to learn new faces, which would you open?</legend>
        {([["flashcards", "Flashcards"], ["drill", "Drill"], ["none", "No preference"]] as const).map(([v, label]) => (
          <label key={v} className={`check pick-option ${pref === v ? "is-on" : ""}`}>
            <input type="radio" name={name} value={v} checked={pref === v} onChange={() => setPref(v)} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <label htmlFor={noteId} className="field-label">Why? Anything else?</label>
      <p className="tiny note-help">Moderator: write what they say, in their words. No names or employers.</p>
      <textarea id={noteId} className="note-box" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="actions">
        <button className="btn btn-primary" disabled={!pref} onClick={() => pref && onDone(pref, note.trim())}>Continue <Icon name="right" /></button>
      </div>
    </section>
  );
}

function KnewBefore({ ids, people, onDone }: { ids: string[]; people: Map<string, Person>; onDone: (knew: string[]) => void }) {
  const [knew, setKnew] = useState<string[]>([]);
  const toggle = (id: string) => setKnew((k) => (k.includes(id) ? k.filter((x) => x !== id) : [...k, id]));
  const list = ids.map((id) => people.get(id)).filter((p): p is Person => !!p).sort((a, b) => a.full_name.localeCompare(b.full_name));
  return (
    <section className="panel" aria-labelledby="knew-title">
      <p className="eyebrow">One more</p>
      <h2 id="knew-title" className="view-focus" tabIndex={-1}>Did you know any of these people before today?</h2>
      <p className="small">Tap anyone you already knew by face or name. They’re still scored, and also left out of the “new faces only” score.</p>
      <ul className="face-grid knew-grid">
        {list.map((p) => {
          const on = knew.includes(p.id);
          return (
            <li key={p.id}>
              <button className={`face-tile ${on ? "is-on" : ""}`} aria-pressed={on} onClick={() => toggle(p.id)}>
                <Portrait url={p.portrait_url} position={p.portrait_position} alt="" size="tile" />
                <span className="tile-name">{p.full_name}</span>
                <span className="tile-seat">{on ? "Knew before" : " "}</span>
                {on && <span className="tile-flag"><Icon name="check" size={12} /> Knew</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="actions">
        <button className="btn btn-primary" onClick={() => onDone(knew)}>{knew.length ? `See results (${plural(knew.length, "person", "people")} known before)` : "None of them. See results"} <Icon name="right" /></button>
      </div>
    </section>
  );
}
