"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { HEADING, ITEMS, MOTION as M, PENDING } from "./faqData";
import { bricolage, inter, repra } from "./fonts";
import "./faq.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// [file, edge distance, top, width, height] in Figma units (1440 wide frame)
const LEFT = [
  ["ribbon", -12, -119, 582, 317],
  ["flower-purple", -4, 41, 190, 173.2],
  ["flower-red", -150, -36, 254, 235.7],
];
// Figma mirrors only the right ribbon, not the right flowers
const RIGHT_RIBBON = ["ribbon", -6, -122, 582, 317];
const RIGHT_FLOWERS = [
  ["flower-purple", 2.4, 38.1, 190, 173.2],
  ["flower-red", -144, -39.15, 254, 235.7],
];

const u = (n) => `calc(${n} * var(--fq-u))`;

function Art({ piece: [file, x, y, w, h], side = "left" }) {
  const style = { [side]: u(x), top: u(y), width: u(w), height: u(h) };
  // plain <img>: decorative SVGs, next/image adds nothing here
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/faq/${file}.svg`} alt="" draggable={false} style={style} />;
}

export default function Faq() {
  const root = useRef(null);
  const [open, setOpen] = useState(null); // one open at a time

  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // entrance: ribbons unfold, heading rises, rows follow with a stagger
  useGSAP(
    () => {
      if (reducedMotion()) return;
      const el = root.current;
      const q = gsap.utils.selector(el);
      const tl = gsap
        .timeline({ paused: true })
        .fromTo(q(".fq-rib img"), { scale: 0.55, opacity: 0, rotate: -14 }, { scale: 1, opacity: 1, rotate: 0, duration: 0.9, ease: "expo.out", stagger: 0.07 }, 0)
        .fromTo(q(".fq-tw"), { yPercent: 105 }, { yPercent: 0, duration: 0.8, ease: "expo.out" }, 0.12)
        .fromTo(q(".fq-item"), { y: M.rise, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out", stagger: M.stagger }, 0.25);

      ScrollTrigger.create({ trigger: el, start: "top 72%", onEnter: () => tl.play(), onLeaveBack: () => tl.reverse() });

      gsap
        .timeline({ scrollTrigger: { trigger: el, start: "top bottom", end: "top top", scrub: true } })
        .fromTo(q(".fq-rib"), { y: -60 }, { y: 0, ease: "none" }, 0)
        .fromTo(q(".fq-glow"), { opacity: 0.4 }, { opacity: 1, ease: "none" }, 0);
    },
    { scope: root }
  );

  // accordion
  useGSAP(
    () => {
      const q = gsap.utils.selector(root.current);
      const panels = q(".fq-a");
      const inners = q(".fq-a-in");
      const icons = q(".fq-ic");
      const d = reducedMotion() ? 0 : 1;

      panels.forEach((panel, i) => {
        const on = open === i;
        const wasOpen = panel.dataset.open === "true";
        panel.inert = !on;
        if (on === wasOpen) return; // unchanged rows keep their running tween
        panel.dataset.open = String(on);

        gsap.to(icons[i], { "--fq-bar": on ? 0 : 90, duration: M.icon * d, ease: "power3.out", overwrite: true });
        gsap.to(panel, {
          height: on ? "auto" : 0,
          duration: M.height * (on ? 1 : 0.8) * d,
          ease: "power3.out",
          overwrite: true,
          onComplete: () => ScrollTrigger.refresh(),
        });
        if (on) {
          gsap.fromTo(inners[i], { opacity: 0, y: M.answerRise }, { opacity: 1, y: 0, duration: M.answer * d, delay: M.answerDelay * d, ease: "power3.out", overwrite: true });
        } else {
          gsap.to(inners[i], { opacity: 0, duration: M.answer * 0.6 * d, ease: "power3.out", overwrite: true });
        }
      });
    },
    { scope: root, dependencies: [open] }
  );

  const onKeyDown = (e) => {
    const btns = Array.from(root.current.querySelectorAll(".fq-q"));
    const i = btns.indexOf(document.activeElement);
    if (i < 0) return;
    const n = btns.length;
    const to = e.key === "ArrowDown" ? (i + 1) % n : e.key === "ArrowUp" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (to >= 0) {
      e.preventDefault();
      btns[to].focus();
    }
  };

  return (
    <section ref={root} id="faq" className={`fq ${repra.variable} ${bricolage.variable} ${inter.variable}`} aria-labelledby="fq-title" onKeyDown={onKeyDown}>
      <div className="fq-in">
        <div className="fq-bg" aria-hidden="true">
          <i className="fq-glow" />
          <i className="fq-tail" />
        </div>
        <div className="fq-rib l" aria-hidden="true">
          {LEFT.map((p) => <Art key={p[0]} piece={p} />)}
        </div>
        <div className="fq-rib r" aria-hidden="true">
          <div className="fq-mir"><Art piece={RIGHT_RIBBON} /></div>
          {RIGHT_FLOWERS.map((p) => <Art key={p[0]} piece={p} side="right" />)}
        </div>
        <h2 className="fq-title" id="fq-title">
          <span className="fq-tm"><span className="fq-tw">{HEADING}</span></span>
        </h2>
        <div className="fq-list">
          {ITEMS.map((item, i) => (
            <div className="fq-item" key={item.q}>
              <h3 className="fq-h">
                <button type="button" className="fq-q" id={`fq-q${i}`} aria-controls={`fq-a${i}`} aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
                  <span className="fq-qt">{item.q}</span>
                  <i className="fq-ic" aria-hidden="true" />
                </button>
              </h3>
              <div className="fq-a" id={`fq-a${i}`} role="region" aria-labelledby={`fq-q${i}`}>
                <div className="fq-a-in">
                  <p className={item.a ? undefined : "is-pending"}>{item.a ?? PENDING}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
