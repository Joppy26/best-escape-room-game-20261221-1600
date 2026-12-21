// Synthesised sound only: clicks, chimes, water, snips, lock clunks and the
// dawn chorus on escape. No audio files, no network.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function unlock() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }

  function tone(freq, dur, type = 'sine', gain = 0.12, delay = 0, slideTo = null) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noiseBurst(dur, gain = 0.08, delay = 0, lowpass = 1200) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const amp = ctx.createGain();
    amp.gain.value = gain;
    src.connect(filter).connect(amp).connect(ctx.destination);
    src.start(t0);
  }

  return {
    get muted() { return muted; },
    unlock,
    setMuted(value) { muted = value; },
    click() { tone(660, 0.07, 'triangle', 0.08); },
    hover() { tone(990, 0.04, 'sine', 0.03); },
    pickup() { tone(523, 0.12, 'triangle', 0.1); tone(784, 0.16, 'triangle', 0.1, 0.08); },
    denied() { tone(180, 0.18, 'square', 0.05, 0, 130); },
    keyBeep(digit) { tone(620 + digit * 45, 0.09, 'sine', 0.09); },
    dialTurn(step) { tone(392 * Math.pow(1.122, step), 0.14, 'triangle', 0.1); noiseBurst(0.05, 0.03, 0, 2400); },
    water() { noiseBurst(0.55, 0.1, 0, 900); tone(330, 0.4, 'sine', 0.04, 0.05, 220); },
    snip() { noiseBurst(0.07, 0.12, 0, 5200); noiseBurst(0.07, 0.1, 0.13, 5200); },
    bloom() { [659, 880, 1175].forEach((f, i) => tone(f, 0.35, 'sine', 0.08, i * 0.11)); },
    prism() { [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.5, 'sine', 0.06, i * 0.09)); },
    lockOpen() {
      noiseBurst(0.09, 0.14, 0, 1800);
      tone(196, 0.25, 'triangle', 0.14, 0.02);
      tone(880, 0.3, 'sine', 0.09, 0.12);
      tone(1319, 0.4, 'sine', 0.08, 0.24);
    },
    catPurr() { for (let i = 0; i < 6; i++) tone(72, 0.09, 'sawtooth', 0.035, i * 0.11); },
    escape() {
      [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.7, 'triangle', 0.1, i * 0.14));
      noiseBurst(0.8, 0.03, 0.2, 6000);
    },
  };
}
