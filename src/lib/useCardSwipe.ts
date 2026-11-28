// Swipe a study card left (next) or right (previous), the way a physical card would move:
// - tracks the finger 1:1 from wherever it was grabbed, after a 10 px direction lock (vertical drags still scroll);
// - at the first card, pulling right meets progressive resistance instead of a hard stop;
// - on release, projects the flick's momentum to decide commit vs. snap back, and hands the release velocity
//   to the spring so there is no seam between dragging and animating;
// - any animation can be grabbed mid-flight: a new drag starts from the card's live on-screen position.
// Buttons and keyboard use the same spatial path: next arrives from the right, previous from the left.
import { useCallback, useEffect, useRef } from "react";
import { prefersReducedMotion, project, rubberband, springTo, velocityFrom, type SpringHandle } from "./spring";

interface Options {
  canPrev: boolean;
  /** Called once the outgoing card has left; dir 1 = next, -1 = previous. */
  onCommit: (dir: 1 | -1) => void;
}

const INTERACTIVE = "button, a, summary, input, select, textarea, label";
const LOCK_PX = 10;

/** `element` is the card itself (pass it from a callback ref so the gesture re-attaches when the card is replaced). */
export function useCardSwipe(element: HTMLElement | null, { canPrev, onCommit }: Options) {
  const ref = useRef<HTMLElement | null>(element);
  ref.current = element;
  const anim = useRef<SpringHandle | null>(null);
  const x = useRef(0);
  const lastVelocity = useRef(0);
  const opts = useRef({ canPrev, onCommit });
  opts.current = { canPrev, onCommit };

  const width = () => ref.current?.getBoundingClientRect().width || 360;

  const apply = useCallback((value: number) => {
    const el = ref.current;
    if (!el) return;
    x.current = value;
    const w = width();
    const p = Math.min(Math.abs(value) / w, 1);
    el.style.transform = value ? `translate3d(${value}px, 0, 0) rotate(${(value / w) * 3}deg)` : "";
    el.style.opacity = value ? String(1 - p * 0.85) : "";
  }, []);

  const stop = () => { anim.current?.stop(); anim.current = null; };

  const settle = useCallback((velocity: number) => {
    stop();
    // A release after a drag carries momentum, so allow a touch of overshoot on the way home.
    anim.current = springTo(x.current, 0, { response: 0.35, damping: 0.85, velocity, onUpdate: apply });
  }, [apply]);

  const commit = useCallback((dir: 1 | -1, velocity: number) => {
    stop();
    lastVelocity.current = velocity;
    if (prefersReducedMotion()) { apply(0); opts.current.onCommit(dir); return; }
    const w = width();
    const target = -dir * w * 1.15; // next leaves to the left, previous to the right
    let done = false;
    const finish = () => { if (!done) { done = true; stop(); opts.current.onCommit(dir); } };
    anim.current = springTo(x.current, target, {
      response: 0.3, damping: 1, velocity: velocity || -dir * 1200,
      onUpdate: (v) => { apply(v); if (Math.abs(v) > w * 0.9) finish(); },
      onComplete: finish,
    });
  }, [apply]);

  /** Run after the card's content changed: the new card arrives from the side it came from. */
  const enter = useCallback((dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    stop();
    if (prefersReducedMotion()) {
      apply(0);
      el.style.opacity = "0";
      el.style.transition = "opacity 160ms ease-out";
      requestAnimationFrame(() => { el.style.opacity = ""; });
      window.setTimeout(() => { el.style.transition = ""; }, 200);
      return;
    }
    const w = width();
    const v = lastVelocity.current || -dir * 900; // keep moving the way the finger (or button) sent it
    lastVelocity.current = 0;
    apply(dir * w * 0.35);
    anim.current = springTo(x.current, 0, { response: 0.32, damping: 1, velocity: v, onUpdate: apply });
  }, [apply]);

  useEffect(() => {
    const el = element;
    if (!el) return;
    let drag: { id: number; sx: number; sy: number; x0: number; locked: boolean; samples: { x: number; t: number }[] } | null = null;

    const down = (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0) return;
      if (e.target instanceof Element && e.target.closest(INTERACTIVE)) return;
      const x0 = anim.current ? anim.current.value() : x.current; // grab from the live position
      stop();
      apply(x0);
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x0, locked: false, samples: [{ x: e.clientX, t: e.timeStamp }] };
    };
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.sx;
      const dy = e.clientY - drag.sy;
      if (!drag.locked) {
        if (Math.abs(dx) > LOCK_PX && Math.abs(dx) > Math.abs(dy) * 1.2) {
          drag.locked = true;
          el.setPointerCapture(e.pointerId);
          el.classList.add("is-dragging");
        } else if (Math.abs(dy) > LOCK_PX) {
          drag = null; // a vertical drag: leave it to the page scroll
          return;
        } else return;
      }
      let raw = drag.x0 + dx;
      if (raw > 0 && !opts.current.canPrev) raw = rubberband(raw, width());
      apply(raw);
      drag.samples.push({ x: e.clientX, t: e.timeStamp });
      if (drag.samples.length > 8) drag.samples.shift();
    };
    const up = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const wasLocked = drag.locked;
      const v = velocityFrom(drag.samples);
      drag = null;
      el.classList.remove("is-dragging");
      if (!wasLocked) return;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      const w = width();
      const projected = x.current + project(v);
      // Decide from where the flick is going, and only in the direction it is moving.
      if (projected < -w * 0.3 && v <= 150) commit(1, v);
      else if (projected > w * 0.3 && v >= -150 && opts.current.canPrev) commit(-1, v);
      else settle(v);
    };
    const cancel = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null;
      el.classList.remove("is-dragging");
      settle(0);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", cancel);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", cancel);
      stop();
    };
  }, [element, apply, commit, settle]);

  return { enter };
}
