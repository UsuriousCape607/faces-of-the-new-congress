// A small, interruptible spring for gesture-driven motion (no animation library needed).
//
// Parameters follow Apple's designer-friendly pair rather than mass/stiffness/damping:
//   response — roughly how quickly the value gets to the target, in seconds (lower = snappier; not a duration)
//   damping  — damping ratio: 1 = critically damped (no overshoot), < 1 = overshoots (use only after a flick)
// A spring always starts from the value and velocity it is given, so an animation can be grabbed and
// re-targeted mid-flight without a jump (pass the live value and velocity of the previous one).

export interface SpringOptions {
  response?: number;
  damping?: number;
  /** Initial velocity in units per second (e.g. a pointer's release velocity in px/s). */
  velocity?: number;
  onUpdate: (value: number, velocity: number) => void;
  onComplete?: () => void;
  /** Settled when within this distance of the target and slower than restSpeed. */
  restDelta?: number;
  restSpeed?: number;
}

export interface SpringHandle {
  stop: () => void;
  /** Live (presentation) value and velocity, for interrupting. */
  value: () => number;
  velocity: () => number;
}

/** Advance a damped spring by dt seconds; returns [x, v]. Pure, so it can be unit-tested. */
export function stepSpring(x: number, v: number, target: number, dt: number, response: number, damping: number): [number, number] {
  const k = (2 * Math.PI / response) ** 2; // stiffness for unit mass
  const c = (4 * Math.PI * damping) / response; // damping coefficient
  const steps = Math.max(1, Math.ceil(dt / (1 / 240))); // fixed small substeps keep it stable at any frame rate
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    const a = -k * (x - target) - c * v;
    v += a * h; // semi-implicit Euler
    x += v * h;
  }
  return [x, v];
}

export function springTo(from: number, to: number, opts: SpringOptions): SpringHandle {
  const { response = 0.35, damping = 1, restDelta = 0.5, restSpeed = 10 } = opts;
  let x = from;
  let v = opts.velocity ?? 0;
  let last = 0;
  let raf = 0;
  let stopped = false;
  const tick = (now: number) => {
    if (stopped) return;
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    [x, v] = stepSpring(x, v, to, dt, response, damping);
    if (Math.abs(x - to) < restDelta && Math.abs(v) < restSpeed) {
      x = to; v = 0;
      opts.onUpdate(x, v);
      opts.onComplete?.();
      return;
    }
    opts.onUpdate(x, v);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return { stop: () => { stopped = true; cancelAnimationFrame(raf); }, value: () => x, velocity: () => v };
}

/**
 * Where a flick would come to rest, using the same exponential deceleration as scrolling (Apple's projection
 * function from "Designing Fluid Interfaces"). velocity in px/s; returns a distance in px.
 */
export function project(velocity: number, decelerationRate = 0.998): number {
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

/** Progressive resistance past a boundary: the further past it, the less the element follows. */
export function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

/** Velocity (units/s) from recent samples, using only the last ~100 ms so an old drag doesn't skew a fresh flick. */
export function velocityFrom(samples: readonly { x: number; t: number }[], windowMs = 100): number {
  if (samples.length < 2) return 0;
  const lastT = samples[samples.length - 1].t;
  const recent = samples.filter((s) => lastT - s.t <= windowMs);
  const first = recent.length >= 2 ? recent[0] : samples[samples.length - 2];
  const end = samples[samples.length - 1];
  const dt = end.t - first.t;
  return dt > 0 ? ((end.x - first.x) / dt) * 1000 : 0;
}

export const prefersReducedMotion = (): boolean => {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
};
