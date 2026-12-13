import { useEffect, useId, useRef, useState } from "react";

interface Props {
  /** Called with the trimmed text; "" means “I don't know”. */
  onSubmit: (typed: string) => void;
  submitLabel?: string;
  /** Change it to clear the box and focus it again (a new face). */
  resetKey: string | number;
  hint?: string;
}

/** Type-the-name box: a visible label, no autocorrect, Enter submits, and an explicit “I don't know”. */
export default function TypedAnswer({ onSubmit, submitLabel = "Check", resetKey, hint = "The last name is enough." }: Props) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();
  useEffect(() => {
    setValue("");
    inputRef.current?.focus({ preventScroll: true });
  }, [resetKey]);
  return (
    <form className="typed" onSubmit={(e) => { e.preventDefault(); onSubmit(value.trim()); }}>
      <label htmlFor={id} className="typed-label">Type the name</label>
      <input id={id} ref={inputRef} className="typed-input" value={value} onChange={(e) => setValue(e.target.value)} maxLength={80}
        autoComplete="off" autoCorrect="off" autoCapitalize="words" spellCheck={false} enterKeyHint="go" aria-describedby={`${id}-hint`} />
      <p id={`${id}-hint`} className="small muted typed-hint">{hint}</p>
      <div className="typed-actions">
        <button type="submit" className="btn btn-primary">{submitLabel}</button>
        <button type="button" className="btn btn-quiet" onClick={() => onSubmit("")}>I don’t know</button>
      </div>
    </form>
  );
}
