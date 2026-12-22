// Room state: one flooded lighthouse signal room, its tide, locks and clock.
export const VIEW_W = 1280;
export const VIEW_H = 800;

export function makeCodes(rand) {
  const digit = () => 1 + Math.floor(rand() * 9);
  return {
    lowRow: [digit(), digit(), digit(), digit()],
    highTide: 2 + Math.floor(rand() * 4),
    flashes: 2 + Math.floor(rand() * 3),
  };
}

export function newRoom(seed) {
  let s = seed >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const codes = makeCodes(rand);
  return {
    codes,
    dialTarget: codes.highTide + codes.flashes,
    tideLevel: 2,
    items: [],
    flags: {
      bootSearched: false,
      lockerOpen: false,
      crankFitted: false,
      hatchOpen: false,
      logbookRead: false,
      lampLit: false,
    },
    locks: { ironKey: false, keypad: false, tideDial: false },
    keypadEntry: '',
    dialValue: 0,
    message: 'Storm water is rising through the floor. Find a way to drain the room.',
    objective: 'Lower the tide. Read the chart. Open all three locks.',
    hintsUsed: 0,
    startedAt: performance.now(),
    lastProgressAt: performance.now(),
    wonAt: 0,
    shake: 0,
    flash: 0,
  };
}

export function hasItem(state, id) {
  return state.items.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.items.push(id);
}

export function locksOpen(state) {
  return [state.locks.ironKey, state.locks.keypad, state.locks.tideDial]
    .filter(Boolean).length;
}

export function elapsedSeconds(state, now) {
  const end = state.wonAt || now;
  return Math.max(0, Math.floor((end - state.startedAt) / 1000));
}

export function formatClock(totalSeconds) {
  const m = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const s = String(totalSeconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function gradeFor(state, now) {
  const secs = elapsedSeconds(state, now);
  const score = secs + state.hintsUsed * 45;
  if (score < 150) return 'S - Keeper of the Light';
  if (score < 260) return 'A - Storm Runner';
  if (score < 420) return 'B - Tide Reader';
  return 'C - Still Breathing';
}
