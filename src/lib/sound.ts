/* Synthesised UI sound (Web Audio). No audio files, no background music.
   Muted by default; the visitor opts in with the sound toggle (persisted locally). */

let ctx: AudioContext | null = null;
let enabled = false;
const listeners = new Set<(on: boolean) => void>();

export function isSoundOn() {
  return enabled;
}

export function initSound() {
  if (typeof window === "undefined") return;
  enabled = localStorage.getItem("bs-sound") === "on";
}

export function setSound(on: boolean) {
  enabled = on;
  try { localStorage.setItem("bs-sound", on ? "on" : "off"); } catch {}
  listeners.forEach((l) => l(on));
  if (on) blip("confirm");
}

export function onSoundChange(fn: (on: boolean) => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

type Kind = "tick" | "open" | "confirm" | "error";
const TONES: Record<Kind, [number, number, number]> = {
  // frequency, duration (s), gain
  tick: [1800, 0.025, 0.03],
  open: [660, 0.08, 0.04],
  confirm: [990, 0.12, 0.05],
  error: [180, 0.18, 0.06],
};

export function blip(kind: Kind = "tick") {
  if (!enabled || typeof window === "undefined") return;
  try {
    ctx ??= new AudioContext();
    const [freq, dur, gain] = TONES[kind];
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = kind === "error" ? "square" : "sine";
    osc.frequency.value = freq;
    if (kind === "confirm") osc.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + dur);
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch {}
}
