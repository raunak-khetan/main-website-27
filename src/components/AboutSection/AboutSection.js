"use client";

// @refresh reset


/*


  The other files in this folder:
    config.js    images, fonts, text, colours, timing  <- change things here
    scroll.js    the scroll steps, speed limit and page hold
    video.js     photo folding open, YouTube video, blue tag
    Ribbon.js    red ribbon with its buds and small flowers
    text.js      title letters, shuffling words
    flowers.js   flowers, leaves, bud images, following the cursor


*/

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { COLORS, FONTS, HIGHLIGHT_WORDS, LINES, MEDIA, TAG_TEXT, TITLE, TITLE_BOLDNESS } from "./config";
import { Artwork, createFollowCursor } from "./flowers";
import { createRibbonEffect, Ribbon } from "./Ribbon";
import { createPlayhead, createTimeline } from "./scroll";
import { createHighlightWords, createTitleEffect } from "./text";
import { createAftermovie, createCloth } from "./video";

/* ============================ 1. LAYOUT ============================ */

export default function AboutSection() {
  const root = useRef(null);

  // Starts the animations, and stops them when the visitor leaves the page
  useEffect(() => startAnimations(root.current), []);

  // Classes without "md:" are for phones, "md:" is for tablets and desktops.
  return (
    // h-[520vh] is the scroll length of the whole section. -mt-0.5 overlaps the hero by 2px, so no gap can show
    <section ref={root} id="about" className={`relative z-10 -mt-0.5 h-[520vh] ${FONTS}`} style={{ backgroundColor: COLORS.yellow }}>
      {/* Soft fade over the bottom of the hero, so there is no line between the two sections */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-full -mb-px h-[30svh]"
        style={{ backgroundImage: `linear-gradient(to top, ${COLORS.heroYellow}, ${COLORS.heroYellow}00)` }}
      />

      {/* This box stays pinned while you scroll */}
      <div data-a="stage" className="sticky top-0 h-svh w-full overflow-hidden" style={{ backgroundColor: COLORS.yellow }}>
        <div
          data-a="hero-blend"
          className="absolute inset-0"
          style={{ backgroundImage: `linear-gradient(to bottom, ${COLORS.heroYellow}, ${COLORS.yellow})` }}
        />

        {/* 8 Purple circle: starts just below the screen */}
        <div data-a="layer" data-depth="0.5" className="absolute inset-0">
          <div
            data-a="circle"
            className="absolute left-1/2 top-full ml-[-150vmax] size-[300vmax] rounded-full shadow-[0_0_9vw_rgba(120,70,0,0.35)] will-change-transform"
            style={{ backgroundColor: COLORS.circle }}
          />
        </div>

        {/* Invisible guide: [TUNE] final size of the aftermovie card (1280 x 540) */}
        <div data-a="big-slot" className="invisible absolute inset-0 m-auto aspect-4/5 w-[90vw] md:top-[3vw] md:aspect-1280/540 md:w-[min(88.9vw,calc((100svh-9vw)*2.37))]" />

        <div data-a="world" className="absolute inset-x-0 top-[8svh] h-0 md:top-[max(-2vw,calc((100svh-50vw)/2))]">
          {/* Invisible guide: [TUNE] where the photo starts */}
          <div data-a="small-slot" className="invisible absolute left-[6vw] top-[40vw] aspect-472/265 w-[88vw] md:left-[5.56vw] md:top-[18vw] md:w-[32.8vw]" />

          {/* 4 Ribbon: shape, thickness and the buds on it are in Ribbon.js */}
          <div data-a="ribbon-up" className="invisible absolute h-[130vw] w-0 md:h-[38.5vw]" />
          <div data-a="ribbon-exit" className="absolute inset-x-0 top-0">
            <div data-a="layer" data-depth="0.5" data-lag="1.2" className="absolute inset-x-0 top-0">
              <Ribbon />
            </div>
            {/* Two loose buds close to the ribbon, and a small far one */}
            <div data-a="layer" data-depth="1.3" data-lag="2" data-float="0.35" className="absolute inset-x-0 top-0">
              <div className="absolute left-[88vw] top-[94vw] w-[8vw] rotate-12 md:left-[37.6vw] md:top-[41.5vw] md:w-[3.2vw]">
                <Artwork src={MEDIA.budRight} kind="budRight" />
              </div>
              <div className="absolute left-[8vw] top-[150vw] w-[7vw] -rotate-12 md:left-[66vw] md:top-[45.2vw] md:w-[2.6vw]">
                <Artwork src={MEDIA.budLeft} kind="budLeft" />
              </div>
            </div>
            <div data-a="layer" data-depth="0.9" data-lag="2.6" data-float="0.3" className="absolute inset-x-0 top-0">
              <div className="absolute left-[60vw] top-[1vw] w-[7vw] -rotate-20 opacity-90 blur-[1px] md:left-[56vw] md:top-[9vw] md:w-[3vw]">
                <Artwork src={MEDIA.budLeft} kind="budLeft" />
              </div>
            </div>
          </div>

          {/* 1 Title: [TUNE] text-[..] is the size, for phones and then desktop */}
          <div data-a="layer" data-depth="0.8" className="absolute inset-x-0 top-0">
            <div data-a="title-exit">
              <h2
                data-a="title"
                aria-label={TITLE.join(" ")}
                className="invisible absolute left-[6vw] top-[8vw] w-max whitespace-nowrap font-(family-name:--font-display) text-[12.4vw] leading-[1.05] md:left-[5.56vw] md:top-[7.4vw] md:text-[4.6vw]"
                style={{ color: COLORS.title }}
              >
                {TITLE.map((line) => (
                  <span key={line} data-a="title-line" aria-hidden className="relative block w-max">
                    {line.split("").map((char, i) => (
                      <span key={i} data-a="letter" className="inline-block will-change-transform">
                        <span
                          data-a="glyph"
                          className="inline-block origin-left"
                          style={{ WebkitTextStroke: `${TITLE_BOLDNESS}em currentColor` }}
                        >
                          {char}
                        </span>
                      </span>
                    ))}
                  </span>
                ))}
              </h2>
            </div>
          </div>
        </div>

        {/* 3 Leaf 1: before the photo in the code, so it sits behind it */}
        <div data-a="leaves-exit" className="pointer-events-none absolute bottom-0 left-0">
          <div className="origin-bottom-left scale-170 md:scale-100">
            <div data-a="layer" data-depth="1.2" data-lag="3.4" data-float="0.15" className="absolute bottom-0 left-0">
              <div className="absolute bottom-[4.9vw] left-[-5.7vw] w-[23.5vw] rotate-45">
                <Artwork src={MEDIA.leaf1} kind="leaf1" />
              </div>
            </div>
          </div>
        </div>

        {/* 2 Photo: drawn on this canvas. The <img> is only used in browsers without WebGL */}
        <canvas data-a="canvas" aria-hidden className="pointer-events-none absolute inset-0 size-full" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img data-a="fallback" src={MEDIA.poster} alt="" className="pointer-events-none absolute hidden object-cover" />

        {/* B Aftermovie card: sits exactly on top of the opened photo */}
        <div data-a="player" className="pointer-events-none absolute">
          <div data-a="video" className="absolute inset-0 overflow-hidden bg-black opacity-0 @container-size">
            <iframe
              title="Alcheringa aftermovie"
              allow="autoplay; encrypted-media; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              tabIndex={-1}
              className="absolute left-1/2 top-1/2 aspect-video w-[max(100cqw,177.8cqh)] max-w-none -translate-x-1/2 -translate-y-1/2 border-0"
            />
          </div>
          {/* Clicking the card opens the video on YouTube */}
          <a
            data-a="link"
            href={`https://www.youtube.com/watch?v=${MEDIA.youtubeId}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={TAG_TEXT}
            className="absolute inset-0"
          >
            <span data-a="tag" className="pointer-events-none absolute left-0 top-0 flex w-max will-change-transform" style={{ transform: "scale(0)" }}>
              <span className="w-1.25 bg-[repeating-linear-gradient(to_bottom,#1859db_0_5px,transparent_5px_10px)]" />
              <span className="bg-[#1859db] px-5 py-3 font-(family-name:--font-body) text-sm text-white md:text-[1.15vw]">{TAG_TEXT}</span>
              <span className="w-1.25 bg-[repeating-linear-gradient(to_bottom,#1859db_0_5px,transparent_5px_10px)]" />
            </span>
          </a>
        </div>

        {/* 6 Paragraph and 7 highlight words */}
        <div className="pointer-events-none absolute inset-x-0 top-[8svh] h-0 md:top-[max(-2vw,calc((100svh-50vw)/2))]">
          <div data-a="layer" data-depth="0.6" className="absolute inset-x-0 top-0">
            <p className="absolute left-[6vw] top-[103vw] w-[88vw] whitespace-nowrap font-(family-name:--font-body) text-[3.55vw] leading-[5.2vw] text-[#111] md:left-[43.2vw] md:top-[19.2vw] md:w-[47.5vw] md:text-[1.944vw] md:leading-[2.78vw]">
              <span className="sr-only">{LINES.join(" ")}</span>
              {LINES.map((line, l) => (
                <span
                  key={l}
                  data-a="line"
                  aria-hidden
                  className={`flex will-change-transform ${l === 0 ? "pl-[39%]" : ""} ${l === LINES.length - 1 ? "gap-[0.28em]" : "justify-between"}`}
                >
                  {line.split(" ").map((word, w) => {
                    const clean = word.replace(/[.,]$/, "");
                    return (
                      <span key={w} data-a="word" className="inline-block will-change-transform">
                        {HIGHLIGHT_WORDS.includes(clean) ? (
                          <>
                            <span data-a="highlight" className="pointer-events-auto inline-block">
                              {clean.split("").map((char, i) => (
                                <span key={i} className="inline-block text-center">
                                  {char}
                                </span>
                              ))}
                            </span>
                            {word.slice(clean.length)}
                          </>
                        ) : (
                          word
                        )}
                      </span>
                    );
                  })}
                </span>
              ))}
            </p>
          </div>
        </div>

        {/* 3 Leaves 2 and 3: in front of the photo. Leaf 3 comes last, so it is on top */}
        <div data-a="leaves-exit" className="pointer-events-none absolute bottom-0 left-0">
          <div className="origin-bottom-left scale-170 md:scale-100">
            <div data-a="layer" data-depth="1.8" data-lag="2.8" data-float="0.2" className="absolute bottom-0 left-0">
              <div className="absolute bottom-[-4vw] left-[-2.5vw] w-[34.6vw]">
                <Artwork src={MEDIA.leaf2} kind="leaf2" />
              </div>
            </div>
            <div data-a="layer" data-depth="2.3" data-lag="2.2" data-float="0.25" className="absolute bottom-0 left-0">
              <div className="absolute bottom-[-0.4vw] left-[-4.3vw] w-[20.3vw] rotate-[-9.5deg]">
                <Artwork src={MEDIA.leaf3} kind="leaf3" />
              </div>
            </div>
          </div>
        </div>

        {/* Big near bud, bottom right */}
        <div data-a="layer" data-depth="2.2" data-lag="2.4" data-float="0.35" className="pointer-events-none absolute bottom-0 right-0">
          <div className="absolute bottom-[-4vw] right-[-4vw] w-[22vw] -rotate-24 blur-[2px] md:bottom-[-2.6vw] md:right-[-1.6vw] md:w-[9vw]">
            <Artwork src={MEDIA.budRight} kind="budRight" />
          </div>
        </div>

        {/* 5 Flowers. The outer box spins on hover */}
        <div data-a="flowers-exit" className="pointer-events-none absolute right-0 top-[4svh] md:top-[max(-2vw,calc((100svh-50vw)/2))]">
          <div data-a="layer" data-depth="1.4" data-lag="1.6" data-float="0.3" className="absolute right-0 top-0">
            <div data-a="spin" className="pointer-events-auto absolute right-[12vw] top-[1vw] w-[17vw] rounded-full md:right-[4vw] md:top-[7.8vw] md:w-[9.2vw]">
              <Artwork src={MEDIA.flowerSalmon} kind="salmon" className="block w-full blur-[3px]" />
            </div>
          </div>
          <div data-a="layer" data-depth="2.4" data-lag="2.1" data-float="0.4" className="absolute right-0 top-0">
            <div data-a="spin" className="pointer-events-auto absolute right-[-6vw] top-[8vw] w-[24vw] rounded-full md:right-[-5vw] md:top-[9.8vw] md:w-[13.4vw]">
              <Artwork src={MEDIA.flowerPink} kind="pink" className="block w-full blur-xs" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================ 2. START ============================ */

// To switch an effect off, remove its line in "effects" and its update line in tick().

function startAnimations(section) {
  if (!section) return undefined;

  const cleanups = [];
  const one = (name) => section.querySelector(`[data-a="${name}"]`);
  const all = (name) => Array.from(section.querySelectorAll(`[data-a="${name}"]`));
  const stage = one("stage");

  // Shared by all the effects
  const shared = {
    section,
    stage,
    one, 
    all, 
    listen(target, type, fn, options) {
      target.addEventListener(type, fn, options);
      cleanups.push(() => target.removeEventListener(type, fn, options));
    },
    reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    canHover: window.matchMedia("(hover: hover)").matches, 
    pointer: { x: 0, y: 0, px: -9999, py: -9999 }, // x, y: -1 to 1 from the centre. px, py: pixels
    state: { grow: 0, intro: 0, ribbon: 0 }, 
    head: 0, // where we are on the 0 to 100 timeline
  };

  const timeline = createTimeline(shared);
  const effects = {
    timeline,
    playhead: createPlayhead(shared, timeline),
    cursor: createFollowCursor(shared),
    title: createTitleEffect(shared),
    ribbon: createRibbonEffect(shared),
    words: createHighlightWords(shared),
    cloth: createCloth(shared),
    aftermovie: createAftermovie(shared),
  };

  /* ----- Sizes: read at the start and whenever the window changes ----- */

  const rectOf = (el) => {
    let x = 0;
    let y = 0;
    for (let n = el; n && n !== stage; n = n.offsetParent) {
      x += n.offsetLeft;
      y += n.offsetTop;
    }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  };
  const measure = () => {
    const sizes = {
      width: stage.clientWidth,
      height: stage.clientHeight,
      small: rectOf(one("small-slot")),
      big: rectOf(one("big-slot")),
    };
    Object.values(effects).forEach((effect) => effect.resize?.(sizes));
  };

  /* ----- Runs every frame ----- */

  let visible = false;
  const tick = (time, deltaMs) => {
    const dt = Math.min(deltaMs, 50) / 1000;
    const wasVisible = visible;
    visible = effects.playhead.update(dt);
    if (!visible && !wasVisible) return;

    timeline.goTo(shared.head);
    if (!visible) {
      effects.aftermovie.pause();
      return;
    }

    effects.cursor.update(dt, time);
    effects.title.update(dt);
    effects.ribbon.update(time);
    const photo = effects.cursor.photo();
    effects.cloth.update(photo);
    effects.aftermovie.update(dt, photo, stage.clientWidth);
  };

  measure();
  const resize = new ResizeObserver(measure);
  resize.observe(stage);
  document.fonts?.ready.then(() => section.isConnected && measure());
  gsap.ticker.add(tick);

  return () => {
    gsap.ticker.remove(tick);
    resize.disconnect();
    cleanups.forEach((undo) => undo());
    Object.values(effects).forEach((effect) => effect.destroy?.());
  };
}