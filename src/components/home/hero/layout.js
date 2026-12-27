import { STAGE, TITLE } from "./data";

// Fits the 1440-wide stage to the viewport, anchored to the bottom centre.
// On phones the sky and title get their own, smaller framing so the scenery can stay large.
export function computeView(vw, vh) {
  const phone = vw < 760 || vw / vh < 0.9;
  const s = phone ? vw / 560 : Math.max(vw / STAGE.w, vh / STAGE.coverH);
  const ox = (vw - STAGE.w * s) / 2;
  const oy = vh - STAGE.h * s;
  // phones keep the whole title visible, in the upper third
  const ts = vw / 820;
  const title = phone
    ? { s: ts, ox: (vw - STAGE.w * ts) / 2, oy: vh * 0.28 - TITLE.y * ts }
    : { s, ox, oy };
  // pull side artwork back into view when the stage is cropped hard
  const cropped = (STAGE.w - vw / s) / 2;
  const sideShift = Math.max(0, cropped - (phone ? 40 : 60));
  return { vw, vh, s, ox, oy, phone, title, cropped, sideShift };
}
