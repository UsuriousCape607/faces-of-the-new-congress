import { useRef, useState } from "react";
import type { Person } from "../types";
import { makeItem, type TestItem } from "../lib/abtest";
import { portraitSrc } from "../lib/deck";
import { shuffle } from "../lib/shuffle";
import Portrait from "./Portrait";
import TypedAnswer from "./TypedAnswer";

interface Props {
  ids: string[];
  people: Map<string, Person>;
  title: string;
  onDone: (items: TestItem[], ms: number) => void;
}

/**
 * The measurement, identical for both versions: each face once, in a new random order; type the name. No feedback until
 * the end, so the test doesn't teach. A face whose portrait won't load is skipped and not scored.
 */
export default function RecallTest({ ids, people, title, onDone }: Props) {
  const [order] = useState(() => shuffle(ids.filter((id) => people.has(id))));
  const [i, setI] = useState(0);
  const [missing, setMissing] = useState<number | null>(null);
  const items = useRef<TestItem[]>([]);
  const started = useRef(Date.now());
  const itemStart = useRef(Date.now());
  const n = order.length;
  const person = people.get(order[i]);

  const advance = () => {
    itemStart.current = Date.now();
    if (i + 1 >= n) onDone(items.current.slice(), Date.now() - started.current);
    else {
      setI(i + 1);
      const next = people.get(order[i + 2] ?? "");
      if (next) new Image().src = portraitSrc(next.portrait_url);
    }
  };
  const submit = (typed: string) => {
    if (!person) return;
    items.current.push(makeItem(person.id, typed, person.full_name, Date.now() - itemStart.current));
    advance();
  };

  if (!person) return null;
  return (
    <section className="quiz recall" aria-labelledby="recall-q">
      <div className="view-head">
        <p className="view-title">{title}</p>
        <p className="counter">Face {i + 1} of {n}</p>
      </div>
      <div className="progress" aria-hidden="true"><span style={{ transform: `scaleX(${i / n})` }} /></div>
      <article key={i} className="card q-enter">
        <div className="card-portrait">
          <Portrait key={person.id} url={person.portrait_url} position={person.portrait_position} alt={`Face ${i + 1} of ${n}; name hidden`}
            onUnavailable={() => setMissing(i)} />
        </div>
        <div className="card-answer">
          <h2 id="recall-q" className="prompt-q view-focus" tabIndex={-1}>Who is this?</h2>
          <p className="muted small">No answers are shown until the end.</p>
          {missing === i ? (
            <div className="note">
              <p>This portrait didn’t load, so this face can’t be tested fairly.</p>
              <button className="btn" onClick={advance}>Skip this face (not scored)</button>
            </div>
          ) : (
            <TypedAnswer resetKey={i} submitLabel={i + 1 >= n ? "Finish" : "Next"} onSubmit={submit} />
          )}
        </div>
      </article>
    </section>
  );
}
