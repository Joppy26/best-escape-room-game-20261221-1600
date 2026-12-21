// Small seeded PRNG so every run shuffles the keypad code and dial sequence,
// while ?seed=N (and the screenshot scenes) stay perfectly reproducible.

export function createRandom(seed) {
  let state = (seed >>> 0) || 1;
  function nextFloat() {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  }
  function nextInt(min, max) {
    return min + Math.floor(nextFloat() * (max - min + 1));
  }
  function shuffle(list) {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(nextFloat() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  function pick(list) {
    return list[Math.floor(nextFloat() * list.length)];
  }
  return { nextFloat, nextInt, shuffle, pick };
}
