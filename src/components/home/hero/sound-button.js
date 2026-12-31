"use client";

import { gsap } from "gsap";
import { useEffect, useRef, useState } from "react";
import { setSound } from "./audio";

const WAVE =
  "M3.21 26.94C8.99 26.94 12.51 40.1 17.01 40.1C21.5 40.1 30.48 8.02 35.93 8.02C41.39 8.02 46.52 33.04 52.61 33.04C58.71 33.04 60.31 27.59 64.16 27.59";

export default function SoundButton({ className = "left-4 top-4 min-[760px]:left-9 min-[760px]:top-9" }) {
  const [on, setOn] = useState(false);
  const path = useRef(null);

  // the wave moves while sound is on
  useEffect(() => {
    const el = path.current;
    if (!on) {
      el.setAttribute("d", WAVE);
      return;
    }
    const tick = (t) => {
      const amp = 12 + 4 * Math.sin(t * 2.3);
      let d = "";
      for (let i = 0; i <= 28; i++) {
        const x = 3.2 + (61 * i) / 28;
        const env = Math.sin((Math.PI * i) / 28) ** 0.8 || 0;
        const y = 24.06 + amp * env * Math.sin(x * 0.2 - t * 7) * (0.75 + 0.25 * Math.sin(x * 0.07 + t * 3));
        d += `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`;
      }
      el.setAttribute("d", d);
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [on]);

  // silence if the hero is removed from the page
  useEffect(() => () => setSound(false), []);

  return (
    <button
      type="button"
      aria-label={on ? "Mute sound" : "Turn sound on"}
      aria-pressed={on}
      onClick={() => {
        setSound(!on);
        setOn(!on);
      }}
      className={`absolute z-30 grid size-12 cursor-pointer place-items-center rounded-full bg-[#e4e6ef] shadow-lg transition-transform hover:scale-105 ${className}`}
    >
      <svg width="23" height="16" viewBox="0 0 67.36 48.12" fill="none" aria-hidden="true" className="overflow-visible">
        <path ref={path} d={WAVE} stroke="black" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
