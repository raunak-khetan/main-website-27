import { gsap } from "gsap";

// the opening shared by desktop and phone: a circle of warm light, then the strings drop in

const clamp = gsap.utils.clamp(0, 1);
const smooth = (t) => t * t * (3 - 2 * t);

// opens a circle centred on (x, y) in the dark sheet, then removes the sheet
export function openLight(veil, x, y) {
  const at = { k: 0 };
  const far = Math.hypot(window.innerWidth, window.innerHeight);
  return gsap.to(at, {
    k: 1,
    duration: 1.05,
    ease: "none",
    onUpdate: () => {
      const r = far * smooth(at.k);
      veil.style.background = `radial-gradient(circle at ${x}px ${y}px, transparent ${r * 0.86}px, #ffd97a ${r * 0.93 + 1}px, #0b0214 ${r + 30}px)`;
    },
    onComplete: () => { veil.style.display = "none"; },
  });
}

// how far string `i` has reached `since` seconds after the opening: overshoot, snap back, settle
export function dropReach(since, i) {
  const d = clamp((since - 0.15 - i * 0.11) / 0.95);
  const bounce = d <= 0 || d >= 1 ? 0 : 0.16 * Math.sin(d * Math.PI * 3) * (1 - d);
  return { reach: (1 - (1 - d) ** 3) * (1 + bounce), done: d >= 1 };
}

// resolves once the main artwork is ready, but never holds the visitor for long
export const whenReady = (images) =>
  Promise.race([
    Promise.all(images.map((img) => img.decode().catch(() => {}))),
    new Promise((done) => setTimeout(done, 1500)),
  ]);
