// audio.js — all sound is synthesized with WebAudio: card snaps, pot
// bubbles, a low tide bell, the FULL SERVICE chime. No audio files.
let ctx = null;
let muted = false;
export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const o = c.createOscillator(); const g = c.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), c.currentTime + dur);
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + dur);
}
export const sfx = {
  card: () => tone(620, 0.07, 'triangle', 0.05, 240),
  hit: () => { tone(150, 0.14, 'square', 0.07, -80); tone(90, 0.18, 'sine', 0.1, -40); },
  block: () => tone(320, 0.1, 'triangle', 0.07, -60),
  hurt: () => tone(220, 0.2, 'sawtooth', 0.06, -120),
  simmer: () => { tone(180, 0.3, 'sine', 0.06, 160); setTimeout(() => tone(240, 0.25, 'sine', 0.05, 180), 90); },
  bell: () => { tone(523, 0.7, 'sine', 0.07); tone(784, 0.9, 'sine', 0.05); },
  coin: () => { tone(990, 0.08, 'square', 0.04); setTimeout(() => tone(1320, 0.12, 'square', 0.04), 70); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.07), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.07), i * 160)),
  turn: () => tone(440, 0.09, 'triangle', 0.045, 90),
};
