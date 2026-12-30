/*
  TEXT: effects on the words.
    1. Title             letters near the cursor get wider and heavier, the rest of the line squeezes in
    2. Highlight words   shuffle their letters every 3 seconds
  The words themselves are in config.js.
*/

import gsap from "gsap";
import { STEP, TITLE_BOLDNESS } from "./config";

/* ============================ 1. TITLE ============================ */

const WIDER = 0.7; // how much wider a letter gets right under the cursor
const HEAVIER = 0.035; // how much heavier, in em

export function createTitleEffect({ one, all, pointer, reduced, canHover }) {
  const title = one("title");
  let lines = [];
  let active = false;

  return {
    resize() {
      lines = all("title-line").map((line) => {
        const glyphs = Array.from(line.querySelectorAll('[data-a="glyph"]')).map((el) => {
          const box = el.parentElement;
          return { el, x: box.offsetLeft, w: box.offsetWidth, near: 0 };
        });
        const last = glyphs[glyphs.length - 1];
        return { glyphs, top: line.offsetTop, height: line.offsetHeight, width: last.x + last.w };
      });
      active = true; // redraw once with the new sizes
    },
    update(dt) {
      if (!canHover || reduced) return;
      const box = title.getBoundingClientRect();
      const x = pointer.px - box.left;
      const y = pointer.py - box.top;
      const reach = box.height * 0.75;
      const close = x > -reach && x < box.width + reach && y > -reach && y < box.height + reach;
      if (!close && !active) return;

      let moving = false;
      const ease = 1 - Math.exp(-dt * 9);
      lines.forEach((line) => {
        const dy = (y - line.top - line.height / 2) / (line.height * 0.8);
        let total = 0;
        line.glyphs.forEach((g) => {
          const dx = (x - g.x - g.w / 2) / (line.height * 1.1);
          const target = close ? Math.exp(-dx * dx - dy * dy) : 0;
          g.near += (target - g.near) * ease;
          if (g.near > 0.002) moving = true;
          else g.near = 0;
          total += g.w * (1 + g.near * WIDER);
        });
        const squeeze = line.width / total; // the line keeps its total width
        let left = 0;
        line.glyphs.forEach((g) => {
          const scale = (1 + g.near * WIDER) * squeeze;
          g.el.style.transform = `translateX(${left - g.x}px) scaleX(${scale})`;
          g.el.style.webkitTextStrokeWidth = `${TITLE_BOLDNESS + g.near * HEAVIER}em`;
          left += g.w * scale;
        });
      });
      active = moving;
    },
  };
}

/* ============================ 2. HIGHLIGHT WORDS ============================ */

const SHUFFLE_EVERY = 3; // seconds

export function createHighlightWords(shared) {
  const { all, reduced } = shared;

  const readable = () => shared.head >= STEP.copyIn[1] - 0.5 && shared.head <= STEP.copyOut[0] + 0.5;

  /* ----- Shuffle ----- */

  const words = all("highlight").map((el) => {
    const letters = Array.from(el.children);
    return { letters, original: letters.map((l) => l.textContent) };
  });

  const reset = ({ letters, original }) =>
    letters.forEach((l, i) => {
      l.textContent = original[i];
      l.style.width = "";
    });

  const shuffle = (word, delay) => {
    const p = { v: 0 };
    let last = -1;
    return gsap.to(p, {
      v: 1,
      duration: 0.55,
      delay,
      ease: "none",
      onStart: () => {
        const widths = word.letters.map((l) => l.offsetWidth); // lock the widths so the line never moves
        word.letters.forEach((l, i) => (l.style.width = `${widths[i]}px`));
      },
      onUpdate: () => {
        const step = Math.floor(p.v * 9);
        if (step === last) return;
        last = step;
        const mixed = gsap.utils.shuffle([...word.original]);
        word.letters.forEach((l, i) => {
          l.textContent = p.v > 0.35 + (0.65 * i) / word.letters.length ? word.original[i] : mixed[i];
        });
      },
      onComplete: () => reset(word),
    });
  };

  let running = [];
  const shuffleLoop = gsap.delayedCall(SHUFFLE_EVERY, () => {
    if (!reduced && readable()) running = words.map((word, i) => shuffle(word, i * 0.12));
    shuffleLoop.restart(true);
  });

  return {
    destroy() {
      shuffleLoop.kill();
      running.forEach((tween) => tween.kill());
      words.forEach(reset);
    },
  };
}