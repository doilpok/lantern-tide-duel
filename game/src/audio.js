// Tiny WebAudio synth: harbour bells, card snaps and tide washes.
// No audio files; every sound is a few oscillators shaped by an envelope.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.18, gain = 0.12, delay = 0, slide = 0 } = {}) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseWash(dur = 0.35, gain = 0.05) {
  const ac = ensureContext();
  if (!ac) return;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export const sfx = {
  select() { tone(660, { type: 'triangle', dur: 0.08, gain: 0.06 }); },
  play() { tone(392, { type: 'triangle', dur: 0.16 }); tone(587, { type: 'triangle', dur: 0.2, delay: 0.07 }); noiseWash(0.2, 0.03); },
  spell() { tone(880, { dur: 0.3, slide: 440, gain: 0.08 }); tone(1318, { dur: 0.34, delay: 0.09, gain: 0.06 }); },
  hit() { tone(140, { type: 'square', dur: 0.14, gain: 0.1, slide: -60 }); noiseWash(0.16, 0.07); },
  heroHit() { tone(98, { type: 'sawtooth', dur: 0.3, gain: 0.1, slide: -40 }); tone(196, { dur: 0.26, delay: 0.05 }); },
  heal() { tone(523, { dur: 0.22 }); tone(784, { dur: 0.3, delay: 0.1 }); },
  draw() { noiseWash(0.12, 0.04); tone(740, { type: 'triangle', dur: 0.07, gain: 0.04 }); },
  turn() { tone(494, { type: 'triangle', dur: 0.14 }); tone(659, { type: 'triangle', dur: 0.18, delay: 0.09 }); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.4, delay: i * 0.14, gain: 0.11 })); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.42, delay: i * 0.16, gain: 0.1 })); },
  denied() { tone(185, { type: 'square', dur: 0.12, gain: 0.06 }); },
};
