import { gsap } from "gsap";
import { IMG } from "./data";

const DUST_LINGER = 6; // s the dust keeps falling from a resting pointer
const COLORS = ["#fff1cf", "#ffe08a", "#fccb4e"];

// fine cream and gold dust that trails the cursor and drifts down (hero only)
export function createDust(canvas, hero, { signal }) {
  const ctx = canvas.getContext("2d");
  let parts = [];
  let pointer = null;
  let movedAt = -99;
  let time = 0;
  let carry = 0;
  let dirty = false;

  const resize = () => {
    // one pixel per CSS pixel is enough for dust, and far less work on a phone
    const dpr = window.matchMedia("(pointer: coarse)").matches ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const spawn = (x, y, n) => {
    for (let i = 0; i < n && parts.length < 260; i++) {
      parts.push({
        x: x + (Math.random() - 0.5) * 12,
        y: y + (Math.random() - 0.5) * 12,
        vx: (Math.random() - 0.5) * 26,
        vy: 8 + Math.random() * 26,
        r: 0.6 + Math.random() * 1.5,
        life: 0,
        max: 0.8 + Math.random() * 1.1,
        c: COLORS[(Math.random() * COLORS.length) | 0],
      });
    }
  };

  hero.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    const next = { x: e.clientX - r.left, y: e.clientY - r.top };
    const dist = pointer ? Math.hypot(next.x - pointer.x, next.y - pointer.y) : 0;
    pointer = next;
    movedAt = time;
    spawn(next.x, next.y, Math.min(4, 1 + Math.floor(dist / 14)));
  }, { signal });
  hero.addEventListener("pointerleave", () => { pointer = null; }, { signal });

  const tick = (t, deltaMs) => {
    time = t;
    const dt = Math.min(deltaMs / 1000, 0.05);
    if (pointer && t - movedAt > 0.15 && t - movedAt < DUST_LINGER) {
      carry += dt * 9;
      while (carry > 1) { carry -= 1; spawn(pointer.x, pointer.y, 1); }
    }
    if (!parts.length && !dirty) return;
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    parts = parts.filter((p) => (p.life += dt) < p.max);
    for (const p of parts) {
      p.vy += 14 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      ctx.globalAlpha = (1 - p.life / p.max) * (0.75 + 0.25 * Math.sin(p.life * 18));
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    dirty = parts.length > 0;
  };

  resize();
  window.addEventListener("resize", resize, { signal });
  gsap.ticker.add(tick);
  return { burst: (x, y, n = 6) => spawn(x, y, n), destroy: () => gsap.ticker.remove(tick) };
}

// the ribbon is one picture drawn in thin slices, so a wave can travel through it
export function createRibbon(canvas, { reduced, signal, src = `${IMG}/ribbon-waves.webp`, W = 1440, H = 305, top = 70 }) {
  const ctx = canvas.getContext("2d");
  const img = new Image();
  const PAD = 16; // head room for the wave
  const SLICE = 6;
  let ripples = [];
  let time = 0;
  let last = 0;

  canvas.width = W;
  canvas.height = H + PAD * 2;

  const draw = () => {
    if (!img.complete || !img.naturalWidth) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k = img.naturalWidth / W;
    for (let x = 0; x < W; x += SLICE) {
      let dy = 0;
      for (const r of ripples) {
        const age = time - r.t;
        const d = Math.abs(x - r.x);
        if (d > age * 700) continue;
        dy += Math.sin(d * 0.04 - age * 13) * 9 * Math.exp(-age * 2.6) * Math.exp(-d / 240);
      }
      ctx.drawImage(img, x * k, 0, SLICE * k, img.naturalHeight, x, PAD + Math.max(-PAD, Math.min(PAD, dy)), SLICE, H);
    }
  };

  img.onload = draw;
  img.src = src;

  const touch = (e) => {
    if (reduced || time - last < 0.16) return;
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    const y = ((e.clientY - r.top) / r.height) * (H + PAD * 2);
    // the artwork only fills the lower part of its box, and the middle is behind the character
    if (x < 0 || x > W || y < top || y > H) return;
    last = time;
    ripples.push({ x, t: time });
  };
  window.addEventListener("pointermove", touch, { signal });
  window.addEventListener("pointerdown", touch, { signal });

  let moving = false;
  const tick = (t) => {
    time = t;
    ripples = ripples.filter((r) => t - r.t < 1.8);
    if (!ripples.length && !moving) return;
    moving = ripples.length > 0;
    draw();
  };
  gsap.ticker.add(tick);
  return { destroy: () => gsap.ticker.remove(tick) };
}
