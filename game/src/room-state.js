// Room state: one flooded lighthouse signal room, its tide, locks and clock.
//
// Deduction design (nothing in the room states an answer):
//   - The wall chart lists a tide HEIGHT for every three hours.
//   - The logbook records the hour the bell struck and how many lamp
//     flashes followed it.
//   - Keypad: take the four chart readings starting at the bell hour,
//     add the flash count to each, keep the last digit.
//   - Tide dial: the reading twelve hours opposite the bell, minus the
//     flash count (wrapping 0-9).
// The lamp-lit note under the desk states that rule in words only.
export const VIEW_W = 1280;
export const VIEW_H = 800;
export const HOURS = [0, 3, 6, 9, 12, 15, 18, 21];

export function makeCodes(rand) {
  return {
    heights: HOURS.map(() => 1 + Math.floor(rand() * 9)),
    bellIndex: Math.floor(rand() * HOURS.length),
    flashes: 2 + Math.floor(rand() * 3), // 2..4
  };
}

export function deriveKeypad(codes) {
  let out = '';
  for (let i = 0; i < 4; i++) {
    const h = codes.heights[(codes.bellIndex + i) % HOURS.length];
    out += String((h + codes.flashes) % 10);
  }
  return out;
}

export function deriveDial(codes) {
  const opposite = codes.heights[(codes.bellIndex + 4) % HOURS.length];
  return (opposite - codes.flashes + 10) % 10;
}

export function bellHour(codes) {
  return HOURS[codes.bellIndex];
}

export function oppositeHour(codes) {
  return HOURS[(codes.bellIndex + 4) % HOURS.length];
}

export function newRoom(seed) {
  let s = seed >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const codes = makeCodes(rand);
  const now = performance.now();
  return {
    codes,
    keypadCode: deriveKeypad(codes),
    dialTarget: deriveDial(codes),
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
    lockAnimAt: { ironKey: 0, keypad: 0, tideDial: 0 },
    keypadEntry: '',
    dialValue: 0,
    intro: true,
    inspect: null, // null | 'chart' | 'logbook'
    keypadOpen: false,
    hoverId: null,
    message: 'Storm water is rising through the floor. Three locks, one door.',
    objective: 'Search the room. Lower the tide. Work out the codes.',
    hintsUsed: 0,
    hintStage: '',
    hintLevel: 0,
    startedAt: now,
    lastProgressAt: now,
    pumpAnimAt: 0,
    wonAt: 0,
    shake: 0,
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
  if (state.intro) return 0;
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
  if (score < 180) return 'S - Keeper of the Light';
  if (score < 300) return 'A - Storm Runner';
  if (score < 480) return 'B - Tide Reader';
  return 'C - Still Breathing';
}
