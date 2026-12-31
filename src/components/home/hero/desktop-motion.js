import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FRAME, LOGO, SUN, WIRES } from "./desktop-data";
import { navUnit } from "../../layout/navbar";
import { dropReach, openLight, whenReady } from "./reveal";

gsap.registerPlugin(ScrollTrigger);

// the scroll story, in screens (1 = one viewport height)
const T = { end: 1.26, flight: [0, 1.3], taut: [0, 0.16], lift: [0.1, 0.62], light: [0.72, 1.26] };

const clamp = gsap.utils.clamp(0, 1);
const mix = (a, b, t) => a + (b - a) * t;
const seg = (v, [a, b]) => clamp((v - a) / (b - a));
const smooth = (t) => t * t * (3 - 2 * t);

export function createDesktopMotion(hero, { reduced, signal, nav }) {
  const ctx = gsap.context(() => {}, hero);
  const q = (s) => [...hero.querySelectorAll(s)];
  const one = (s) => hero.querySelector(s);

  const frames = q("[data-frame]");
  const fg = one("[data-fg]");
  const logo = one("[data-logo]");
  const pops = q("[data-pop]");
  const light = one("[data-light]");
  const veil = one("[data-veil]");
  const svg = one("[data-strings]");
  const wingBox = one("[data-wings]");
  const wingL = one("[data-wing='left']");
  const wingR = one("[data-wing='right']");

  const layers = q("[data-layer]").map((el) => ({
    el,
    kind: el.dataset.layer,
    depth: Number(el.dataset.depth || 0),
    side: Number(el.dataset.side || 0),
    sway: Number(el.dataset.sway || 0),
    phase: Math.random() * 6.28,
    dx: 0,
    dy: 0,
    grow: 0,
  }));

  let W = 0;
  let H = 0;
  let sc = 1;
  let top = 0;
  let logoTop = 0;
  let logoW = 0;
  const layout = () => {
    W = hero.clientWidth;
    H = hero.clientHeight;
    sc = Math.max(W / FRAME.w, H / FRAME.h);
    top = -(FRAME.h * sc - H) * 0.3 - FRAME.top * sc;
    frames.forEach((f) => { f.style.transform = `translate(${W / 2 - 720 * sc}px, ${top}px) scale(${sc})`; });
    logoW = LOGO.width * sc;
    logoTop = top + LOGO.top * sc;
    Object.assign(logo.style, {
      left: `${(W - logoW) / 2}px`,
      top: `${logoTop}px`,
      width: `${logoW}px`,
      height: `${(logoW * LOGO.h) / LOGO.w}px`,
    });
  };
  layout();

  /* ---------- title letters ---------- */
  let entered = false;
  const ripple = (from = 0) => {
    const stagger = { each: 0.07, from };
    gsap.timeline()
      .to(pops, { y: -9, scale: 1.08, duration: 0.22, ease: "power2.out", stagger, overwrite: "auto" })
      .to(pops, { y: 0, scale: 1, duration: 0.5, ease: "bounce.out", stagger }, 0.22);
  };

  q("[data-letter]").forEach((letter, i) => {
    letter.addEventListener("pointerenter", () => {
      if (!entered || reduced) return;
      ctx.add(() => gsap.fromTo(pops[i], { y: 0, scale: 1, rotation: 0 }, {
        keyframes: { "40%": { y: -9, scale: 1.08, rotation: 1.5 }, "100%": { y: 0, scale: 1, rotation: 0 } },
        duration: 0.9,
        ease: "power1.inOut",
        overwrite: true,
      }));
    }, { signal });
  });

  /* ---------- reduced motion: a still picture, strings in place ---------- */
  let cur = 0;
  let openAt = null; // ticker time when the light opened, which the strings drop in from
  let strings = null;
  const logoAt = { x: 0, y: 0, rot: 0, scale: 1 };
  const landed = WIRES.map(() => false);

  // the four control points of one string, following the logo it is tied to
  const curve = (i) => {
    const w = WIRES[i];
    const time = gsap.ticker.time;
    const up = smooth(seg(cur, T.lift));
    const tight = smooth(seg(cur, T.taut));
    const k = (logoW / LOGO.w) * logoAt.scale;
    const rx = (w.at[0] - LOGO.w / 2) * k * -w.side;
    const ry = (w.at[1] - LOGO.h / 2) * k;
    const cos = Math.cos(logoAt.rot);
    const sin = Math.sin(logoAt.rot);
    const tx = logoAt.x + rx * cos - ry * sin;
    const ty = logoAt.y + rx * sin + ry * cos;
    const inset = w.from[0] ? Math.max(W * 0.08, W / 2 - (720 - w.from[0]) * sc) : -4;
    const ox = w.side < 0 ? inset : W - inset;
    const oy = w.from[1] * sc - 4 - up * 330 * sc;

    let reach = 1;
    if (!reduced) {
      const drop = dropReach(openAt === null ? 0 : time - openAt, i);
      reach = drop.reach;
      if (drop.done && !landed[i]) {
        landed[i] = true;
        strings?.pluck(i, -w.side * 8);
      }
    }
    if (reach <= 0.001) return null;

    const ex = ox + (tx - ox) * reach;
    const ey = oy + (ty - oy) * reach;
    const sx = Math.abs(ex - ox) / w.dx;
    const slack = Math.min(1, reach);
    const c1x = mix(ox + w.c1[0] * sx * -w.side, mix(ox, ex, 1 / 3), tight);
    const c1y = mix(oy + w.c1[1] * sc * slack, mix(oy, ey, 1 / 3), tight);
    const c2x = mix(ex + w.c2[0] * sx * -w.side, mix(ox, ex, 2 / 3), tight);
    const c2y = mix(ey + w.c2[1] * sc * slack, mix(oy, ey, 2 / 3), tight);
    return [[ox, oy], [c1x, c1y], [c2x, c2y], [ex, ey]];
  };

  const lean = { x: 0, y: 0, vx: 0, vy: 0 };
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  let pointer = null;
  let phase = 0;
  let near = 0;
  let flutter = 0;
  let kick = 0; // extra wing sweep after a click
  let trigger = null;

  const placeLogo = (t, dt) => {
    const raw = seg(cur, T.lift);
    const up = smooth(raw);
    const free = 1 - up;
    const hang = reduced ? 0 : free * (1 - smooth(seg(cur, T.taut)));
    const pull = strings?.tug() ?? { x: 0, y: 0 };
    const frames60 = dt * 60;
    lean.vx += ((gsap.utils.clamp(-16, 16, pull.x * 0.24) - lean.x) * 0.14 - lean.vx * 0.16) * frames60;
    lean.vy += ((gsap.utils.clamp(-14, 14, pull.y * 0.24) - lean.y) * 0.14 - lean.vy * 0.16) * frames60;
    lean.x += lean.vx * frames60;
    lean.y += lean.vy * frames60;

    // it bobs from its strings, and on scroll is hauled up into the small logo of the nav
    const u = navUnit(W);
    const lh = (logoW * LOGO.h) / LOGO.w;
    const bob = (Math.sin(t * 1.25) * 2.6 + Math.sin(t * 2.1 + 1) * 0.9) * sc * hang;
    const deg = lean.x * 0.16 * free + Math.sin(t * 0.8) * 0.35 * hang;
    logoAt.x = W / 2 + (lean.x - mouse.sx * 3) * free;
    logoAt.y = mix(logoTop + lh / 2, 8 * u + (102 * u * LOGO.h) / LOGO.w, up) + (lean.y - mouse.sy * 2) * free + bob;
    logoAt.scale = mix(1, (204 * u) / logoW, up);
    logoAt.rot = (deg * Math.PI) / 180;
    logo.style.transform = `translate(${logoAt.x - W / 2}px, ${logoAt.y - logoTop - lh / 2}px) rotate(${deg}deg) scale(${logoAt.scale})`;
    logo.style.visibility = raw >= 1 ? "hidden" : "visible";

    const fade = 1 - clamp((raw - 0.6) / 0.35);
    svg.style.opacity = fade;
    svg.style.visibility = fade > 0 ? "visible" : "hidden";
    nav.dataset.logo = raw >= 1 ? "on" : "off";
    nav.dataset.tone = cur > 0.98 ? "light" : "dark";
  };

  const placeScene = (t) => {
    const p = seg(cur, T.flight);
    const e = p * p * (1.6 - 0.6 * p);
    const zoom = 1 + e * 2.6;
    const gone = seg(p, [0.5, 0.82]);
    fg.style.opacity = 1 - gone;
    fg.style.visibility = gone >= 1 ? "hidden" : "visible";

    for (const l of layers) {
      let x = -mouse.sx * l.depth * 0.5;
      let y = -mouse.sy * l.depth * 0.35;
      let r = 0;
      let s = 1;
      switch (l.kind) {
        case "sky":
          l.el.style.transform = `scale(${1 + e * 0.35})`;
          continue;
        case "haze":
          l.el.style.opacity = 1 - p;
          continue;
        case "dune":
          y += e * 420;
          break;
        case "sun":
          l.el.style.transform = `translate(${SUN.x + x}px, ${SUN.y + y + e * 120}px) rotate(${(t / 110) * 360 + e * 24}deg) scale(${zoom * 1.06}) translate(${-SUN.x}px, ${-SUN.y}px)`;
          continue;
        case "glow":
          y += e * 140;
          s = (1 + Math.sin((t / 6) * 6.283) * 0.05) * (1 + e * 3);
          break;
        case "orb":
          x = l.side * e * 520;
          y = Math.sin(t * 1.1 + (l.side > 0 ? 1.2 : 0)) * 14 - e * 120;
          break;
        case "side":
          x += l.side * e * 300;
          y += e * 430;
          break;
        case "lady":
          y += e * 470;
          s = (1 + Math.sin((t / 4.2) * 6.283) * 0.006) * (1 + e * 0.25);
          break;
        case "wings":
          y += e * 470 - Math.sin((t / 4.2) * 6.283) * 1.6;
          s = 1 + e * 0.25;
          break;
        case "flower":
          x += l.dx + l.side * e * 620;
          y += l.dy + e * 380;
          r = Math.sin(t * 0.9 + l.phase) * 2.4 * l.sway + l.dx * 0.05;
          s = 1 + l.grow * 0.07 + e * 0.5;
          break;
      }
      l.el.style.transform = `translate(${x}px, ${y}px) rotate(${r}deg) scale(${s})`;
    }

    // warm light at the sun, settling into flat yellow
    const L = seg(cur, T.light);
    light.style.opacity = smooth(L);
    light.style.visibility = L > 0 ? "visible" : "hidden";
    if (L > 0) {
      const flat = (smooth(seg(L, [0.55, 1])) * 100).toFixed(1);
      const stop = (color, at) => `color-mix(in srgb, #ecdb5d ${flat}%, ${color}) ${at}%`;
      light.style.background = `radial-gradient(circle at 50% ${top + SUN.y * sc}px, ${stop("#fffbe0", 0)}, ${stop("#f7eb86", mix(10, 60, L))}, ${stop("#d8b551", 100)})`;
    }
  };

  /* ---------- wings: flap in 3D from the spine ---------- */
  const flap = (dt) => {
    let target = 0;
    if (pointer) {
      const r = wingBox.getBoundingClientRect();
      const d = Math.hypot(pointer.x - (r.left + r.width / 2), pointer.y - (r.top + r.height / 2));
      target = clamp(1 - (d - r.width * 0.3) / (r.width * 0.6));
    }
    near += (target - near) * Math.min(1, dt * 4);
    flutter = Math.max(0, flutter - dt * 0.9);
    kick = Math.max(0, kick - dt * 0.8);
    phase += dt * Math.PI * 2 * (0.32 + near * 0.55 + flutter * 2.2);
    const angle = (26 + near * 14 + kick * 14) * (0.5 - 0.5 * Math.cos(phase));
    wingL.style.transform = `rotateY(${angle}deg)`;
    wingR.style.transform = `rotateY(${-angle}deg)`;
  };

  let wasTaut = false;
  const tick = (t, deltaMs) => {
    const dt = Math.min(deltaMs / 1000, 0.05);
    const want = (trigger?.progress ?? 0) * T.end;
    cur += (want - cur) * (1 - 0.88 ** (dt * 60));
    if (Math.abs(want - cur) < 0.0004) cur = want;
    const k = 1 - 0.93 ** (dt * 60);
    mouse.sx += (mouse.x - mouse.sx) * k;
    mouse.sy += (mouse.y - mouse.sy) * k;

    // scrolling back up, the slack returns with a twang
    const taut = smooth(seg(cur, T.taut));
    if (taut > 0.9) wasTaut = true;
    else if (wasTaut && taut < 0.12) {
      wasTaut = false;
      WIRES.forEach((_, i) => strings?.pluck(i, i % 2 ? -7 : 7));
    }

    placeLogo(t, dt);
    if (window.scrollY > window.innerHeight * 2.4) return;
    placeScene(t);
    flap(dt);
  };

  /* ---------- flowers: grow on hover, drag, glow while held ---------- */
  layers.filter((l) => l.kind === "flower").forEach((l) => {
    const art = l.el.querySelector("img");
    let start = null;
    const grow = (to) => ctx.add(() => gsap.to(l, { grow: to, duration: 0.5, ease: "back.out(2)", overwrite: "auto" }));
    art.addEventListener("pointerenter", () => grow(1), { signal });
    art.addEventListener("pointerleave", () => { if (!start) grow(0); }, { signal });
    art.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      art.setPointerCapture(e.pointerId);
      gsap.killTweensOf(l, "dx,dy");
      start = { x: e.clientX - l.dx * sc, y: e.clientY - l.dy * sc };
      art.style.filter = "drop-shadow(0 0 18px #fccb4e) brightness(1.12)";
      grow(1.4);
    }, { signal });
    art.addEventListener("pointermove", (e) => {
      if (!start) return;
      l.dx = gsap.utils.clamp(-260, 260, (e.clientX - start.x) / sc);
      l.dy = gsap.utils.clamp(-260, 160, (e.clientY - start.y) / sc);
    }, { signal });
    const drop = () => {
      if (!start) return;
      start = null;
      art.style.filter = "";
      grow(0);
      ctx.add(() => gsap.to(l, { dx: 0, dy: 0, duration: 1.1, ease: "elastic.out(1, 0.45)" }));
    };
    art.addEventListener("pointerup", drop, { signal });
    art.addEventListener("pointercancel", drop, { signal });
  });

  /* ---------- the circle of warm light that opens onto the hero ---------- */
  const open = () => {
    openAt = gsap.ticker.time;
    ctx.add(() => {
      openLight(veil, W / 2, top + SUN.y * sc);
      gsap.timeline()
        .fromTo(pops, { opacity: 0, y: 40, scale: 0.2 }, { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: "back.out(2)", stagger: 0.095 })
        .call(() => { entered = true; scheduleRipple(); });
    });
  };
  const scheduleRipple = () => {
    ctx.add(() => gsap.delayedCall(gsap.utils.random(6, 8), () => {
      if (cur < 0.3) ripple();
      scheduleRipple();
    }));
  };

  if (reduced) {
    veil.style.display = "none";
    gsap.set(pops, { opacity: 1 });
  } else {
    whenReady(q("[data-key] img, img[data-key]")).then(() => {
      if (!signal.aborted) open();
    });
    ctx.add(() => {
      trigger = ScrollTrigger.create({
        trigger: hero,
        start: "top top",
        end: () => "+=" + window.innerHeight * T.end,
        pin: true,
        invalidateOnRefresh: true,
      });
    });
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      pointer = { x: e.clientX, y: e.clientY };
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    }, { signal });
    wingBox.addEventListener("pointerenter", () => { flutter = 1; }, { signal });
    wingBox.addEventListener("pointerdown", () => { flutter = 1; kick = 1; }, { signal });
    gsap.ticker.add(tick);
  }
  const still = () => { placeLogo(0, 0); placeScene(0); };
  if (reduced) still();

  return {
    curve,
    attach: (fx) => { strings = fx; },
    view: () => ({ vw: W, title: { s: sc } }),
    resize: () => {
      layout();
      if (reduced) still();
      else ScrollTrigger.refresh();
    },
    ripple: (from) => { if (entered && !reduced) ctx.add(() => ripple(from)); },
    celebrate: () => {
      flutter = 1;
      kick = 1;
      if (entered) ctx.add(() => ripple(4));
    },
    destroy: () => { gsap.ticker.remove(tick); ctx.revert(); },
  };
}
