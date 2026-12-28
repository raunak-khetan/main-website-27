import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SUN } from "./data";

gsap.registerPlugin(ScrollTrigger);
// a phone hiding its address bar must not restart the scroll scene
ScrollTrigger.config({ ignoreMobileResize: true });

const SCROLL = 1.3; // screens of scroll while pinned

export function createMotion(root, getView, { reduced, signal, sunAt }) {
  const q = gsap.utils.selector(root);
  const ctx = gsap.context(() => {}, root);
  const cleanups = [];
  let entered = false;

  /* ---------- entrance: the title letters pop in ---------- */
  const letters = q("[data-letter]");
  const pops = q("[data-pop]");

  // the bounce spreads outwards from one letter
  const ripple = (from = 0) => {
    const stagger = { each: 0.07, from };
    gsap.timeline()
      .to(pops, { y: -16, duration: 0.22, ease: "power2.out", stagger, overwrite: "auto" })
      .to(pops, { y: 0, duration: 0.5, ease: "bounce.out", stagger }, 0.22);
  };
  const scheduleRipple = () => {
    ctx.add(() => gsap.delayedCall(gsap.utils.random(6, 8), () => {
      if (window.scrollY < 20) ripple();
      scheduleRipple();
    }));
  };

  if (reduced) {
    ctx.add(() => gsap.set(pops, { opacity: 1 }));
    entered = true;
  } else {
    // only the title art has to be ready; everything else is already on screen
    const art = [...root.querySelectorAll("[data-pop] img")];
    Promise.all(art.map((img) => img.decode().catch(() => {}))).then(() => {
      if (signal.aborted) return;
      ctx.add(() => {
        gsap.timeline()
          .fromTo(pops, { opacity: 0, y: 40, scale: 0.4 }, { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "back.out(2.4)", stagger: 0.095 })
          .call(() => { entered = true; scheduleRipple(); });
      });
    });
  }

  /* ---------- hover on a letter ---------- */
  letters.forEach((letter, i) => {
    letter.addEventListener("pointerenter", () => {
      if (!entered || reduced) return;
      ctx.add(() => gsap.fromTo(pops[i], { y: 0, scale: 1, rotation: 0 }, {
        keyframes: { "50%": { y: -5, scale: 1.06, rotation: i % 2 ? 1.5 : -1.5 }, "100%": { y: 0, scale: 1, rotation: 0 } },
        duration: 0.9,
        ease: "power1.inOut",
        overwrite: true,
      }));
    }, { signal });
  });

  if (reduced) {
    return { resize: () => {}, ripple: () => {}, celebrate: () => {}, destroy: () => { cleanups.forEach((f) => f()); ctx.revert(); } };
  }

  /* ---------- ambient loops ---------- */
  ctx.add(() => {
    const loop = { repeat: -1, yoyo: true, ease: "sine.inOut" };
    gsap.to(q("[data-rays]"), { rotation: 360, duration: 110, ease: "none", repeat: -1 });
    gsap.fromTo(q("[data-bloom]"), { opacity: 0.75, scale: 0.97 }, { opacity: 1, scale: 1.04, duration: 3, ...loop });
    gsap.fromTo(q("[data-orb]"), { y: -7 }, { y: 7, duration: 3.2, stagger: { each: 0.8 }, ...loop });
    gsap.to(q("[data-breathe]"), { y: -4, scaleY: 1.012, transformOrigin: "50% 100%", duration: 2.1, ...loop });
    gsap.fromTo(q("[data-drift]"), { x: -5 }, { x: 5, duration: 7, ...loop });
    q("[data-slide]").forEach((el) => {
      gsap.from(el, { xPercent: el.dataset.slide === "left" ? -100 : 100, duration: 1.2, ease: "power3.out" });
    });
    q("[data-sway]").forEach((el, i) => {
      gsap.fromTo(el, { rotation: -2.5 }, {
        rotation: 2.5, transformOrigin: "50% 100%", duration: 2.4 + (i % 4) * 0.35, delay: -i * 0.6, ...loop,
      });
    });
  });

  /* ---------- wings: flap in 3D from the spine ---------- */
  const wingL = q("[data-wing='left']")[0];
  const wingR = q("[data-wing='right']")[0];
  const wingBox = q("[data-wings]")[0];
  let pointer = null;
  let phase = 0;
  let near = 0;
  let flutter = 0;
  let kick = 0; // extra wing sweep after a click
  wingBox.addEventListener("pointerenter", () => { flutter = 1; }, { signal });
  wingBox.addEventListener("pointerdown", () => { flutter = 1; kick = 1; }, { signal });

  const flap = (time, deltaMs) => {
    if (window.scrollY > window.innerHeight * 2) return;
    const dt = Math.min(deltaMs / 1000, 0.05);
    let target = 0;
    if (pointer) {
      const r = wingBox.getBoundingClientRect();
      const d = Math.hypot(pointer.x - (r.left + r.width / 2), pointer.y - (r.top + r.height / 2));
      target = gsap.utils.clamp(0, 1, 1 - (d - r.width * 0.3) / (r.width * 0.6));
    }
    near += (target - near) * Math.min(1, dt * 4);
    flutter = Math.max(0, flutter - dt * 0.9);
    kick = Math.max(0, kick - dt * 0.8);
    phase += dt * Math.PI * 2 * (0.32 + near * 0.55 + flutter * 2.2);
    const angle = (26 + near * 14 + kick * 14) * (0.5 - 0.5 * Math.cos(phase));
    wingL.style.transform = `rotateY(${angle}deg)`;
    wingR.style.transform = `rotateY(${-angle}deg)`;
  };
  gsap.ticker.add(flap);
  cleanups.push(() => gsap.ticker.remove(flap));

  /* ---------- pointer parallax (px of travel per layer) ---------- */
  const layers = q("[data-depth]").map((el) => ({
    depth: Number(el.dataset.depth),
    x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }),
    y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" }),
  }));
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    pointer = { x: e.clientX, y: e.clientY };
    const { s } = getView();
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    layers.forEach((l) => { l.x((-nx * l.depth) / s / 2); l.y((-ny * l.depth) / s / 4); });
  }, { signal });

  /* ---------- flowers: grow on hover, drag, glow while held ---------- */
  q("[data-flower]").forEach((el) => {
    const art = el.querySelector("[data-art]");
    const rest = art.style.filter;
    let start = null;
    const grow = (scale) => ctx.add(() => gsap.to(art, { scale, duration: 0.5, ease: "back.out(2)", overwrite: "auto" }));
    el.addEventListener("pointerenter", () => grow(1.08), { signal });
    el.addEventListener("pointerleave", () => { if (!start) grow(1); }, { signal });
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      start = { x: e.clientX - gsap.getProperty(el, "x") * getView().s, y: e.clientY - gsap.getProperty(el, "y") * getView().s };
      art.style.filter = "drop-shadow(0 0 18px #fccb4e) drop-shadow(0 0 6px #ffe08a)";
      grow(1.1);
    }, { signal });
    el.addEventListener("pointermove", (e) => {
      if (!start) return;
      const { s } = getView();
      gsap.set(el, { x: (e.clientX - start.x) / s, y: (e.clientY - start.y) / s });
    }, { signal });
    const drop = () => {
      if (!start) return;
      start = null;
      art.style.filter = rest;
      grow(1);
      ctx.add(() => gsap.to(el, { x: 0, y: 0, duration: 1.1, ease: "elastic.out(1, 0.45)" }));
    };
    el.addEventListener("pointerup", drop, { signal });
    el.addEventListener("pointercancel", drop, { signal });
  });

  /* ---------- scroll: the camera flies into the sun ---------- */
  const build = () => ctx.add(() => {
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: root,
        start: "top top",
        end: () => "+=" + window.innerHeight * SCROLL,
        pin: true,
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    });
    const sun = () => {
      if (sunAt) return sunAt();
      const { s, ox, oy } = getView().title;
      return `${ox + SUN.x * s}px ${oy + SUN.y * s}px`;
    };
    tl.to(q("[data-strings]"), { opacity: 0, duration: 0.077 }, 0)
      .to(q("[data-title]"), { y: -260, opacity: 0, duration: 0.42, ease: "power1.in" }, 0.04)
      .to(q("[data-fly='left']"), { x: -420, y: 130, duration: 0.6, ease: "power1.in" }, 0.05)
      .to(q("[data-fly='right']"), { x: 420, y: 130, duration: 0.6, ease: "power1.in" }, 0.05)
      .to(q("[data-fly='down']"), { y: 330, duration: 0.6, ease: "power1.in" }, 0.08)
      .to(q("[data-fly='land']"), { y: 200, opacity: 0, duration: 0.6, ease: "power1.in" }, 0.15)
      .to(q("[data-camera]"), { scale: 2.6, transformOrigin: sun, duration: 0.95, ease: "power2.in" }, 0.05)
      .fromTo(q("[data-sunlight]"), { opacity: 0 }, { opacity: 1, duration: 0.38, ease: "power1.in" }, 0.52)
      .fromTo(q("[data-pale]"), { opacity: 0 }, { opacity: 1, duration: 0.12 }, 0.88);
  });
  build();

  return {
    resize: () => ScrollTrigger.refresh(),
    ripple: (from) => { if (entered) ctx.add(() => ripple(from)); },
    celebrate: () => {
      flutter = 1;
      kick = 1;
      if (entered) ctx.add(() => ripple(4));
    },
    destroy: () => { cleanups.forEach((f) => f()); ctx.revert(); },
  };
}
