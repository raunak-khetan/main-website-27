/*
  SCROLL: everything that happens because you scroll.
    1. Timeline   what happens at each step (scrolling up plays it backwards)
    2. Playhead   follows the scroll at a limited speed, so a fast scroll still shows every step in order,
                  and holds the page for a moment when the paragraph lands

  .fromTo(what, { from }, { to, duration }, start). Start and duration are on the 0 to 100 timeline.
*/

import gsap from "gsap";
import { COLORS, FOLLOW, HOLD_SECONDS, LEAD, MAX_SPEED, STEP } from "./config";

/* ============================ 1. TIMELINE ============================ */

export function createTimeline({ section, stage, one, all, state }) {
  let master;
  let intro;

  const vw = (n) => () => (window.innerWidth * n) / 100;
  const away = () => window.innerWidth * (window.innerWidth < 768 ? 1.05 : 0.62); // how far right the text goes

  // The circle is much wider than the screen, so its top is curved. This is how far it must rise to fill the corners
  const coverY = () => {
    const r = one("circle").offsetWidth / 2;
    const half = stage.clientWidth / 2;
    return -(stage.clientHeight + r - Math.sqrt(Math.max(0, r * r - half * half)) + 80);
  };

  const context = gsap.context(() => {
    const title = one("title");
    master = gsap.timeline({ paused: true, defaults: { ease: "none" } });

    /* ----- Step 0: words slide in from the right, one after the other ----- */
    const words = all("word");
    const [inStart, inEnd] = STEP.copyIn;
    const wordTime = 6;
    const gap = (inEnd - inStart - wordTime) / Math.max(1, words.length - 1);
    words.forEach((word, i) =>
      master.fromTo(word, { x: away }, { x: 0, duration: wordTime, ease: "power3.out" }, inStart + i * gap),
    );

    // The ribbon keeps moving through every step. The numbers are the "stops" in Ribbon.js
    const [coverStart, coverEnd] = STEP.circleCover;
    const [openStart, openEnd] = STEP.photoOpen;
    master
      .fromTo(state, { ribbon: 0 }, { ribbon: 1, duration: inEnd - inStart }, inStart)
      .to(state, { ribbon: 2, duration: STEP.copyOut[0] - inEnd }, inEnd)
      .to(state, { ribbon: 3, duration: openStart - STEP.copyOut[0] }, STEP.copyOut[0])
      .to(state, { ribbon: 4, duration: openEnd - openStart }, openStart);

    /* ----- Step 1: lines leave to the right ----- */
    const lines = all("line");
    const [outStart, outEnd] = STEP.copyOut;
    const lineTime = 5;
    lines.forEach((line, i) =>
      master.fromTo(
        line,
        { x: 0 },
        { x: away, duration: lineTime, ease: "power2.in", immediateRender: false },
        outStart + (i * (outEnd - outStart - lineTime)) / Math.max(1, lines.length - 1),
      ),
    );

    /* ----- Step 2: the circle covers the background, the title turns cream as it passes ----- */
    const cover = coverEnd - coverStart;
    master.fromTo(one("circle"), { y: 0 }, { y: coverY, duration: cover, ease: "power1.inOut" }, coverStart);
    master.fromTo(
      title,
      { color: COLORS.title },
      { color: COLORS.titleOnPurple, duration: cover * 0.3, immediateRender: false },
      coverStart + cover * 0.45,
    );

    /* ----- Step 3: the photo opens, title and ribbon move up to make room ----- */
    const open = openEnd - openStart;
    const titleUp = () => -(title.offsetTop + title.offsetHeight + one("world").offsetTop + 60);
    master
      .fromTo(state, { grow: 0 }, { grow: 1, duration: open }, openStart)
      .fromTo(one("title-exit"), { y: 0 }, { y: titleUp, duration: open * 0.5, ease: "power1.in" }, openStart)
      .fromTo(one("ribbon-exit"), { y: 0 }, { y: () => -one("ribbon-up").offsetHeight, duration: open }, openStart)
      .fromTo(all("leaves-exit"), { x: 0, y: 0 }, { x: vw(-15), y: vw(9), duration: open }, openStart)
      .fromTo(one("flowers-exit"), { x: 0, y: 0 }, { x: vw(9), y: vw(-7), duration: open }, openStart)
      .to({}, { duration: 100 - openEnd }, openEnd);

    /* ----- Entrance: plays by itself. Letters pop in, photo and flowers appear ----- */
    intro = gsap.timeline({ paused: true });
    intro
      .set(title, { visibility: "visible" }, 0)
      .fromTo(state, { intro: 0 }, { intro: 1, duration: 0.6, ease: "power1.out" }, 0)
      .fromTo(
        all("bloom"),
        { scale: 0, rotation: -50 },
        { scale: 1, rotation: 0, duration: 0.9, ease: "back.out(1.5)", stagger: 0.1 },
        0.1,
      )
      .fromTo(
        all("letter"),
        { opacity: 0, scale: 0.1, xPercent: 60, yPercent: 75 },
        {
          keyframes: [
            { opacity: 0.6, scale: 0.62, xPercent: 12, yPercent: 34, duration: 0.12, ease: "none" },
            { opacity: 1, scale: 1.08, xPercent: 0, yPercent: -16, duration: 0.1, ease: "power1.out" },
            { scale: 0.96, yPercent: 7, duration: 0.12, ease: "sine.inOut" },
            { scale: 1, yPercent: 0, duration: 0.14, ease: "sine.out" },
          ],
          stagger: 0.052,
        },
        0,
      );
  }, section);

  return {
    show: () => intro.timeScale(1).play(),
    hide: () => intro.timeScale(2.5).reverse(),
    goTo: (position) => master.time(position),
    // Recalculate every distance for the new window size
    resize() {
      const now = master.time();
      master.time(0, true).invalidate().time(now, true);
    },
    destroy: () => context.revert(),
  };
}

/* ============================ 2. PLAYHEAD ============================ */

const clamp = gsap.utils.clamp;

export function createPlayhead(shared, timeline) {
  const { section, stage, one, listen, reduced } = shared;
  const heroBlend = one("hero-blend");

  let target = 0; // where the scroll is, 0 to 100
  let pinned = false;
  let landedAt = 0;
  let holdDone = HOLD_SECONDS <= 0 || reduced;
  let lastInput = -9999;

  // How far the visitor may scroll right now. Stopping inside these limits is invisible, because the section is pinned
  const limits = () => {
    const { head } = shared;
    const min = head > 3 ? Math.max(1.5, head - LEAD) : -Infinity;
    let max = head < 97 ? Math.min(98.5, head + LEAD) : Infinity;
    if (!holdDone) max = Math.min(max, STEP.copyOut[0] - 1);
    return [min, max];
  };

  if (!reduced) {
    listen(
      window,
      "wheel",
      (e) => {
        if (!pinned || e.ctrlKey) return;
        lastInput = performance.now();
        const [min, max] = limits();
        if ((e.deltaY > 0 && target >= max) || (e.deltaY < 0 && target <= min)) {
          if (e.cancelable) e.preventDefault();
          e.stopImmediatePropagation(); // also tells Lenis to wait, if the site uses it
        }
      },
      { passive: false, capture: true },
    );
    listen(window, "touchmove", () => (lastInput = performance.now()), { passive: true });
  }

  return {
    // Returns false while the section is off screen
    update(dt) {
      const now = performance.now();
      const box = section.getBoundingClientRect();
      const height = stage.clientHeight;
      const travel = Math.max(1, box.height - height); // scroll distance of the whole section, in pixels
      const raw = (-box.top / travel) * 100;
      target = clamp(0, 100, raw);
      const wasPinned = pinned;
      pinned = box.top <= 0 && raw <= 100;

      // The entrance plays when the section arrives and reverses only when you go back UP past it
      if (box.top < height * 0.55) timeline.show();
      else if (box.top > height * 0.7) timeline.hide();

      // The section arrives in the hero's yellow, and fades to our own once it is pinned
      heroBlend.style.opacity = clamp(0, 1, 1 - shared.head / 14);

      if (box.top >= height || box.bottom <= 0) {
        shared.head = target;
        return false;
      }

      // Keep the scroll from running too far ahead. Menu links that jump down the page are not affected
      const [min, max] = limits();
      if (now - lastInput < 1200 && (pinned || wasPinned) && (raw > max || raw < min)) {
        const allowed = clamp(min, max, raw);
        window.scrollTo({ top: window.scrollY + ((allowed - raw) / 100) * travel, behavior: "instant" });
        target = clamp(0, 100, allowed);
      }

      if (reduced) shared.head = target;
      else {
        const step = (target - shared.head) * (1 - Math.exp(-dt * FOLLOW));
        shared.head += clamp(-MAX_SPEED * dt, MAX_SPEED * dt, step);
        if (Math.abs(target - shared.head) < 0.01) shared.head = target;
      }

      if (!holdDone && shared.head >= STEP.copyIn[1] - 0.5) {
        if (!landedAt) landedAt = now;
        if (now - landedAt > HOLD_SECONDS * 1000) holdDone = true;
      }
      return true;
    },
  };
}