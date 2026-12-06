// audio.js — tiny WebAudio bleeps, no external files.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.12, when = 0) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  const t = c.currentTime + when;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  scanDone() { tone(660, 0.12); tone(880, 0.16, 'sine', 0.12, 0.09); },
  wonder() { tone(523, 0.2); tone(659, 0.2, 'sine', 0.12, 0.12); tone(784, 0.3, 'sine', 0.14, 0.24); tone(1046, 0.4, 'sine', 0.12, 0.38); },
  dock() { tone(392, 0.14, 'triangle'); tone(523, 0.2, 'triangle', 0.12, 0.1); },
  buy() { tone(784, 0.1, 'square', 0.06); tone(1174, 0.14, 'square', 0.06, 0.07); },
  alarm() { tone(196, 0.22, 'sawtooth', 0.09); tone(196, 0.22, 'sawtooth', 0.09, 0.26); },
  contract() { tone(587, 0.12); tone(880, 0.22, 'sine', 0.12, 0.1); },
};
