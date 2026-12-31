"use client";

import localFont from "next/font/local";
import { useEffect, useState } from "react";
import { IMG } from "../home/hero/data";

const font = localFont({ src: "../../../public/fonts/bricolage-grotesque-latin-wght-normal.woff2", weight: "200 800" });

// size of one design pixel in the nav; the hero logo lands on the small one with it
export const navUnit = (width) => (width > 960 ? Math.min(1.2, Math.max(0.7, width / 1440)) : 0.8);

const LEFT = ["Events", "Competition", "Theme", "MUN"];
const RIGHT = ["Kartavya", "Gallery", "Sponsor", "Schedule"];
const EASE = "ease-[cubic-bezier(.22,1,.36,1)]";

function Links({ names, open, side }) {
  const place = side === "left"
    ? "right-[calc(50%+133px*var(--u))] w-[calc(387px*var(--u))] max-[960px]:left-0 max-[960px]:right-auto"
    : "left-[calc(50%+133px*var(--u))] w-[calc(370px*var(--u))] max-[960px]:left-1/2";
  const tucked = side === "left" ? "translate-x-[120px]" : "-translate-x-[120px]";
  return (
    <ul className={`absolute top-[calc(47.5px*var(--u))] flex h-11 items-center justify-between overflow-hidden max-[960px]:top-28 max-[960px]:h-auto max-[960px]:!w-1/2 max-[960px]:flex-col max-[960px]:gap-3 ${place} ${open ? "" : "max-[960px]:invisible"}`}>
      {names.map((name) => (
        <li key={name}>
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className={`group/link pointer-events-auto relative block py-3 transition-[translate,opacity,visibility] duration-500 ${EASE} ${open ? "" : `pointer-events-none invisible opacity-0 ${tucked}`}`}
          >
            <span className="block h-5 overflow-hidden">
              {[0, 1].map((i) => (
                <span key={i} aria-hidden={i === 1} className={`block transition-transform duration-500 ${EASE} group-hover/link:-translate-y-full`}>{name}</span>
              ))}
            </span>
            <span className={`absolute inset-x-0 top-[34px] h-px origin-left scale-x-0 bg-current transition-transform duration-500 ${EASE} group-hover/link:scale-x-100`} />
          </a>
        </li>
      ))}
    </ul>
  );
}

function CardsLabel({ className = "", children }) {
  return <span className={`absolute inset-0 flex items-center pl-[11px] max-[960px]:pl-[9px] ${className}`}>Get cards{children}</span>;
}

export default function Navbar({ ref }) {
  const [open, setOpen] = useState(false);
  const [u, setU] = useState(1);

  useEffect(() => {
    const size = () => setU(navUnit(window.innerWidth));
    size();
    window.addEventListener("resize", size);
    // on wide screens the links unfold once the hero has appeared
    const timer = setTimeout(() => setOpen(window.innerWidth > 960), 600);
    return () => {
      window.removeEventListener("resize", size);
      clearTimeout(timer);
    };
  }, []);

  const bar = `absolute left-[9px] top-[21px] h-0.5 w-7 bg-current transition-transform duration-300 ${EASE}`;
  return (
    <nav
      ref={ref}
      aria-label="Main"
      style={{ "--u": u }}
      className={`${font.className} group pointer-events-none fixed inset-x-0 top-0 z-40 h-[calc(152px*var(--u))] text-[calc(14.35px*var(--u))] font-semibold uppercase leading-5 tracking-[-.012em] text-white transition-colors duration-300 before:absolute before:inset-0 before:bg-[linear-gradient(#e4c93a,transparent)] before:opacity-0 before:transition-opacity data-[tone=light]:text-[#18041d] data-[tone=light]:before:opacity-75 max-[960px]:h-[120px] max-[960px]:text-[15px]`}
    >
      {/* the menu needs its own backdrop on narrow screens */}
      <div className={`absolute inset-x-0 top-0 h-[430px] bg-[linear-gradient(#0b0214_72%,transparent)] opacity-0 transition-opacity min-[961px]:hidden ${open ? "opacity-100 group-data-[tone=light]:bg-[linear-gradient(#e4c93a_72%,transparent)]" : ""}`} />
      <Links names={LEFT} side="left" open={open} />
      <Links names={RIGHT} side="right" open={open} />
      <a
        href="#"
        aria-label="Alcheringa, back to top"
        onClick={(e) => {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        className="pointer-events-auto invisible absolute left-1/2 top-[calc(8px*var(--u))] ml-[calc(-102px*var(--u))] w-[calc(204px*var(--u))] group-data-[logo=on]:visible max-[960px]:ml-[-72px] max-[960px]:w-32 max-[360px]:!w-28"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- small vector logo */}
        <img src={`${IMG}/logo/full.svg`} alt="" className="block w-full" />
      </a>
      <button
        type="button"
        aria-label="Menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="pointer-events-auto absolute left-[calc(22.5px*var(--u))] top-[calc(47.5px*var(--u))] h-11 w-[46px] cursor-pointer transition-transform active:scale-95 max-[960px]:left-2.5"
      >
        <i className={`${bar} ${open ? "rotate-45" : "-translate-y-[5px]"}`} />
        <i className={`${bar} ${open ? "-rotate-45" : "translate-y-[5px] scale-x-[.72]"}`} />
      </button>
      <a
        href="#cards"
        aria-label="Get cards"
        className="group/cards pointer-events-auto absolute right-[calc(31px*var(--u))] top-[calc(50.8px*var(--u))] block h-[37.4px] w-[112.8px] overflow-hidden bg-black text-[12.5px] text-white max-[960px]:right-3.5 max-[960px]:w-[104px]"
      >
        <CardsLabel>
          <span aria-hidden="true" className="ml-2 transition-transform group-hover/cards:translate-x-[26px]">→</span>
        </CardsLabel>
        <CardsLabel className={`bg-[#ff9a3c] text-[#18041d] [clip-path:polygon(0_0,0_0,-10px_100%,-10px_100%)] transition-[clip-path] duration-300 ${EASE} group-hover/cards:[clip-path:polygon(0_0,calc(100%+10px)_0,100%_100%,-10px_100%)]`}>
          {[`group-hover/cards:-rotate-[14deg] group-hover/cards:delay-150`, `group-hover/cards:rotate-[10deg] group-hover/cards:delay-200`].map((tilt) => (
            <em key={tilt} className={`absolute left-[90px] top-3 h-[13px] w-[9.5px] origin-[50%_160%] translate-y-[30px] rounded-[1px] border border-[#ff9a3c] bg-[#18041d] transition-[translate,rotate] duration-200 group-hover/cards:translate-y-0 max-[960px]:left-[84px] ${tilt}`} />
          ))}
        </CardsLabel>
      </a>
    </nav>
  );
}
