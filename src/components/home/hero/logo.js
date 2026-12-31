/* eslint-disable @next/next/no-img-element -- small vectors, sized by the box around them */
import { ART, LETTERS, LOGO } from "./desktop-data";

const pct = (v, of) => `${(v / of) * 100}%`;

function Part({ name, ...props }) {
  return <img src={`${ART}/logo/${name}.svg`} alt="" draggable={false} className="absolute inset-0 h-full w-full select-none" fetchPriority="high" {...props} />;
}

// the badge and its ten letters; each letter is its own element so it can pop
export default function Logo() {
  return (
    <h1 aria-label="Alcheringa, IIT Guwahati, 4 to 7 February 2027" className="relative h-full w-full">
      <Part name="back" data-key />
      {LETTERS.map(([x, y, w, h], i) => (
        <span
          key={i}
          data-letter
          aria-hidden="true"
          className="pointer-events-auto absolute block"
          style={{ left: pct(x, LOGO.w), top: pct(y, LOGO.h), width: pct(w, LOGO.w), height: pct(h, LOGO.h) }}
        >
          <span data-pop className="relative block h-full w-full origin-bottom motion-safe:opacity-0">
            <Part name={`letter-${i + 1}`} />
          </span>
        </span>
      ))}
    </h1>
  );
}
