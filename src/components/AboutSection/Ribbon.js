/*
  RIBBON: the red ribbon that loops around the photo, and the buds and small flowers on it.
    1. Shapes and buds   where the ribbon goes and what grows on it
    2. Animation         draws it as you scroll, and keeps it waving gently all the time
*/

import gsap from "gsap";
import { COLORS, MEDIA } from "./config";
import { Artwork } from "./flowers";

/* ============================ 1. SHAPES AND BUDS ============================ */

// The ribbon passes through these points: [x, y].
// stops = which point its end has reached at: start, paragraph landed, before it leaves, purple cover, video open.
// buds  = [kind, point it sits on (4.5 = halfway between 4 and 5), size in vw, turn in degrees]
const SHAPES = [
  {
    // Desktop: 1440 = screen width, the same as the Figma frame
    id: "desktop",
    className: "hidden md:block",
    size: 1440,
    width: 24, // thickness
    pixel: 6, // size of the loose squares at the end
    wave: 6, // how much it waves
    points: [
      [-90, 134], [40, 131], [128, 111], [235, 116], [300, 160], [352, 212], [388, 280], [425, 370], [466, 450],
      [488, 520], [482, 585], [445, 630], [380, 652], [290, 652], [195, 635], [110, 590], [58, 520], [46, 445],
      [72, 378], [140, 335], [235, 316], [335, 318], [435, 340], [530, 385], [615, 450], [690, 525], [765, 585],
      [855, 622], [955, 618], [1045, 590], [1130, 598], [1195, 645], [1262, 715], [1330, 785], [1384, 855],
      [1408, 925], [1410, 995],
    ],
    stops: [3.2, 16.5, 21, 31, 36],
    buds: [
      ["budLeft", 10.1, 5.4, 24],
      ["pink", 12.1, 4, 0],
      ["salmon", 26, 3.6, 0],
      ["budRight", 27.6, 5, -14],
      ["pink", 30.2, 3.4, 0],
      ["budLeft", 34.4, 4.4, 28],
    ],
  },
  {
    // Phone: 100 = screen width
    id: "phone",
    className: "md:hidden",
    size: 100,
    width: 3.4,
    pixel: 0.9,
    wave: 0.7,
    points: [
      [-10, 7], [10, 5], [34, 6], [54, 12], [66, 24], [71, 40], [76, 60], [80, 80], [76, 93], [62, 97.5], [44, 97],
      [26, 97.5], [10, 95], [2.5, 84], [3, 68], [14, 57], [36, 54], [62, 58], [84, 70], [97, 88], [98, 112], [88, 136],
      [66, 148], [40, 152], [16, 160], [10, 174], [28, 186], [58, 186], [84, 180], [110, 178],
    ],
    stops: [2.4, 13, 17, 23, 29],
    buds: [
      ["budLeft", 8.6, 11, 24],
      ["pink", 11, 8, 0],
      ["budRight", 21.6, 11, -14],
      ["salmon", 23.6, 8, 0],
      ["budLeft", 24.6, 10, 20],
    ],
  },
];

// The loose squares at the torn end: [distance ahead, sideways], counted in squares
const PIXELS = [[0, -2], [0, -1], [0, 1], [1, -2], [1, 0], [1, 2], [2, 1], [3, -1], [3, 0], [4, 1], [5, -1], [6, 1]];

export function Ribbon() {
  return SHAPES.map(({ id, className, size, width, pixel, buds }) => (
    <div key={id} data-a="ribbon" data-shape={id} className={`absolute left-0 top-0 w-full ${className}`}>
      <svg viewBox={`0 0 ${size} ${size / 2}`} fill="none" aria-hidden className="absolute left-0 top-0 w-full overflow-visible">
        <path stroke={COLORS.ribbon} strokeWidth={width} strokeLinejoin="round" />
        <g fill={COLORS.ribbon}>
          {PIXELS.map(([ahead, side], i) => (
            <rect key={i} x={ahead * pixel - 0.1} y={(side - 0.5) * pixel} width={pixel} height={pixel} />
          ))}
        </g>
      </svg>
      {buds.map(([kind, at, bud, turn], i) => (
        // Outer box: follows the ribbon. Inner box: opens when the ribbon's end passes
        <div key={i} data-bud={at} className="absolute left-0 top-0 will-change-transform">
          <div className="scale-0" style={{ width: `${bud}vw`, marginLeft: `${-bud / 2}vw`, marginTop: `${-bud / 2}vw` }}>
            <div style={{ transform: `rotate(${turn}deg)` }}>
              <Artwork name="on-ribbon" src={MEDIA[ART[kind]]} kind={kind} />
            </div>
          </div>
        </div>
      ))}
    </div>
  ));
}

// Which image each kind uses. The names are in config.js
const ART = { budLeft: "budLeft", budRight: "budRight", pink: "flowerPink", salmon: "flowerSalmon" };

/* ============================ 2. ANIMATION ============================ */

const STEPS = 10; // small steps between two points. More = smoother curve

export function createRibbonEffect({ all, state, reduced }) {
  const ribbons = all("ribbon").map((el) => {
    const shape = SHAPES.find(({ id }) => id === el.dataset.shape);
    return {
      el,
      shape,
      curve: makeCurve(shape.points),
      path: el.querySelector("path"),
      squares: el.querySelector("g"),
      pixels: Array.from(el.querySelectorAll("rect")),
      buds: Array.from(el.querySelectorAll("[data-bud]")).map((box) => ({
        box,
        inner: box.firstElementChild,
        at: Number(box.dataset.bud),
        open: false,
      })),
    };
  });
  ribbons.forEach(({ buds }) => buds.forEach(({ inner }) => gsap.set(inner, { scale: 0, rotation: -60 })));

  // A point on the ribbon, moved a little sideways by the wave
  const pointAt = ({ curve, shape }, u, time) => {
    const at = gsap.utils.clamp(0, curve.length - 1.001, u * STEPS);
    const i = Math.floor(at);
    const f = at - i;
    const [ax, ay, nx, ny] = curve[i];
    const [bx, by] = curve[i + 1];
    const wave = reduced ? 0 : shape.wave * Math.sin(u * 0.8 - time * 1.3);
    return [ax + (bx - ax) * f + nx * wave, ay + (by - ay) * f + ny * wave];
  };

  return {
    update(time) {
      ribbons.forEach((r) => {
        if (!r.el.offsetWidth) return; // the other screen size
        const { stops, size } = r.shape;

        // state.ribbon counts 0, 1, 2, 3, 4 through the "stops" above
        const step = Math.min(Math.floor(state.ribbon), stops.length - 2);
        const end = (stops[step] + (stops[step + 1] - stops[step]) * (state.ribbon - step)) * state.intro;

        let d = "";
        for (let u = 0; u < end; u += 1 / STEPS) {
          const [x, y] = pointAt(r, u, time);
          d += `${d ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
        }
        const tip = pointAt(r, end, time);
        const before = pointAt(r, Math.max(0, end - 0.12), time);
        if (d) d += `L${tip[0].toFixed(1)} ${tip[1].toFixed(1)}`;
        r.path.setAttribute("d", d);

        // The loose squares sit on the end and flicker
        const angle = (Math.atan2(tip[1] - before[1], tip[0] - before[0]) * 180) / Math.PI;
        r.squares.setAttribute("transform", `translate(${tip[0]} ${tip[1]}) rotate(${angle})`);
        r.squares.setAttribute("opacity", end > 0.6 ? "1" : "0");
        r.pixels.forEach((pixel, i) => {
          const on = reduced || i < 3 || Math.sin(time * 5 + i * 2.4) > -0.55;
          if (pixel.on !== on) pixel.setAttribute("opacity", (pixel.on = on) ? "1" : "0");
        });

        // Buds ride on the ribbon, and open when its end has passed them
        const unit = r.el.offsetWidth / size;
        r.buds.forEach((bud, i) => {
          const [x, y] = pointAt(r, bud.at, time);
          const sway = reduced ? 0 : 5 * Math.sin(time * 1.1 + i * 1.9);
          bud.box.style.transform = `translate3d(${x * unit}px, ${y * unit}px, 0) rotate(${sway}deg)`;
          const open = end > bud.at + 0.25;
          if (open === bud.open) return;
          bud.open = open;
          gsap.to(bud.inner, {
            scale: open ? 1 : 0,
            rotation: open ? 0 : -60,
            duration: open ? 0.8 : 0.3,
            ease: open ? "back.out(1.9)" : "power2.in",
            overwrite: true,
          });
        });
      });
    },
    destroy() {
      ribbons.forEach(({ buds }) => buds.forEach(({ inner }) => {
        gsap.killTweensOf(inner);
        gsap.set(inner, { clearProps: "transform,translate,rotate,scale" }); // keep the size
      }));
    },
  };
}

// Turns the points into a smooth curve. Each entry is [x, y, sideways x, sideways y]
function makeCurve(points) {
  const curve = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    for (let s = 0; s < STEPS; s += 1) {
      const t = s / STEPS;
      const at = (k) =>
        0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t);
      curve.push([at(0), at(1)]);
    }
  }
  curve.push([...points[points.length - 1]]);
  return curve.map(([x, y], i) => {
    const a = curve[Math.max(0, i - 1)];
    const b = curve[Math.min(curve.length - 1, i + 1)];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [x, y, -(b[1] - a[1]) / length, (b[0] - a[0]) / length];
  });
}