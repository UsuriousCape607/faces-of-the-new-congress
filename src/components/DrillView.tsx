import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Person } from "../types";
import { checkName, drillAnswer, drillChoices, drillCurrent, drillDone, nameTokens, newDrill, type DrillStage, type DrillState } from "../lib/drill";
import { haptic } from "../lib/haptic";
import { plural } from "../lib/format";
import { seatLabel } from "../lib/states";
import { portraitSrc } from "../lib/deck";
import { prefersReducedMotion } from "../lib/spring";
import Icon from "./Icon";
import PersonFacts from "./PersonFacts";
import Portrait from "./Portrait";
import TypedAnswer from "./TypedAnswer";

interface Props {
  ids: string[];
  people: Map<string, Person>;
  label: string;
  /** "practice" = from the home page (misses go to Review again, own end screen); "test" = a user-test round. */
  mode: "practice" | "test";
  announce: (msg: string) => void;
  /** After each answer is acknowledged (the parent can keep counts). */
  onAnswered?: (s: DrillState) => void;
  /** Every face learned. */
  onComplete?: (s: DrillState) => void;
  onMiss?: (id: string) => void;
  onSeen?: (id: string) => void;
  onAgain?: () => void;
  onHome?: () => void;
}

interface Pending { id: string; stage: DrillStage; correct: boolean; chosenId?: string; typed?: string }

/** The typed answer ends with the surname spelled exactly (accents and case aside). */
const isExact = (typed: string, fullName: string) => {
  const t = nameTokens(typed).join(" "), last = nameTokens(fullName).slice(-1)[0] ?? "";
  return !!last && (t === last || t.endsWith(` ${last}`));
};

/**
 * Every answer waits for Continue, right or wrong, so there's time to read the card (a tester asked for this: right
 * answers used to move on by themselves after 1.3 seconds). On a phone the feedback and Continue land below the screen,
 * so bring them into view: scroll only as far as needed, never so far that the top of the feedback slides under the
 * sticky header, and not at all when they already fit (laptops). Reduced motion jumps instead of gliding.
 */
function revealFeedback(feedback: HTMLElement | null, button: HTMLElement | null) {
  if (!feedback || !button) return;
  const viewport = window.visualViewport?.height ?? window.innerHeight;
  const header = document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0;
  const need = button.getBoundingClientRect().bottom + 16 - viewport;
  const room = feedback.getBoundingClientRect().top - Math.max(0, header) - 12;
  const by = Math.min(need, room);
  if (by > 1) window.scrollBy({ top: by, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

/**
 * Drill (Prototype 3, version B): the app runs the practice. Pick the name from four; the next time that face comes up,
 * type it. A miss brings the face back soon, as multiple choice again. Done when every face has been picked and then typed right.
 */
export default function DrillView({ ids, people, label, mode, announce, onAnswered, onComplete, onMiss, onSeen, onAgain, onHome }: Props) {
  const [drill, setDrill] = useState<DrillState>(() => newDrill(ids.filter((id) => people.has(id))));
  const [pending, setPending] = useState<Pending | null>(null);
  const [missing, setMissing] = useState<string | null>(null);
  const total = useMemo(() => new Set(ids.filter((id) => people.has(id))).size, [ids, people]);
  const currentId = pending?.id ?? drillCurrent(drill);
  const person = currentId ? people.get(currentId) : undefined;
  const stage: DrillStage = pending?.stage ?? (currentId ? drill.stage[currentId] : "choose");
  const setIds = useMemo(() => Object.keys(drill.stage), [drill.stage]);
  // New choices each time a face is asked (keyed on the answer count), fixed while its feedback is showing.
  const choices = useMemo(() => (currentId ? drillChoices(currentId, setIds) : []), [currentId, drill.answers]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const focusAfter = useRef<"heading" | "next" | null>(null);

  const cont = useCallback(() => {
    if (!pending) return;
    // The next face starts at the top, with its portrait in full view.
    if (window.scrollY > 0) window.scrollTo({ top: 0 });
    const next = drillAnswer(drill, pending.correct);
    setDrill(next);
    setPending(null);
    onAnswered?.(next);
    if (drillDone(next)) {
      announce(`All ${plural(total, "face")} learned.`);
      onComplete?.(next);
      return;
    }
    focusAfter.current = "heading";
    const upcoming = drillCurrent(next)!;
    announce(next.stage[upcoming] === "type" ? "Who is this? Type the name." : "Who is this? Pick the name.");
  }, [pending, drill, onAnswered, onComplete, announce, total]);

  const answer = useCallback((p: Pending) => {
    if (pending || !person) return;
    setPending(p);
    haptic(p.correct);
    onSeen?.(p.id);
    if (!p.correct) onMiss?.(p.id);
    focusAfter.current = "next";
    const facts = `${person.full_name}, ${seatLabel(person)}.`;
    announce(p.correct ? `Correct. ${facts}` : `Not quite. This is ${facts} It comes back in a moment.`);
  }, [pending, person, onSeen, onMiss, announce]);

  const choose = useCallback((id: string) => {
    if (!currentId) return;
    answer({ id: currentId, stage: "choose", correct: id === currentId, chosenId: id });
  }, [currentId, answer]);

  // Keys 1–4 pick a name in step 1.
  useEffect(() => {
    if (pending || stage !== "choose" || !currentId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, select")) return;
      const n = Number(e.key);
      if (Number.isInteger(n) && n >= 1 && n <= choices.length) { e.preventDefault(); choose(choices[n - 1]); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pending, stage, currentId, choices, choose]);

  useEffect(() => {
    if (focusAfter.current === "heading" && stage === "choose") headingRef.current?.focus({ preventScroll: true });
    if (focusAfter.current === "next") {
      nextRef.current?.focus({ preventScroll: true });
      revealFeedback(feedbackRef.current, nextRef.current);
    }
    focusAfter.current = null;
  });

  // Warm the next portrait.
  useEffect(() => {
    const next = drill.queue[1];
    const p = next ? people.get(next) : undefined;
    if (p) new Image().src = portraitSrc(p.portrait_url);
  }, [drill.queue, people]);

  // A face whose portrait won't load can't be asked fairly: take it out of this drill.
  const skipMissing = () => {
    if (!missing) return;
    const next = { ...drill, queue: drill.queue.filter((id) => id !== missing) };
    setDrill(next);
    setPending(null);
    setMissing(null);
    if (drillDone(next)) onComplete?.(next);
  };

  if (!total) {
    return (
      <section className="panel" aria-labelledby="drill-empty">
        <h2 id="drill-empty" className="view-focus" tabIndex={-1}>No faces to drill</h2>
        <p>There are no cards with these filters.</p>
        {onHome && <button className="btn" onClick={onHome}><Icon name="home" /> Back to home</button>}
      </section>
    );
  }

  if (drillDone(drill) && !pending) {
    if (mode === "test") return <p className="panel muted" role="status">All {plural(total, "face")} learned.</p>;
    const firstTry = setIds.filter((id) => !drill.misses[id]).length;
    return (
      <section className="panel end-panel" aria-labelledby="drill-done">
        <p className="eyebrow">Drill · {label}</p>
        <h2 id="drill-done" className="view-focus" tabIndex={-1}>You learned all {plural(total, "face")}</h2>
        <p>{plural(drill.answers, "answer")} · {firstTry} of {total} with no misses{Object.keys(drill.misses).length ? " · the ones you missed are in Review again" : ""}</p>
        <p className="muted small">Getting a face right twice in a row is a start, not proof you'll know them in a hallway. Come back tomorrow and drill them again.</p>
        <div className="actions">
          {onAgain && <button className="btn btn-primary" onClick={onAgain}>Drill the next faces</button>}
          {onHome && <button className="btn btn-quiet" onClick={onHome}><Icon name="home" /> Back to home</button>}
        </div>
      </section>
    );
  }

  if (!person || !currentId) return null;
  const learned = drill.learned.length;
  const typedExact = pending?.typed !== undefined && isExact(pending.typed, person.full_name);

  return (
    <section className="quiz drill" aria-labelledby="drill-q">
      <div className="view-head">
        <p className="view-title">Drill <span className="muted">· {label}</span></p>
        <p className="counter" aria-live="off">Learned {learned} of {total}</p>
      </div>
      <div className="progress" aria-hidden="true"><span style={{ transform: `scaleX(${learned / total})` }} /></div>

      <article key={`${currentId}-${drill.answers}`} className="card q-enter">
        <div className="card-portrait">
          <div className="chip-row">
            <span className={`chip chip-step ${stage === "type" ? "is-type" : ""}`}>{stage === "choose" ? "Step 1 of 2 · pick the name" : "Step 2 of 2 · type the name"}</span>
          </div>
          <Portrait key={`${currentId}-${drill.answers}`} url={person.portrait_url} position={person.portrait_position}
            alt={pending ? `Portrait of ${person.full_name}` : "Portrait; name hidden until you answer"} onUnavailable={() => setMissing(currentId)} />
        </div>

        <div className="card-answer">
          <h2 id="drill-q" className="prompt-q view-focus" ref={headingRef} tabIndex={-1}>Who is this?</h2>

          {missing === currentId && !pending ? (
            <div className="note">
              <p>This portrait didn’t load, so this face can’t be asked fairly.</p>
              <button className="btn" onClick={skipMissing}>Skip this face</button>
            </div>
          ) : stage === "choose" ? (
            <ol className="choices" aria-label="Choose a name">
              {choices.map((id, i) => {
                const p = people.get(id);
                const isAnswer = id === currentId;
                const picked = pending?.chosenId === id;
                const state = !pending ? "" : isAnswer ? "is-correct" : picked ? "is-wrong" : "is-dim";
                return (
                  <li key={id}>
                    <button className={`choice ${state}`} onClick={() => choose(id)} disabled={!!pending}>
                      <span className="choice-num" aria-hidden="true">{i + 1}</span>
                      <span className="choice-name">{p?.full_name ?? "Unknown"}</span>
                      {pending && isAnswer && <span className="choice-tag"><Icon name="check" size={16} /> Correct answer</span>}
                      {pending && picked && !isAnswer && <span className="choice-tag"><Icon name="x" size={16} /> Your answer</span>}
                    </button>
                  </li>
                );
              })}
            </ol>
          ) : !pending ? (
            <TypedAnswer resetKey={`${currentId}-${drill.answers}`} onSubmit={(typed) => answer({ id: currentId, stage: "type", typed, correct: checkName(typed, person.full_name) })} />
          ) : null}

          {pending && (
            <div className={`feedback ${pending.correct ? "ok" : "bad"}`} ref={feedbackRef}>
              <p className="feedback-head"><Icon name={pending.correct ? "check" : "x"} size={20} />{pending.correct ? "Correct" : "Not quite"}</p>
              {pending.typed !== undefined && (
                <p className="small typed-echo">
                  {pending.typed ? <>You typed “{pending.typed}”.</> : "You chose “I don’t know”."}
                  {pending.correct && !typedExact && " Close enough; check the spelling below."}
                </p>
              )}
              <PersonFacts person={person} headingLevel={3} />
              <p className="small">
                {pending.correct ? (pending.stage === "choose" ? "Next time this face comes up, you’ll type the name." : "Learned.") : "This face comes back in a moment."}
              </p>
            </div>
          )}
          {pending && (
            <button className="btn btn-primary btn-wide" ref={nextRef} onClick={cont}>Continue <Icon name="right" /></button>
          )}
          {!pending && stage === "choose" && <p className="kbd-hint">Keys: <kbd>1</kbd>–<kbd>{choices.length}</kbd> choose · <kbd>Enter</kbd> continue</p>}
        </div>
      </article>
      {mode === "practice" && onHome && <p className="quiz-exit"><button className="btn-link" onClick={onHome}>End drill and go home</button></p>}
    </section>
  );
}
