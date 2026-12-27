// Soft bell chimes made with Web Audio (no sound files). Silent until the visitor turns sound on.
const VOLUME = 0.32;
// C major pentatonic, one note per string from the outer left to the outer right
const NOTES = [523.25, 659.25, 783.99, 880, 1046.5, 1174.66];
// bell partials: [frequency ratio, loudness, decay in seconds]
const PARTIALS = [[1, 1, 2.6], [2, 0.34, 1.6], [2.76, 0.2, 1.1], [5.4, 0.07, 0.5]];
const COOLDOWN = 0.12;

let ctx = null;
let master;
let echo;
let enabled = false;
let voices = 0;
const lastPlayed = new Map();

function ensure() {
  if (ctx) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  ctx = new AudioContext();
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  // dreamy echo: a feedback delay through a gentle low-pass
  echo = ctx.createGain();
  echo.gain.value = 0.45;
  const delay = ctx.createDelay(1.5);
  delay.delayTime.value = 0.34;
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.value = 2600;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.38;
  const wet = ctx.createGain();
  wet.gain.value = 0.42;
  echo.connect(delay);
  delay.connect(lowpass);
  lowpass.connect(feedback);
  feedback.connect(delay);
  lowpass.connect(wet);
  wet.connect(master);
}

function bell(freq, velocity, when = 0, capped = false) {
  // the cap is for string notes only, so ringing strings never silence a click
  if (!ctx || (capped && voices > 10)) return;
  const t = ctx.currentTime + when;
  const out = ctx.createGain();
  out.gain.value = Math.min(1, Math.max(0.08, velocity)) * 0.22;
  out.connect(master);
  out.connect(echo);
  voices += 1;
  let longest = 0;
  for (const [ratio, loudness, decay] of PARTIALS) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq * ratio;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(loudness, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    osc.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + decay + 0.05);
    longest = Math.max(longest, decay);
  }
  setTimeout(() => { voices -= 1; out.disconnect(); }, (when + longest + 0.2) * 1000);
}

// must be called from a click, or the browser keeps the audio suspended
export function setSound(on) {
  enabled = on;
  if (on) ensure();
  if (!ctx) return;
  if (on && ctx.state !== "running") ctx.resume().catch(() => {});
  master.gain.setTargetAtTime(on ? VOLUME : 0, ctx.currentTime, 0.08);
  if (on) bell(NOTES[2], 0.35, 0.05);
}

function note(index, velocity, capped) {
  if (!enabled || !ctx) return;
  const now = ctx.currentTime;
  if (now - (lastPlayed.get(index) ?? -1) < COOLDOWN) return;
  lastPlayed.set(index, now);
  bell(NOTES[index % NOTES.length], velocity, 0, capped);
}

export const pluckNote = (index, velocity) => note(index, velocity, true);
// a click on a title letter
export const letterNote = (index, velocity) => note(index, velocity, false);

// two high notes for a click on the butterfly wings
export function sparkle() {
  if (!enabled || !ctx) return;
  bell(NOTES[5] * 1.5, 0.18);
  bell(NOTES[3] * 2, 0.12, 0.06);
}

// low four-note chord when a press-and-hold is released
export function chord() {
  if (!enabled || !ctx) return;
  [0, 2, 4, 5].forEach((n, i) => bell(NOTES[n] / 2, 0.45, i * 0.07));
}
