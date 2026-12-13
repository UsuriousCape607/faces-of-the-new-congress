/** A light tap for a right answer, a double buzz for a miss, on phones that support it; fired with the visual change. */
export function haptic(correct: boolean) {
  try {
    if (window.matchMedia("(pointer: coarse)").matches) navigator.vibrate?.(correct ? 12 : [16, 60, 16]);
  } catch { /* unsupported: the visual and screen-reader feedback still happen */ }
}
