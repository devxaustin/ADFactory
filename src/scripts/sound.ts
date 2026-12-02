// Subtle synthesized sound for the whole site. No audio files: every sound is built from
// oscillators and filtered noise with Web Audio, so it costs nothing to host and loads instantly.
//
// Rules:
// - Silent until the first tap, click or key press (browsers block audio before that).
// - Quiet by design. One master gain plus a limiter keeps everything low.
// - On by default on desktop. Off by default on touch devices (people open links on their phone
//   in public). The Sound button in the corner toggles it and the choice is remembered.
// - Never throws. If Web Audio is missing, every call quietly does nothing.

type Name = 'press' | 'tick' | 'open' | 'back' | 'good' | 'bad' | 'on';

const KEY = 'adf-sound';
const MASTER = 0.5; // overall level. Individual sounds are already small.

const touchFirst = matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;

function readPref(): boolean {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'on') return true;
    if (v === 'off') return false;
  } catch {}
  return !touchFirst;
}

let enabled = readPref();
let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let unlocked = false;

function ensure(): AudioContext | null {
  if (ctx) return ctx;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  try {
    ctx = new AC();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -18;
    limiter.knee.value = 12;
    limiter.ratio.value = 12;
    out = ctx.createGain();
    out.gain.value = MASTER;
    out.connect(limiter).connect(ctx.destination);
  } catch {
    ctx = null;
  }
  return ctx;
}

/** Sounds are allowed once the visitor has touched the page and has not muted. */
function ready(): AudioContext | null {
  if (!enabled || !unlocked || document.hidden) return null;
  const c = ensure();
  if (!c || !out) return null;
  if (c.state === 'suspended') void c.resume();
  return c;
}

function unlock() {
  unlocked = true;
  // Create and wake the context inside the gesture so iOS Safari lets it run.
  const c = ensure();
  if (c && c.state === 'suspended') void c.resume();
  for (const t of ['pointerdown', 'keydown', 'touchend'] as const) window.removeEventListener(t, unlock, true);
}
for (const t of ['pointerdown', 'keydown', 'touchend'] as const) window.addEventListener(t, unlock, { capture: true, passive: true });

/** One short beep with a fast attack and a smooth fall, so it never clicks. */
function beep(c: AudioContext, freq: number, ms: number, gain: number, type: OscillatorType = 'square', at = 0, to?: number) {
  const t0 = c.currentTime + at;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + ms / 1000);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + ms / 1000);
  // A soft low-pass takes the harsh edge off the square waves
  const f = c.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 3200;
  o.connect(f).connect(g).connect(out!);
  o.start(t0);
  o.stop(t0 + ms / 1000 + 0.02);
}

const last: Partial<Record<Name, number>> = {};

/** Play one of the interface sounds. Rapid repeats of the same sound are thinned out. */
export function sfx(name: Name): void {
  const c = ready();
  if (!c) return;
  const now = performance.now();
  if (now - (last[name] ?? -1e9) < (name === 'tick' ? 45 : 70)) return;
  last[name] = now;

  switch (name) {
    case 'press':
      beep(c, 880, 55, 0.05);
      break;
    case 'tick':
      beep(c, 1900, 22, 0.022, 'square');
      break;
    case 'open':
      beep(c, 660, 60, 0.045);
      beep(c, 990, 80, 0.045, 'square', 0.055);
      break;
    case 'back':
      beep(c, 990, 55, 0.04);
      beep(c, 560, 80, 0.04, 'square', 0.05);
      break;
    case 'good':
      beep(c, 784, 70, 0.045, 'triangle');
      beep(c, 1175, 120, 0.045, 'triangle', 0.07);
      break;
    case 'bad':
      beep(c, 190, 170, 0.05, 'sawtooth', 0, 140);
      break;
    case 'on':
      beep(c, 520, 70, 0.04);
      beep(c, 780, 90, 0.04, 'square', 0.06);
      break;
  }
}

function noise(c: AudioContext): AudioBuffer {
  if (noiseBuf) return noiseBuf;
  const len = c.sampleRate * 2;
  const b = c.createBuffer(1, len, c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  noiseBuf = b;
  return b;
}

export interface StaticSound {
  stop(): void;
}
const silent: StaticSound = { stop() {} };

/**
 * TV static: band-limited noise that fades in and out. Returns a handle whose stop() fades it
 * out, to match the picture's static. Very short bursts are made even quieter, so quick
 * category changes read as a faint tick of hiss and not a sound effect on every hover.
 */
export function staticSound(hintMs = 200): StaticSound {
  const c = ready();
  if (!c) return silent;
  const t0 = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noise(c);
  src.loop = true;
  src.loopStart = Math.random() * 0.5;
  const hp = c.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 700;
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 5200;
  const g = c.createGain();
  const peak = hintMs < 100 ? 0.012 : hintMs < 180 ? 0.022 : 0.032;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(peak, t0 + 0.012);
  src.connect(hp).connect(lp).connect(g).connect(out!);
  src.start(t0);
  let done = false;
  const stop = () => {
    if (done) return;
    done = true;
    const t = c.currentTime;
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(Math.max(g.gain.value, 0.0001), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    src.stop(t + 0.09);
  };
  // Safety: never let hiss run forever if a caller forgets to stop it
  setTimeout(stop, 6000);
  return { stop };
}

export function isEnabled(): boolean {
  return enabled;
}

export function setEnabled(on: boolean): void {
  enabled = on;
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {}
  document.dispatchEvent(new CustomEvent('sound:change', { detail: { on } }));
  if (on) {
    unlocked = true; // the click that turned it on is a gesture
    sfx('on');
  }
}
