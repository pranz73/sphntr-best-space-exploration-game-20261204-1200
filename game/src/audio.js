// audio.js — small WebAudio bleeps: thrust hum, scan ping, discovery chime, alarm.

let ctx = null;
let thrustOsc = null;
let thrustGain = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  const c = ensure();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  const t = c.currentTime + when;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export function playPing() { tone(880, 0.22, "sine", 0.10, 0, 1320); }
export function playChime() { tone(660, 0.25, "sine", 0.12); tone(990, 0.3, "sine", 0.10, 0.1); tone(1320, 0.4, "triangle", 0.08, 0.2); }
export function playAlarm() { tone(220, 0.18, "square", 0.06); tone(196, 0.22, "square", 0.06, 0.14); }

export function setThrust(on) {
  const c = ensure();
  if (!c) return;
  if (on && !thrustOsc) {
    thrustOsc = c.createOscillator();
    thrustGain = c.createGain();
    thrustOsc.type = "sawtooth";
    thrustOsc.frequency.value = 55;
    thrustGain.gain.value = 0.025;
    thrustOsc.connect(thrustGain).connect(c.destination);
    thrustOsc.start();
  } else if (!on && thrustOsc) {
    thrustOsc.stop();
    thrustOsc = null;
    thrustGain = null;
  }
}
