// Audio: small synthesized clicks, clunks and water, no audio files.
let ctx = null;

function ensureAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function playTone(freq, seconds, type = 'sine', gain = 0.06, slideTo = 0) {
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

export const sfx = {
  click: () => playTone(660, 0.07, 'triangle', 0.05),
  pickup: () => { playTone(523, 0.1, 'triangle', 0.06); setTimeout(() => playTone(784, 0.14, 'triangle', 0.06), 80); },
  unlock: () => { playTone(196, 0.18, 'square', 0.05, 98); setTimeout(() => playTone(880, 0.16, 'triangle', 0.06), 130); },
  denied: () => playTone(140, 0.22, 'sawtooth', 0.045, 90),
  pump: () => playTone(320, 0.5, 'sine', 0.07, 120),
  dial: () => playTone(440, 0.06, 'square', 0.035),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => playTone(f, 0.3, 'triangle', 0.07), i * 140)),
};
