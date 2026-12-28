import { useEffect, useRef } from "react";
import { createGestures } from "./gestures";
import { IMG } from "./data";
import { createDust, createRibbon } from "./effects";
import { createMotion } from "./motion";
import SoundButton from "./sound-button";
import { createStrings } from "./strings";

// Positions come from the Figma frame "Mobile / Hero / 1 Arrival" (402 x 874).
const W = 402;
const H = 874;
const SUN_Y = 372;
const SRC = `${IMG}/mobile`;

const STRINGS = [
  { note: 0, edge: "corner", p: [0, 0, -24, 122, 79, 173, 53, 214] },
  { note: 1, edge: "top", p: [68, 0, 150, 77, 39, 186, 123, 195] },
  { note: 2, edge: "left", p: [0, 262, 22, 289, 23, 244, 42, 255] },
  { note: 5, edge: "corner", p: [402, 0, 426, 122, 323, 173, 349, 214] },
  { note: 4, edge: "top", p: [334, 0, 252, 87, 363, 183, 279, 195] },
  { note: 3, edge: "right", p: [402, 262, 380, 272, 379, 253, 360, 255] },
];

// --t sizes the title group and --b the scenery; both shrink on short screens
const SIZES = { containerType: "size" };
const VARS = { "--t": "min(100cqw, 50.25cqh)", "--b": "min(100cqw, 49cqh)" };
const unit = (v, n) => `calc(var(${v}) * ${n / W})`;

function Art({ name, className = "", ...props }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`${SRC}/${name}`} alt="" draggable={false} className={className} {...props} />;
}

// on short screens the scenery is narrower than the screen, so its cut edges fade out
// only screens wider than 1:2 need it, and a mask is costly to redraw, so taller phones skip it
const SOFT = "[@media(min-aspect-ratio:1/2)]:[mask-image:linear-gradient(90deg,transparent,#000_calc(100cqw-var(--b)),#000_calc(100%-100cqw+var(--b)),transparent)]";

// a box in design units, centred on the screen and measured up from the bottom
const bottomBox = (x, y, w, h) => ({
  position: "absolute",
  left: `calc(50% - var(--b) / 2 + var(--b) * ${x / W})`,
  bottom: unit("--b", H - y - h),
  width: unit("--b", w),
  height: unit("--b", h),
});

// shows one part of a full-screen layer inside a box of that size
const part = (x, y, w, h) => ({
  position: "absolute",
  left: `${(-x / w) * 100}%`,
  top: `${(-y / h) * 100}%`,
  width: `${(W / w) * 100}%`,
  height: `${(H / h) * 100}%`,
  maxWidth: "none",
});

// the logo, placed as in Figma, in title units
const at = (x, y, w, h) => ({ position: "absolute", left: unit("--t", x), top: unit("--t", y), width: unit("--t", w), height: unit("--t", h) });

function Logo() {
  return (
    <div data-pop className="absolute inset-0 motion-safe:opacity-0">
      <Art name="logo/back.svg" fetchPriority="high" style={at(32, 166.23, 337.7, 164.3)} />
      <Art name="logo/letters.svg" fetchPriority="high" style={at(45.5, 214.8, 316.2, 81.3)} />
      <Art name="logo/waves.svg" fetchPriority="high" style={at(132.5, 174.9, 141.8, 146.6)} />
      <div style={at(49, 216.7, 80.5, 24.6)} className="flex items-center justify-center">
        <Art name="logo/iit.svg" className="flex-none rotate-[-4.66deg] scale-y-97 skew-x-[-13.27deg]" style={{ width: unit("--t", 78), height: unit("--t", 26), marginTop: unit("--t", -7.5) }} />
      </div>
      <div style={at(269.2, 198.5, 83, 58.1)} className="flex items-center justify-center">
        <Art name="logo/date.svg" className="flex-none rotate-[28.06deg] scale-y-98 skew-x-[11.92deg]" style={{ width: unit("--t", 88.7), height: unit("--t", 24), marginTop: unit("--t", -7) }} />
      </div>
    </div>
  );
}

const FILL = "pointer-events-none absolute inset-0 h-full w-full";

export default function MobileHero() {
  const root = useRef(null);
  const strings = useRef(null);
  const ribbon = useRef(null);
  const dust = useRef(null);

  useEffect(() => {
    const hero = root.current;
    const abort = new AbortController();
    const { signal } = abort;
    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      /[?&]motion=reduced\b/.test(window.location.search);

    // matches --t, so the strings stay tied to the logo
    const measure = () => {
      const vw = hero.clientWidth;
      const vh = hero.clientHeight;
      const s = Math.min(vw, vh * 0.5025) / W;
      return { vw, vh, s, title: { s, ox: (vw - W * s) / 2, oy: 0 } };
    };
    let view = measure();
    const getView = () => view;

    const ribbonFx = createRibbon(ribbon.current, { reduced, signal, src: `${SRC}/ribbons.webp`, W, H: 254, top: 20 });
    const dustFx = reduced ? null : createDust(dust.current, hero, { signal });
    const stringFx = createStrings(strings.current, getView, { reduced, signal, onPluck: dustFx?.burst, set: STRINGS });
    stringFx.layout();
    const motion = createMotion(hero, getView, { reduced, signal, sunAt: () => `50% ${SUN_Y * view.s}px` });
    createGestures(hero, { canvas: dust.current, dust: dustFx, motion, signal });

    const observer = new ResizeObserver(() => {
      if (hero.clientWidth === view.vw && hero.clientHeight === view.vh) return;
      view = measure();
      stringFx.layout();
      motion.resize();
    });
    observer.observe(hero);

    return () => {
      abort.abort();
      observer.disconnect();
      motion.destroy();
      stringFx.destroy();
      ribbonFx.destroy();
      dustFx?.destroy();
    };
  }, []);

  const rays = 1150;
  const sun = (size) => ({ ...at(W / 2 - size / 2, SUN_Y - size / 2, size, size) });
  const centred = { position: "absolute", top: 0, left: "calc(50% - var(--t) / 2)", width: "var(--t)" };

  return (
    <section ref={root} aria-label="Alcheringa 2027" style={SIZES} className="relative h-lvh w-full touch-pan-y select-none overflow-hidden bg-[#140c2c]">
      <div className="absolute inset-0" style={VARS}>
        {/* sky and sun */}
        <div data-camera className="pointer-events-none absolute inset-0">
          <Art name="sky-cap.webp" className="absolute inset-x-0 top-0 w-full" />
          <Art name="sky.webp" fetchPriority="high" className={`${FILL} object-cover`} />
          <div style={centred}>
            <div style={sun(rays)}>
              <Art name="rays.webp" data-rays className={`${FILL} will-change-transform`} />
            </div>
            <div data-bloom style={sun(420)} className="bg-[radial-gradient(closest-side,rgba(255,240,190,.75),rgba(255,214,110,.35)_45%,transparent)]" />
          </div>
        </div>

        <div data-fly="down" className="pointer-events-none absolute inset-0">
          <div data-drift className="absolute -inset-x-2 inset-y-0">
            <Art name="dunes.webp" className={`${FILL} object-cover object-bottom`} />
          </div>
        </div>
        <Art name="shade.webp" className={FILL} />

        {/* character, ribbons, wings */}
        <div data-fly="land" className="pointer-events-none absolute inset-0">
          <div data-breathe className="absolute inset-0">
            <div style={bottomBox(0, 437, W, 437)} className={`overflow-hidden ${SOFT}`}>
              <Art name="character.webp" fetchPriority="high" style={part(0, 437, W, 437)} />
            </div>
          </div>
          {/* one canvas across the whole width, so the ribbons reach both edges */}
          <canvas ref={ribbon} aria-hidden="true" className="absolute inset-x-0 bottom-0 w-full" style={{ height: unit("--b", 270.2), marginBottom: unit("--b", -8.1) }} />
          <div data-breathe className="absolute inset-0">
            <div data-wings style={bottomBox(0, 540, W, 200)} className={`pointer-events-auto [perspective:900px] ${SOFT}`}>
              <Art name="wings.webp" fetchPriority="high" data-wing="left" style={{ ...part(0, 540, W, 200), clipPath: "inset(0 50% 0 0)" }} />
              <Art name="wings.webp" data-wing="right" style={{ ...part(0, 540, W, 200), clipPath: "inset(0 0 0 50%)" }} />
            </div>
          </div>
        </div>
        <svg ref={strings} data-strings aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" fill="none">
          {STRINGS.map((_, i) => <path key={i} data-line stroke="#ffe6b0" strokeLinecap="round" />)}
          {STRINGS.map((_, i) => <path key={i} data-glow stroke="#fff4c2" strokeLinecap="round" className="blur-[3px]" style={{ opacity: 0 }} />)}
          {STRINGS.map((_, i) => <circle key={i} fill="#ffba44" />)}
        </svg>

        {/* logo and welcome line */}
        <div data-title className="pointer-events-none absolute inset-0">
          <div style={centred}>
            <h1 aria-label="Alcheringa, IIT Guwahati, 4 to 7 February 2027">
              <span data-letter aria-hidden="true" className="pointer-events-auto block" style={at(32, 166, 338, 165)}>
                <span className="absolute block" style={at(-32, -166, W, 400)}>
                  <Logo />
                </span>
              </span>
            </h1>
            <p
              className="text-center font-medium text-[#fff1d6]"
              style={{ ...at(46, 349, 310, 41), fontSize: unit("--t", 15), lineHeight: unit("--t", 20.25), letterSpacing: unit("--t", 0.67) }}
            >
              Welcome to Northeast India&rsquo;s largest cultural fest
            </p>
          </div>
        </div>

        {/* flowers hug the sides */}
        {["left", "right"].map((side) => (
          <div key={side} data-fly={side} className="pointer-events-none absolute inset-0">
            <div data-slide={side} className="absolute inset-0">
              <div
                data-sway
                className="absolute bottom-0 overflow-hidden"
                style={{ [side]: 0, width: unit("--b", 140), height: unit("--b", 290) }}
              >
                <Art name="flowers.webp" style={part(side === "left" ? 0 : W - 140, H - 290, 140, 290)} />
              </div>
            </div>
          </div>
        ))}
        <Art name="bottom-fade.webp" className={FILL} />

        {/* swipe hint and button */}
        <div data-fly="land" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-x-0 flex flex-col items-center gap-1.5 opacity-90" style={{ bottom: `calc(${unit("--b", 128)} + 100lvh - 100svh)` }}>
            <span className="relative block rounded-xl border-2 border-[#fff1d6]" style={{ width: unit("--b", 26), height: unit("--b", 38) }}>
              <span className="absolute left-1/2 top-1/2 h-2 w-1 -translate-x-1/2 rounded-sm bg-[#fff1d6] motion-safe:animate-bounce" />
            </span>
            <span className="font-medium text-[#fff1d6]" style={{ fontSize: unit("--b", 12), letterSpacing: unit("--b", 2.16) }}>Swipe up</span>
          </div>
          <a
            href="#cards"
            className="pointer-events-auto absolute left-1/2 flex -translate-x-1/2 items-center justify-center bg-[#ecdb5d] font-medium text-[#370556] drop-shadow-[0_18px_20px_#00001e80]"
            style={{ bottom: `calc(${unit("--b", 54)} + 100lvh - 100svh)`, width: unit("--b", 235), height: unit("--b", 56), fontSize: unit("--b", 18) }}
          >
            Get Your Cards
          </a>
        </div>

        <canvas ref={dust} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
        <SoundButton />
        <div data-sunlight className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,#fffbe6,#ffe9a0_35%,rgba(255,214,120,.55)_70%,rgba(255,200,90,.25))] opacity-0" />
        <div data-pale className="pointer-events-none absolute inset-0 bg-[#f7e562] opacity-0" />
      </div>
    </section>
  );
}
