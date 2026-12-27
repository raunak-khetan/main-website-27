import { chord, letterNote, sparkle } from "./audio";
import { STRINGS } from "./data";

// sounds and bursts for the wings, the title and press-and-hold
export function createGestures(hero, { canvas, dust, motion, signal }) {
  const burst = (x, y, n) => {
    const r = canvas.getBoundingClientRect();
    dust?.burst(x - r.left, y - r.top, n);
  };

  hero.querySelector("[data-wings]").addEventListener("pointerdown", (e) => {
    sparkle();
    burst(e.clientX, e.clientY, 26);
  }, { signal });

  hero.querySelectorAll("[data-letter]").forEach((letter, i) => {
    letter.addEventListener("pointerdown", () => {
      letterNote(i % STRINGS.length, 0.25);
      motion.ripple(i);
    }, { signal });
  });

  // press and hold an empty spot, then let go: a chord and a burst from the character
  let held = null;
  hero.addEventListener("pointerdown", (e) => {
    const busy = e.target.closest("a, button, [data-wings], [data-flower], [data-letter]");
    held = e.button === 0 && !busy ? { x: e.clientX, y: e.clientY, at: e.timeStamp } : null;
  }, { signal });
  window.addEventListener("pointercancel", () => { held = null; }, { signal });
  window.addEventListener("pointerup", (e) => {
    const press = held;
    held = null;
    // a short click or a drag (playing a string) does not count
    if (!press || e.timeStamp - press.at < 550 || Math.hypot(e.clientX - press.x, e.clientY - press.y) > 16) return;
    chord();
    motion.celebrate();
    const c = hero.querySelector("[data-breathe]").getBoundingClientRect();
    burst(c.left + c.width / 2, c.top + c.height / 2, 90);
  }, { signal });
}
