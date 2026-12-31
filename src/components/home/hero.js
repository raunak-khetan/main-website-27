"use client";

import { useSyncExternalStore } from "react";
import { IMG } from "./hero/data";
import DesktopHero from "./hero/desktop";
import MobileHero from "./hero/mobile";

// phones held upright get their own Figma layout
const PHONE = "(max-width: 759.98px) and (orientation: portrait)";
const subscribe = (onChange) => {
  const media = window.matchMedia(PHONE);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

export default function Hero() {
  // unknown on the server, so neither layout is rendered until the browser says which
  const phone = useSyncExternalStore(subscribe, () => window.matchMedia(PHONE).matches, () => null);

  return (
    <>
      {["sky.webp", "character.webp", "logo/back.svg", "wing-left.svg", "wing-right.svg"].map((name) => (
        <link key={name} rel="preload" as="image" href={`${IMG}/${name}`} fetchPriority="high" />
      ))}
      {/* scroll pinning re-wraps the section, so each layout needs its own box for React to remove */}
      {phone === null ? <section className="h-lvh w-full bg-[#120b28]" /> : phone ? <div key="phone"><MobileHero /></div> : <div key="desktop"><DesktopHero /></div>}
    </>
  );
}
