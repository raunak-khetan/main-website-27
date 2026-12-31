import { gsap } from "gsap";
import { useEffect, useRef } from "react";
import { createGestures } from "./gestures";
import { IMG } from "./data";
import { createDust, createRibbon } from "./effects";
import { createMotion } from "./motion";
import Logo from "./logo";
import Navbar from "../../layout/navbar";
import { dropReach, openLight, whenReady } from "./reveal";
import SoundButton from "./sound-button";
import { createStrings, pinned } from "./strings";

// Positions come from the Figma frame "Mobile / Hero / 1 Arrival" (402 x 874).
const W = 402;
const H = 874;
const SUN_Y = 372;
const LOGO_BOX = { x: 32, y: 166, w: 338, h: 169.7 };

const STRINGS = [
  { note: 0, edge: "corner", p: [0, 0, -24, 122, 79, 173, 45, 227] },
  { note: 1, edge: "top", p: [68, 0, 150, 77, 39, 186, 119, 204] },
  { note: 2, edge: "left", p: [0, 262, 22, 289, 23, 244, 45, 253] },
  { note: 5, edge: "corner", p: [402, 0, 426, 122, 323, 173, 357, 227] },
  { note: 4, edge: "top", p: [334, 0, 252, 87, 363, 183, 283, 204] },
  { note: 3, edge: "right", p: [402, 262, 380, 272, 379, 253, 357, 253] },
];

// --t sizes the title group and --b the scenery; both shrink on short screens
const SIZES = { containerType: "size" };
const VARS = { "--t": "min(100cqw, 50.25cqh)", "--b": "min(100cqw, 49cqh)" };
const unit = (v, n) => `calc(var(${v}) * ${n / W})`;

function Art({ name, className = "", ...props }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`${IMG}/${name}`} alt="" draggable={false} className={`max-w-none select-none ${className}`} {...props} />;
}

// a box in design units, centred on the screen and measured up from the bottom
const bottomBox = (x, y, w, h) => ({
  position: "absolute",
  left: `calc(50% - var(--b) / 2 + var(--b) * ${x / W})`,
  bottom: unit("--b", H - y - h),
  width: unit("--b", w),
  height: unit("--b", h),
});

// a box in title units
const at = (x, y, w, h) => ({ position: "absolute", left: unit("--t", x), top: unit("--t", y), width: unit("--t", w), height: unit("--t", h) });

// the character, with the wings at the same size and place on it as on desktop
const LADY = { x: 26, y: 470, w: 350, h: 339 };
const WINGS = { x: -1, y: 548, w: 404, h: 127 };

// each ribbon reaches in from its edge; the canvas keeps head room for the wave
const RIBBON = { y: 618, w: 300, h: 137 };
const PAD = (16 * RIBBON.w) / 725;

// one side's flowers in a 140 x 290 corner, back to front: [art, x, y, w, h]; the right side mirrors it
const CLUSTER = [
  ["f4", -34, 38, 100, 116],
  ["f2", 6, 128, 62, 60],
  ["f1", -52, 148, 150, 172],
  ["f5", 48, 196, 72, 71],
  ["f3", 14, 224, 112, 87],
  ["f6", 88, 262, 52, 31],
];

const FILL = "pointer-events-none absolute inset-0 h-full w-full";

export default function MobileHero() {
  const root = useRef(null);
  const strings = useRef(null);
  const ribbons = useRef([]);
  const nav = useRef(null);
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

    const ribbonFx = ["left", "right"].map((side, i) =>
      createRibbon(ribbons.current[i], { reduced, signal, src: `${IMG}/ribbon-${side}.webp`, W: 725, H: 330, top: 0 }));
    // the small logo appears in the nav once the big one has left, and the nav darkens on yellow
    const onScroll = () => {
      nav.current.dataset.logo = window.scrollY > hero.clientHeight * 0.6 ? "on" : "off";
      nav.current.dataset.tone = window.scrollY > hero.clientHeight * 1.1 ? "light" : "dark";
    };
    window.addEventListener("scroll", onScroll, { passive: true, signal });
    onScroll();
    const dustFx = reduced ? null : createDust(dust.current, hero, { signal });
    // the logo bobs from its strings, which drop in after the light has opened
    const logo = hero.querySelector("[data-bob]");
    const veil = hero.querySelector("[data-veil]");
    const landed = STRINGS.map(() => false);
    let openAt = null;
    let bob = 0;
    const curve = (i) => {
      const [start, c1, c2, end] = pinned(STRINGS[i], view);
      let reach = 1;
      if (!reduced) {
        const drop = dropReach(openAt === null ? 0 : gsap.ticker.time - openAt, i);
        reach = drop.reach;
        if (drop.done && !landed[i]) {
          landed[i] = true;
          stringFx.pluck(i, i < 3 ? 6 : -6);
        }
      }
      if (reach <= 0.001) return null;
      const from = (point, dy = 0) => [start[0] + (point[0] - start[0]) * reach, start[1] + (point[1] + dy - start[1]) * reach];
      return [start, from(c1), from(c2, bob), from(end, bob)];
    };
    const sway = (t) => {
      if (window.scrollY > hero.clientHeight * 0.3) return;
      bob = (Math.sin(t * 1.25) * 2.6 + Math.sin(t * 2.1 + 1) * 0.9) * view.s;
      logo.style.transform = `translateY(${bob}px) rotate(${Math.sin(t * 0.8) * 0.35}deg)`;
    };
    // added before the strings, so they read this frame's bob
    if (!reduced) gsap.ticker.add(sway);
    const stringFx = createStrings(strings.current, getView, { reduced, signal, onPluck: dustFx?.burst, set: STRINGS, curve });
    stringFx.layout();
    let light = null;
    if (reduced) veil.style.display = "none";
    else {
      whenReady([...hero.querySelectorAll("img[data-key]")]).then(() => {
        if (signal.aborted) return;
        openAt = gsap.ticker.time;
        light = openLight(veil, view.vw / 2, SUN_Y * view.s);
      });
    }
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
      gsap.ticker.remove(sway);
      light?.kill();
      observer.disconnect();
      motion.destroy();
      stringFx.destroy();
      ribbonFx.forEach((r) => r.destroy());
      dustFx?.destroy();
    };
  }, []);

  const rays = 1100;
  const centred = { position: "absolute", top: 0, left: "calc(50% - var(--t) / 2)", width: "var(--t)" };

  return (
    <>
    <Navbar ref={nav} />
    <section ref={root} aria-label="Alcheringa 2027" style={SIZES} className="relative h-lvh w-full touch-pan-y select-none overflow-hidden bg-[#0b0214]">
      <div className="absolute inset-0" style={VARS}>
        {/* sky and sun */}
        <div data-camera className="pointer-events-none absolute inset-0">
          <Art name="sky.webp" fetchPriority="high" data-key className={`${FILL} object-cover`} />
          <div style={centred}>
            {/* the sun sits a little off the middle of its picture, and turns about itself */}
            <div style={at(W / 2 - rays * 0.4905, SUN_Y - rays * 0.817 * 0.5119, rays, rays * 0.817)}>
              <Art name="sun.webp" data-rays className={`${FILL} will-change-transform`} style={{ transformOrigin: "49.05% 51.19%" }} />
            </div>
            <div data-bloom style={at(W / 2 - 190, SUN_Y - 128, 380, 256)}>
              <Art name="glow.webp" className={FILL} />
            </div>
          </div>
        </div>

        <div data-fly="down" className="pointer-events-none absolute inset-0">
          <div data-drift className="absolute -inset-x-2 inset-y-0">
            <Art name="dunes.webp" className="absolute inset-x-0 bottom-0 w-full object-cover object-top" style={{ height: unit("--b", 320) }} />
          </div>
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_95%_at_50%_40%,transparent_62%,#0b021466)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[21%] bg-[linear-gradient(#0b0214,transparent)] opacity-85" />

        {/* the dark red circles peeking in from the top corners */}
        {["left", "right"].map((side) => (
          <div key={side} data-fly={side} className="pointer-events-none absolute inset-0">
            <div data-orb className="absolute" style={{ [side]: unit("--b", -92), top: "9%", width: unit("--b", 150), height: unit("--b", 152) }}>
              <Art name="orb.webp" className={`h-full w-full ${side === "right" ? "-scale-x-100" : ""}`} />
            </div>
          </div>
        ))}

        {/* ribbons, wood, character and wings */}
        <div data-fly="land" className="pointer-events-none absolute inset-0">
          {["left", "right"].map((side, i) => (
            <canvas
              key={side}
              ref={(el) => { ribbons.current[i] = el; }}
              aria-hidden="true"
              style={{
                position: "absolute",
                [side]: 0,
                bottom: unit("--b", H - RIBBON.y - RIBBON.h - PAD),
                width: unit("--b", RIBBON.w),
                height: unit("--b", RIBBON.h + PAD * 2),
                // slide the outer end off the screen so the wave sits beside the character
                translate: `${side === "left" ? "-12%" : "12%"} 0`,
              }}
            />
          ))}
          {["left", "right"].map((side) => (
            <Art key={side} name={`wood-${side}.webp`} className="absolute" style={{ [side]: 0, bottom: unit("--b", 78), width: unit("--b", 215) }} />
          ))}
          <div data-breathe className="absolute inset-0">
            <div style={bottomBox(LADY.x, LADY.y, LADY.w, LADY.h)}>
              <Art name="character.webp" fetchPriority="high" data-key className={FILL} />
            </div>
          </div>
          <div data-breathe className="absolute inset-0">
            <div data-wings style={bottomBox(WINGS.x, WINGS.y, WINGS.w, WINGS.h)} className="pointer-events-auto [perspective:900px]">
              <Art name="wing-left.svg" fetchPriority="high" data-wing="left" className="absolute left-0 top-0 h-full w-1/2 origin-[100%_55%]" />
              <Art name="wing-right.svg" fetchPriority="high" data-wing="right" className="absolute right-0 top-0 h-full w-1/2 origin-[0_55%]" />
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
            <div style={at(LOGO_BOX.x, LOGO_BOX.y, LOGO_BOX.w, LOGO_BOX.h)}>
              <div data-bob className="h-full w-full">
                <Logo />
              </div>
            </div>
            <p
              className="text-center font-medium text-[#fff1d6] [text-shadow:0_1px_8px_#0b0214]"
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
              <div data-sway className="absolute bottom-0" style={{ [side]: 0, width: unit("--b", 140), height: unit("--b", 290) }}>
                {CLUSTER.map(([art, x, y, w, h]) => (
                  <Art
                    key={art}
                    name={`flowers/${art}.webp`}
                    className={`absolute ${side === "right" ? "-scale-x-100" : ""}`}
                    style={{ left: unit("--b", side === "left" ? x : 140 - x - w), top: unit("--b", y), width: unit("--b", w), height: unit("--b", h) }}
                  />
                ))}
              </div>
            </div>
          </div>
        ))}
        {/* keeps the swipe hint readable over the bright artwork */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] bg-[linear-gradient(transparent,#0b021499)]" />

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
        <SoundButton className="bottom-[calc(1rem+100lvh-100svh)] left-4" />
        <div data-sunlight className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,#fffbe6,#ffe9a0_35%,rgba(255,214,120,.55)_70%,rgba(255,200,90,.25))] opacity-0" />
        <div data-pale className="pointer-events-none absolute inset-0 bg-[#ecdb5d] opacity-0" />
        <div data-veil className="pointer-events-none fixed inset-0 z-50 bg-[#0b0214]" />
      </div>
    </section>
    </>
  );
}
