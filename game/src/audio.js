// Audio: synthesized clicks, clunks, pump water and soft rain. No files.
let ctx = null;
let muted = false;
let rainNodes = null;

function ensureAudio() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function isMuted() { return muted; }

export function toggleMute() {
  muted = !muted;
  if (rainNodes) rainNodes.gain.gain.value = muted ? 0 : 0.018;
  return muted;
}

// Gentle looping rain/water noise, started on the first user gesture.
export function startAmbience() {
  const ac = ensureAudio();
  if (!ac || rainNodes) return;
  const len = ac.sampleRate * 2;
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.92 + white * 0.08;
    data[i] = last * 3.2;
  }
  const src = ac.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  const gain = ac.createGain();
  gain.gain.value = muted ? 0 : 0.018;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
  rainNodes = { src, gain };
}

export function playTone(freq, seconds, type = 'sine', gain = 0.06, slideTo = 0) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + seconds);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + seconds + 0.02);
}

function noiseBurst(seconds, gain, freqFrom, freqTo) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * seconds);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 0.8;
  const t = ac.currentTime;
  filter.frequency.setValueAtTime(freqFrom, t);
  filter.frequency.exponentialRampToValueAtTime(freqTo, t + seconds);
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export const sfx = {
  click: () => playTone(660, 0.07, 'triangle', 0.045),
  paper: () => noiseBurst(0.18, 0.05, 2400, 900),
  pickup: () => { playTone(523, 0.1, 'triangle', 0.055); setTimeout(() => playTone(784, 0.14, 'triangle', 0.055), 80); },
  unlock: () => { playTone(196, 0.18, 'square', 0.05, 98); noiseBurst(0.12, 0.06, 1800, 500); setTimeout(() => playTone(880, 0.16, 'triangle', 0.055), 130); },
  denied: () => playTone(140, 0.22, 'sawtooth', 0.04, 90),
  pump: () => { noiseBurst(0.7, 0.09, 500, 160); playTone(320, 0.55, 'sine', 0.06, 110); },
  dial: () => playTone(440, 0.06, 'square', 0.03),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => playTone(f, 0.32, 'triangle', 0.065), i * 150)),
};
