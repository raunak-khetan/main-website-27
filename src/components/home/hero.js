"use client";

/* eslint-disable @next/next/no-img-element -- layered artwork, already WebP/SVG and sized by the stage */
import { useEffect, useRef, useSyncExternalStore } from "react";
import { FLOWERS, IMG, LETTERS, STAGE, STRINGS, SUN, TITLE } from "./hero/data";
import { createDust, createRibbon } from "./hero/effects";
import { computeView } from "./hero/layout";
import { createMotion } from "./hero/motion";
import SoundButton from "./hero/sound-button";
import { createGestures } from "./hero/gestures";
import MobileHero from "./hero/mobile";
import { createStrings } from "./hero/strings";

const box = (x, y, width, height) => ({ position: "absolute", left: x, top: y, width, height });
const FILL = "absolute inset-0 h-full w-full max-w-none select-none";

function Art({ name, className = FILL, ...props }) {
  return <img src={`${IMG}/${name}`} alt="" draggable={false} className={className} {...props} />;
}

// a 1440 x 720 canvas in design units; its transform is set from computeView
function Stage({ children, anchor = "scene", className = "" }) {
  return (
    <div data-stage={anchor} className={`pointer-events-none absolute left-0 top-0 h-[720px] w-[1440px] origin-top-left ${className}`}>
      {children}
    </div>
  );
}

function DesktopHero() {
  const root = useRef(null);
  const strings = useRef(null);
  const dust = useRef(null);
  const ribbon = useRef(null);

  useEffect(() => {
    const hero = root.current;
    const abort = new AbortController();
    const { signal } = abort;
    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      /[?&]motion=reduced\b/.test(window.location.search);

    let view = computeView(hero.clientWidth, hero.clientHeight);
    const getView = () => view;
    const place = () => {
      view = computeView(hero.clientWidth, hero.clientHeight);
      const { title, phone, cropped, sideShift } = view;
      hero.querySelectorAll("[data-stage]").forEach((el) => {
        const { s, ox, oy } = el.dataset.stage === "title" ? title : view;
        el.style.transform = `translate(${ox}px, ${oy}px) scale(${s})`;
      });
      hero.querySelectorAll("[data-side]").forEach((el) => {
        const left = el.dataset.side === "left";
        // on phones the flower clusters shrink into the corners so they do not hide the character
        const corner = phone && "flowers" in el.dataset;
        const shift = corner ? cropped : sideShift;
        el.style.translate = `${left ? shift : -shift}px 0`;
        el.style.transformOrigin = `${left ? 0 : STAGE.w}px ${STAGE.h}px`;
        el.style.scale = corner ? "0.65" : "1";
      });
    };
    place();

    const ribbonFx = createRibbon(ribbon.current, { reduced, signal });
    const dustFx = reduced ? null : createDust(dust.current, hero, { signal });
    const stringFx = createStrings(strings.current, getView, { reduced, signal, onPluck: dustFx?.burst });
    stringFx.layout();
    const motion = createMotion(hero, getView, { reduced, signal });
    createGestures(hero, { canvas: dust.current, dust: dustFx, motion, signal });

    // watches the section itself, so it also catches changes that fire no window resize
    let size = `${hero.clientWidth}x${hero.clientHeight}`;
    const observer = new ResizeObserver(() => {
      const next = `${hero.clientWidth}x${hero.clientHeight}`;
      if (next === size) return;
      size = next;
      place();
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

  const rays = 1600;

  return (
    <>
      <section ref={root} aria-label="Alcheringa 2027" className="relative h-svh w-full touch-pan-y select-none overflow-hidden bg-[#120b28]">
        {/* sky and sun: what the camera flies into */}
        <div data-camera className="pointer-events-none absolute inset-0">
          <Art name="sky.webp" className={`${FILL} object-cover`} fetchPriority="high" />
          <Art name="stars.webp" fetchPriority="low" className="absolute inset-x-0 top-0 h-[90%] w-full object-cover" />
          <Stage anchor="title">
            <div data-depth="2" className="absolute inset-0">
              <div style={box(SUN.x - rays / 2, SUN.y - rays / 2, rays, rays)} className="[mask-image:radial-gradient(closest-side,#000_45%,transparent_92%)]">
                <Art name="rays.webp" fetchPriority="low" data-rays className={`${FILL} opacity-70`} />
              </div>
              <div style={box(332, 0, 777, 481)} className="max-[759px]:[mask-image:linear-gradient(transparent,#000_30%)]">
                <Art name="sun-bloom.webp" data-bloom />
              </div>
            </div>
          </Stage>
        </div>

        {/* scenery */}
        <Stage>
          <div data-fly="down" className="absolute inset-0">
            <div data-depth="4" className="absolute inset-0">
              <div style={box(0, 389, 1440, 331)}><Art name="dunes.webp" /></div>
            </div>
          </div>
          {["left", "right"].map((side) => (
            <div key={side} data-fly={side} className="absolute inset-0">
              <div data-side={side} className="absolute inset-0">
                <div style={side === "left" ? box(0, 34, 222, 350) : box(1189, 34, 251, 350)}>
                  <Art name={`orb-${side}.webp`} data-orb />
                </div>
              </div>
            </div>
          ))}
          <div style={box(0, 239, 1440, 481)}><Art name="haze.webp" fetchPriority="low" /></div>
        </Stage>
        <Art name="edge-darkening.webp" fetchPriority="low" className={`${FILL} pointer-events-none`} />

        {/* character, ribbon, wings */}
        <Stage>
          <div data-fly="land" className="absolute inset-0">
            <div data-depth="6" className="absolute inset-0">
              <div data-breathe className="absolute inset-0">
                <div style={box(494, 405, 421, 315)} className="overflow-hidden drop-shadow-[0_10px_18px_rgba(0,0,0,.45)]">
                  <Art name="character.webp" fetchPriority="high" className="absolute left-[-174px] top-[-183px] w-[737px] max-w-none" />
                </div>
              </div>
            </div>
            <div data-depth="8" className="absolute inset-0">
              <canvas ref={ribbon} aria-hidden="true" style={box(0, 399, 1440, 337)} className="drop-shadow-[0_10px_14px_rgba(0,0,0,.4)]" />
            </div>
            <div data-depth="6" className="absolute inset-0">
              <div data-breathe className="absolute inset-0">
                <div data-wings style={box(435, 458, 551, 258)} className="pointer-events-auto [perspective:900px] drop-shadow-[0_8px_14px_rgba(0,0,0,.45)]">
                  <Art name="wing-left.webp" fetchPriority="high" data-wing="left" className="absolute left-0 top-0 h-full w-1/2 origin-right" />
                  <Art name="wing-right.webp" fetchPriority="high" data-wing="right" className="absolute right-0 top-0 h-full w-1/2 origin-left" />
                </div>
              </div>
            </div>
          </div>
        </Stage>

        {/* flowers */}
        <Stage>
          {FLOWERS.map((f) => (
            <div key={f.id} data-fly={f.side} className="absolute inset-0">
              <div data-side={f.side} data-flowers className="absolute inset-0">
                <div data-depth="48" className="absolute inset-0">
                  <div data-flower style={box(f.x, f.y, f.w, f.h)} className="pointer-events-auto cursor-grab touch-none active:cursor-grabbing">
                    <div data-sway className="h-full w-full">
                      <Art name={`flowers/${f.id}.svg`} data-art style={{ filter: "drop-shadow(0 8px 14px rgba(0,0,0,.45)) brightness(.92)" }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </Stage>
        <Art name="vignette.webp" fetchPriority="low" className={`${FILL} pointer-events-none`} />

        <svg ref={strings} data-strings aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" fill="none">
          {STRINGS.map((_, i) => <path key={i} data-line stroke="#ffe6b0" strokeLinecap="round" />)}
          {STRINGS.map((_, i) => <path key={i} data-glow stroke="#fff4c2" strokeLinecap="round" className="blur-[3px]" style={{ opacity: 0 }} />)}
          {STRINGS.map((_, i) => <circle key={i} fill="#ffba44" />)}
        </svg>

        {/* wordmark */}
        <Stage anchor="title">
          <div data-title className="absolute inset-0">
              <h1 aria-label="Alcheringa" style={box(TITLE.x, TITLE.y, TITLE.w, TITLE.h)}>
                {LETTERS.map((l) => (
                  <span key={l.id} data-letter aria-hidden="true" className="pointer-events-auto block" style={box(l.box.left, l.box.top, l.box.width, l.box.height)}>
                    <span data-pop className="relative block h-full w-full motion-safe:opacity-0">
                      <Art name={`wordmark/base-${l.id}.svg`} fetchPriority="high" />
                      <Art name={`wordmark/face-${l.id}.svg`} fetchPriority="high" className="absolute max-w-none select-none" style={l.face} />
                    </span>
                  </span>
                ))}
              </h1>
          </div>
        </Stage>

        <canvas ref={dust} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />

        <SoundButton />

        {/* light that takes over at the end of the scroll */}
        <div data-sunlight className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,#fffbe6,#ffe9a0_35%,rgba(255,214,120,.55)_70%,rgba(255,200,90,.25))] opacity-0" />
        <div data-pale className="pointer-events-none absolute inset-0 bg-[#f7e562] opacity-0" />
      </section>
    </>
  );
}

// phones held upright get their own Figma layout
const PHONE = "(max-width: 759.98px) and (orientation: portrait)";
const DESKTOP = "(min-width: 760px), (orientation: landscape)";
const subscribe = (onChange) => {
  const media = window.matchMedia(PHONE);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

export default function Hero() {
  // unknown on the server, so neither set of artwork is requested by mistake
  const phone = useSyncExternalStore(subscribe, () => window.matchMedia(PHONE).matches, () => null);

  return (
    <>
      {["sky", "character", "wings"].map((name) => (
        <link key={name} rel="preload" as="image" href={`${IMG}/mobile/${name}.webp`} media={PHONE} fetchPriority="high" />
      ))}
      {["sky", "character", "wing-left", "wing-right"].map((name) => (
        <link key={name} rel="preload" as="image" href={`${IMG}/${name}.webp`} media={DESKTOP} fetchPriority="high" />
      ))}
      {/* scroll pinning re-wraps the section, so each layout needs its own box for React to remove */}
      {phone === null ? <section className="h-lvh w-full bg-[#120b28]" /> : phone ? <div key="phone"><MobileHero /></div> : <div key="desktop"><DesktopHero /></div>}
    </>
  );
}
