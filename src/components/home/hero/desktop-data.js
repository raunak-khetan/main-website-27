import { IMG } from "./data";

// The desktop artwork is 1440 wide and 913 tall; its top 77 px sit above the 720 design frame.
export const FRAME = { w: 1440, h: 720, top: 77 };
export const SUN = { x: 718, y: 225 };
export const ART = IMG;

// where each letter sits inside the 681 x 342 logo: [x, y, width, height]
export const LOGO = { w: 681, h: 342, width: 563, top: 177 };
export const LETTERS = [
  [7, 153, 76, 116], [84, 137, 57, 125], [117, 125, 61, 133], [166, 112, 75, 147], [246, 105, 73, 153],
  [325, 95, 79, 163], [410, 107, 26, 152], [445, 114, 72, 146], [524, 135, 78, 126], [598, 152, 78, 117],
];

export const ORBS = [
  { side: -1, x: -134.9, y: -1.5, w: 409.8, h: 416.6 },
  { side: 1, x: 1165.1, y: -1.5, w: 409.8, h: 416.6, flip: true },
];

export const RIBBONS = [
  { name: "ribbon-left", side: -0.4, x: -5, y: 445.5, w: 725, h: 330 },
  { name: "ribbon-right", side: 0.4, x: 720, y: 445.5, w: 725, h: 330 },
];

export const WOODS = [
  { name: "wood-left", side: -0.35, x: -5, y: 514.5, w: 708, h: 401.7 },
  { name: "wood-right", side: 0.35, x: 735.5, y: 514.5, w: 709.4, h: 401.7 },
];

// back to front; `depth` is the parallax travel and `sway` how much it rocks
const pair = (art, depth, sway, left, right) => [
  { art, depth, sway, side: -1, ...left },
  { art, depth, sway, side: 1, flip: true, ...right },
];
const at = (x, y, w, h) => ({ x, y, w, h });
export const FLOWERS = [
  ...pair("f4", 44, 0.8, at(-129.2, 440, 178, 206.1), at(1392.5, 440, 178, 206.1)),
  ...pair("f3", 34, 1, at(121.5, 662.8, 279.1, 217.3), at(1040.8, 662.8, 279.1, 217.3)),
  ...pair("f2", 40, 1, at(-23.4, 574, 125.6, 121.3), at(1339.1, 574, 125.6, 121.3)),
  ...pair("f1", 48, 1, at(-35.8, 621.3, 244, 279.2), at(1233.3, 621.3, 244, 279.2)),
  ...pair("f6", 42, 1, at(106.3, 760.2, 105.5, 62.8), at(1229.6, 760.2, 105.5, 62.8)),
  ...pair("f5", 42, 1, at(169.6, 720.4, 143.8, 142.2), at(1127.9, 720.4, 143.8, 142.2)),
];

// Six strings from the screen edges to the logo, in 720-frame units: outer end, control
// offsets from each end, the span they were drawn over, and where they tie onto the logo.
const HALF = [
  { from: [0, 0], c1: [79, 229], c2: [-78, -62], dx: 368, at: [27, 122] },
  { from: [245, 0], c1: [148, 49.5], c2: [-149, 59], dx: 225, at: [176, 76] },
  { from: [0, 270], c1: [114, 197], c2: [-112, -95], dx: 366, at: [27, 176] },
];
const NOTES = [0, 1, 2, 5, 4, 3];
export const WIRES = [-1, 1].flatMap((side) => HALF.map((h) => ({ ...h, side }))).map((w, i) => ({ ...w, note: NOTES[i] }));
