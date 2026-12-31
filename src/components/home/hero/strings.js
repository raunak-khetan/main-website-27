import { gsap } from "gsap";
import { pluckNote } from "./audio";

// Strings behave like guitar strings: sweep the cursor across one and it is caught, pulled,
// then let go to vibrate (a damped 1-D wave with fixed ends) and settle on its own curve.
const N = 72; // samples per string
const FREQUENCY = 5; // visible vibration, Hz
const DAMPING = 4.8;
const MAX_PULL = 15; // px a slow cursor can drag before it snaps free
const SPEED_PULL = 0.008; // extra pull per px/s of cursor speed
const SWEEP_LIMIT = 36; // px: most a fast sweep can pull
const DRAG_LIMIT = 60; // px: most a click-drag can pull
const TAP = 34; // px: touch taps this close pluck a string
const SWAY = 2.5; // px of idle drift
const GRAB = 16; // px: a press this close takes hold of a string
const THINNEST = 0.45; // share of its width a fully stretched string keeps
const WOBBLE_EVERY = 2; // s
const WOBBLE_KICK = 90; // px/s, about 4 px of swing

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const rand = (lo, hi) => lo + Math.random() * (hi - lo);

// points along a cubic curve
const along = (pts) => Array.from({ length: N }, (_, i) => {
  const t = i / (N - 1);
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [
    k.reduce((a, v, j) => a + v * pts[j][0], 0),
    k.reduce((a, v, j) => a + v * pts[j][1], 0),
  ];
});

// screen-space control points: the start sticks to the screen edge, the end to the title
export function pinned({ edge, p }, view) {
  const { vw } = view;
  const { s, ox, oy } = view.title;
  const pts = [0, 2, 4, 6].map((i) => [ox + p[i] * s, oy + p[i + 1] * s]);
  const [sx, sy] = pts[0];
  let nx = sx;
  let ny = sy;
  if (edge === "corner") { nx = p[0] === 0 ? 0 : vw; ny = 0; }
  if (edge === "top") ny = 0;
  if (edge === "left") nx = 0;
  if (edge === "right") nx = vw;
  const dx = nx - sx;
  const dy = ny - sy;
  pts[0] = [nx, ny];
  pts[1] = [pts[1][0] + (dx * 2) / 3, pts[1][1] + (dy * 2) / 3];
  pts[2] = [pts[2][0] + dx / 3, pts[2][1] + dy / 3];

  return pts;
}

// `curve(i)` gives a string's four control points every frame, or null while it is not there yet
export function createStrings(svg, getView, { reduced, signal, onPluck, set, curve }) {
  const lines = [...svg.querySelectorAll("[data-line]")];
  const glows = [...svg.querySelectorAll("[data-glow]")];
  const dots = [...svg.querySelectorAll("circle")];
  const strings = lines.map((el, i) => ({
    el,
    glow: glows[i],
    dot: dots[i],
    note: set[i].note,
    u: new Float32Array(N),
    v: new Float32Array(N),
    home: [],
    normal: [],
    len: 0,
    awake: false,
    grab: null,
    prevD: null,
    pulse: { pos: 0, a: 0 },
    sway: { w1: rand(0.28, 0.46), w2: rand(0.65, 1.05), p1: rand(0, 6.28), p2: rand(0, 6.28) },
  }));
  const pointer = { x: 0, y: 0, t: 0, speed: 0, mouse: false, inside: false };
  let time = 0;
  let frame = 0;
  let nextWobble = WOBBLE_EVERY;
  let width = 3.3;
  // phones redraw a string only while it is moving
  const calm = window.matchMedia("(pointer: coarse)").matches;
  if (calm) glows.forEach((g) => { g.style.display = "none"; });

  const render = (st) => {
    const { s } = getView().title;
    const sway = reduced || calm
      ? 0
      : SWAY * s * (0.7 * Math.sin(time * st.sway.w1 + st.sway.p1) + 0.3 * Math.sin(time * st.sway.w2 + st.sway.p2));
    let d = "";
    let px = 0;
    let py = 0;
    for (let i = 0; i < N; i++) {
      const off = st.u[i] + sway * Math.sin((Math.PI * i) / (N - 1));
      const x = st.home[i][0] + st.normal[i][0] * off;
      const y = st.home[i][1] + st.normal[i][1] * off;
      if (i === 0) d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
      else d += `Q${px.toFixed(1)} ${py.toFixed(1)} ${((px + x) / 2).toFixed(1)} ${((py + y) / 2).toFixed(1)}`;
      if (i === N - 1) d += `L${x.toFixed(1)} ${y.toFixed(1)}`;
      px = x;
      py = y;
    }
    st.el.setAttribute("d", d);
    // the further it is stretched, the thinner it gets
    let pull = 0;
    for (let i = 0; i < N; i++) pull = Math.max(pull, Math.abs(st.u[i]));
    st.el.setAttribute("stroke-width", width * (1 - (1 - THINNEST) * Math.min(1, pull / DRAG_LIMIT)));
    // a glowing pulse travels away from the pluck point
    if (st.pulse.a > 0.01) {
      const seg = st.len * 0.1;
      st.glow.setAttribute("d", d);
      st.glow.style.opacity = st.pulse.a;
      st.glow.style.strokeDasharray = `${seg} ${st.len * 2}`;
      st.glow.style.strokeDashoffset = `${-(st.pulse.pos - seg / 2)}`;
    } else if (st.glow.style.opacity !== "0") {
      st.glow.style.opacity = "0";
    }
  };

  // where the string rests, and which way is sideways at each point of it
  const rest = (st, home) => {
    st.home = home;
    st.len = 0;
    st.normal = home.map((point, j) => {
      const a = home[Math.max(0, j - 1)];
      const b = home[Math.min(N - 1, j + 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      if (j) st.len += Math.hypot(point[0] - a[0], point[1] - a[1]);
      return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    });
    const end = home[N - 1];
    st.dot.setAttribute("cx", end[0]);
    st.dot.setAttribute("cy", end[1]);
  };

  const follow = (st, i) => {
    const pts = curve(i);
    st.hidden = !pts;
    st.el.style.display = st.dot.style.display = pts ? "" : "none";
    if (pts) rest(st, along(pts));
  };

  const layout = () => {
    const view = getView();
    width = Math.max(1.5, 3.3 * view.title.s);
    strings.forEach((st, i) => {
      if (curve) follow(st, i);
      else rest(st, along(pinned(set[i], view)));
      st.u.fill(0);
      st.v.fill(0);
      st.grab = null;
      st.prevD = null;
      st.dot.setAttribute("r", Math.max(3, 5 * view.title.s));
      st.glow.setAttribute("stroke-width", width * 2.6);
      if (!st.hidden && st.home.length) render(st);
    });
  };

  // nearest sample and the signed distance from the string there
  const probe = (st, x, y) => {
    let j = 0;
    let best = Infinity;
    for (let i = 0; i < N; i++) {
      const dd = (x - st.home[i][0]) ** 2 + (y - st.home[i][1]) ** 2;
      if (dd < best) { best = dd; j = i; }
    }
    const [nx, ny] = st.normal[j];
    const dx = x - st.home[j][0];
    const dy = y - st.home[j][1];
    const d = dx * nx + dy * ny;
    const along = dx * ny - dy * nx;
    return { j, d, near: Math.abs(along) < (st.len / (N - 1)) * 1.5 };
  };

  const shape = (st, amp, j) => {
    for (let i = 0; i < N; i++) {
      st.u[i] = i <= j ? (amp * i) / j : (amp * (N - 1 - i)) / (N - 1 - j);
      st.v[i] = 0;
    }
    st.awake = true;
  };

  const release = (st, amp, at) => {
    const j = clamp(at, 2, N - 3);
    shape(st, amp, j);
    st.grab = null;
    const strength = clamp(Math.abs(amp) / 50, 0.15, 1);
    pluckNote(st.note, 0.25 + strength * 0.75);
    const pos = (st.len * j) / (N - 1);
    gsap.killTweensOf(st.pulse);
    st.pulse.pos = pos;
    st.pulse.a = 0.5 + strength * 0.5;
    gsap.to(st.pulse, { pos: pos < st.len / 2 ? st.len : 0, duration: 1.1, ease: "power1.out" });
    gsap.to(st.pulse, { a: 0, duration: 0.6, delay: 0.55, ease: "power1.in" });
    onPluck?.(st.home[j][0], st.home[j][1]);
  };

  const step = (st, dt) => {
    if (!st.awake || st.grab) return;
    const { u, v } = st;
    const c = 2 * (N - 1) * FREQUENCY; // samples per second
    const sub = Math.max(1, Math.ceil((dt * c) / 0.7));
    const h = dt / sub;
    for (let k = 0; k < sub; k++) {
      for (let i = 1; i < N - 1; i++) v[i] += (c * c * (u[i - 1] - 2 * u[i] + u[i + 1]) - DAMPING * v[i]) * h;
      for (let i = 1; i < N - 1; i++) u[i] += v[i] * h;
    }
    let energy = 0;
    for (let i = 0; i < N; i++) energy = Math.max(energy, Math.abs(u[i]), Math.abs(v[i]) * 0.01);
    if (energy < 0.05) {
      u.fill(0);
      v.fill(0);
      st.awake = false;
    }
  };

  // strings only play while the hero is at the top, before they fade away
  const playable = () => window.scrollY < window.innerHeight * 0.08;

  const locate = (e) => {
    const r = svg.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top, r];
  };

  window.addEventListener("pointermove", (e) => {
    const [x, y, r] = locate(e);
    const now = performance.now();
    const dt = Math.max(8, now - pointer.t);
    pointer.speed = (Math.hypot(x - pointer.x, y - pointer.y) / dt) * 1000;
    Object.assign(pointer, {
      x, y, t: now,
      mouse: e.pointerType === "mouse",
      inside: x >= 0 && y >= 0 && x <= r.width && y <= r.height,
    });
  }, { signal });
  document.documentElement.addEventListener("pointerleave", () => { pointer.inside = false; }, { signal });

  // a mouse press takes hold of a string to drag it; touch screens have no hover, so a tap plucks
  window.addEventListener("pointerdown", (e) => {
    if (e.button > 0 || !playable() || e.target.closest("a, button, [data-flower], [data-letter]")) return;
    const [x, y] = locate(e);
    if (e.pointerType === "mouse") {
      let best = null;
      for (const st of strings) {
        const hit = probe(st, x, y);
        if (hit.near && Math.abs(hit.d) < GRAB && (!best || Math.abs(hit.d) < Math.abs(best.hit.d))) best = { st, hit };
      }
      if (best) best.st.grab = { j: clamp(best.hit.j, 2, N - 3), held: true };
      return;
    }
    for (const st of strings) {
      const hit = probe(st, x, y);
      if (hit.near && Math.abs(hit.d) < TAP) release(st, hit.d >= 0 ? 12 : -12, hit.j);
    }
  }, { signal });

  const drop = () => {
    for (const st of strings) if (st.grab?.held) release(st, st.u[st.grab.j], st.grab.j);
  };
  window.addEventListener("pointerup", drop, { signal });
  window.addEventListener("pointercancel", drop, { signal });

  const tick = (t, deltaMs) => {
    time = t;
    const dt = Math.min(deltaMs / 1000, 0.05);
    const live = pointer.inside && pointer.mouse && playable();
    // a soft wobble on one string now and then
    if (!reduced && t > nextWobble) {
      nextWobble = t + WOBBLE_EVERY;
      const st = strings[Math.floor(Math.random() * strings.length)];
      if (!st.awake && !st.grab) {
        for (let i = 1; i < N - 1; i++) st.v[i] = WOBBLE_KICK * Math.sin((Math.PI * i) / (N - 1));
        st.awake = true;
      }
    }
    frame++;
    for (const [i, st] of strings.entries()) {
      // to spare a phone, a string at rest follows the logo at half rate, and not once scrolled away
      if (curve && calm && !st.awake && !st.grab && st.pulse.a <= 0.01 &&
          (frame % 2 || window.scrollY > window.innerHeight * 0.3)) continue;
      if (curve) follow(st, i);
      if (st.hidden) continue;
      if (st.grab?.held) {
        const [x, y] = st.home[st.grab.j];
        const [nx, ny] = st.normal[st.grab.j];
        const pull = (pointer.x - x) * nx + (pointer.y - y) * ny;
        if (Math.abs(pull) > DRAG_LIMIT || !pointer.inside) release(st, clamp(pull, -DRAG_LIMIT, DRAG_LIMIT), st.grab.j);
        else shape(st, pull, st.grab.j);
      } else if (live) {
        const hit = probe(st, pointer.x, pointer.y);
        // crossing from one side to the other catches the string
        if (!st.grab && hit.near && st.prevD !== null && (!curve || performance.now() - pointer.t < 120) && Math.sign(hit.d) !== Math.sign(st.prevD) &&
            Math.abs(st.prevD) < 260 && hit.j > 1 && hit.j < N - 2) {
          st.grab = { j: hit.j };
        }
        if (st.grab) {
          const maxPull = Math.min(SWEEP_LIMIT, MAX_PULL + pointer.speed * SPEED_PULL);
          st.grab.j = clamp(hit.j, 2, N - 3);
          const resting = performance.now() - pointer.t > 350;
          if (!hit.near || Math.abs(hit.d) > maxPull || resting) release(st, clamp(hit.d, -maxPull, maxPull), st.grab.j);
          else shape(st, hit.d, st.grab.j);
        }
        st.prevD = hit.near ? hit.d : null;
      } else {
        if (st.grab) release(st, st.u[st.grab.j], st.grab.j);
        st.prevD = null;
      }
      const moving = st.awake || st.grab || st.pulse.a > 0.01;
      step(st, dt);
      if (curve || !calm || moving) render(st);
    }
  };
  gsap.ticker.add(tick);

  return {
    layout,
    // a silent shake, for the drop-in and for slack coming back
    pluck: (i, amp) => {
      const st = strings[i];
      if (!reduced && !st.hidden && !st.grab) shape(st, amp, Math.round(N * 0.55));
    },
    // how far the string in hand is pulled aside, so the logo can lean with it
    tug: () => {
      const st = strings.find((s) => s.grab);
      if (!st) return { x: 0, y: 0 };
      const [nx, ny] = st.normal[st.grab.j];
      return { x: nx * st.u[st.grab.j], y: ny * st.u[st.grab.j] };
    },
    destroy: () => {
      gsap.ticker.remove(tick);
      strings.forEach((st) => gsap.killTweensOf(st.pulse));
    },
  };
}
