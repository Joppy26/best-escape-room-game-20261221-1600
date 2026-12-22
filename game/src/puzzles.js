// Puzzles: chained clues, real deduction. Boot key opens the locker; the
// crank drains the tide to reveal the iron key; the keypad code and dial
// number are DERIVED by combining the chart heights with the logbook's
// bell hour and flash count. No surface in the room states either answer.
import { giveItem, hasItem, locksOpen, bellHour, oppositeHour, HOURS } from './room-state.js';
import { sfx } from './audio.js';

// Order matters: small controls on the door are tested before the door.
export const HOTSPOTS = [
  { id: 'dialMinus', x: 928, y: 486, w: 58, h: 58, label: 'DIAL −' },
  { id: 'dialPlus', x: 1114, y: 486, w: 58, h: 58, label: 'DIAL +' },
  { id: 'dialSet', x: 1000, y: 486, w: 100, h: 58, label: 'SET DIAL' },
  { id: 'dial', x: 986, y: 330, w: 128, h: 128, label: 'TIDE DIAL' },
  { id: 'lock2', x: 924, y: 228, w: 252, h: 66, label: 'LOCK 2 · KEYPAD' },
  { id: 'lock1', x: 924, y: 146, w: 252, h: 66, label: 'LOCK 1 · IRON KEY' },
  { id: 'chart', x: 336, y: 82, w: 392, h: 216, label: 'TIDE CHART · inspect' },
  { id: 'logbook', x: 420, y: 398, w: 186, h: 92, label: 'LOGBOOK · read' },
  { id: 'lamp', x: 626, y: 372, w: 88, h: 124, label: 'DESK LAMP' },
  { id: 'locker', x: 34, y: 330, w: 152, h: 252, label: 'LOCKER' },
  { id: 'boot', x: 202, y: 486, w: 118, h: 96, label: 'BOOT' },
  { id: 'pump', x: 742, y: 352, w: 124, h: 210, label: 'PUMP' },
  { id: 'hatch', x: 372, y: 596, w: 252, h: 62, label: 'FLOOR HATCH' },
  { id: 'porthole', x: 64, y: 104, w: 172, h: 172, label: 'PORTHOLE' },
  { id: 'door', x: 900, y: 82, w: 300, h: 542, label: 'ESCAPE DOOR' },
];

export function hotspotAt(px, py) {
  return HOTSPOTS.find((h) => px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) || null;
}

function refreshObjective(state) {
  const f = state.flags;
  if (state.wonAt) state.objective = 'Escaped. The tide keeps the room, not the keeper.';
  else if (!f.bootSearched) state.objective = 'Search the room. Something small is hidden in plain sight.';
  else if (!f.lockerOpen) state.objective = 'The small key must fit something in this room.';
  else if (!f.logbookRead) state.objective = 'Read the logbook. Then study the tide chart.';
  else if (!f.lampLit) state.objective = 'Light the desk lamp. The keeper left a rule somewhere.';
  else if (state.tideLevel > 0) state.objective = 'Drain the tide with the pump. Watch the floor.';
  else if (!hasItem(state, 'ironKey')) state.objective = 'The floor is dry. Something was under the water.';
  else if (locksOpen(state) < 3) state.objective = `Open the three locks (${locksOpen(state)}/3). Derive, do not guess.`;
  else state.objective = 'All three locks open. Click the door and climb.';
}

function progress(state, message) {
  state.message = message;
  state.lastProgressAt = performance.now();
  refreshObjective(state);
}

function denied(state, message) {
  state.message = message;
  state.shake = 8;
  sfx.denied();
}

function openLock(state, which, message) {
  state.locks[which] = true;
  state.lockAnimAt[which] = performance.now();
  sfx.unlock();
  progress(state, message);
}

// ---- Progressive hints: press H again for a stronger nudge (max 3). ----
function hintStage(state) {
  const f = state.flags;
  if (!f.bootSearched) return 'boot';
  if (!f.lockerOpen) return 'locker';
  if (!f.logbookRead) return 'logbook';
  if (!f.lampLit) return 'lamp';
  if (!f.crankFitted || state.tideLevel > 0) return 'pump';
  if (!hasItem(state, 'ironKey')) return 'hatch';
  if (!state.locks.ironKey) return 'lock1';
  if (!state.locks.keypad) return 'keypad';
  if (!state.locks.tideDial) return 'dial';
  return 'door';
}

function hintText(state, stage, level) {
  const c = state.codes;
  const bell = String(bellHour(c)).padStart(2, '0');
  const opp = String(oppositeHour(c)).padStart(2, '0');
  const firstHeight = c.heights[c.bellIndex];
  const oppHeight = c.heights[(c.bellIndex + 4) % HOURS.length];
  const table = {
    boot: [
      'Hint: the keeper always hid a key where his feet would find it.',
      'Hint: click the boot by the locker.',
      'Hint: the boot holds a SMALL KEY. Click it.',
    ],
    locker: [
      'Hint: a small key, a tall locker. They belong together.',
      'Hint: click the locker to unlock it with the small key.',
      'Hint: the locker holds a crank, the logbook and a fuse.',
    ],
    logbook: [
      'Hint: the logbook is the only voice the keeper left. Read it.',
      'Hint: click the logbook on the desk (or in your inventory).',
      'Hint: note two things in it: the bell hour and the flash count.',
    ],
    lamp: [
      'Hint: the desk lamp is dead, but you are carrying its cure.',
      'Hint: click the lamp to fit the fuse. Then look under the desk glow.',
      'Hint: the lit lamp reveals the keeper rule painted behind the desk.',
    ],
    pump: [
      'Hint: the tide is hiding something in the floor.',
      'Hint: fit the crank on the pump, then keep clicking to drain.',
      'Hint: pump until the tide gauge reads level 0.',
    ],
    hatch: [
      'Hint: dry floorboards, one rectangle that does not match.',
      'Hint: click the floor hatch now that the water is gone.',
      'Hint: the hatch hides the IRON KEY for Lock 1.',
    ],
    lock1: [
      'Hint: Lock 1 is the honest lock. It just wants its key.',
      'Hint: click Lock 1 (or the door) to use the iron key.',
      'Hint: iron key in, turn, Lock 1 opens. Two derived locks remain.',
    ],
    keypad: [
      'Hint: the code is written nowhere. It is worked out from two sources.',
      'Hint: start at the bell hour on the chart. Take four readings in a row, add the flash count to each, keep the last digit.',
      `Hint: bell ${bell}:00, first height ${firstHeight}, flashes ${c.flashes}. First digit: ${firstHeight} + ${c.flashes}, last digit only. Repeat for the next three readings.`,
    ],
    dial: [
      'Hint: the dial remembers a different hour than the keypad does.',
      'Hint: find the reading twelve hours opposite the bell. The flashes pull it down.',
      `Hint: opposite hour ${opp}:00 reads ${oppHeight}. Dial = ${oppHeight} − ${c.flashes}, wrapping 0-9. Then press SET.`,
    ],
    door: [
      'Hint: three locks open. The stairs are waiting.',
      'Hint: click the escape door.',
      'Hint: click the door and climb into the light.',
    ],
  };
  return table[stage][Math.min(level, 3) - 1];
}

export function askHint(state) {
  const stage = hintStage(state);
  state.hintLevel = state.hintStage === stage ? Math.min(state.hintLevel + 1, 3) : 1;
  state.hintStage = stage;
  state.hintsUsed += 1;
  state.message = hintText(state, stage, state.hintLevel)
    + (state.hintLevel < 3 ? ' (H again: stronger hint)' : '');
  state.lastProgressAt = performance.now();
  sfx.click();
}

export function useHotspot(state, id) {
  if (state.wonAt || state.intro) return;
  const f = state.flags;
  if (id === 'porthole') {
    sfx.click();
    progress(state, 'Rain on brass glass. The sea is higher than the floor, and rising.');
  } else if (id === 'boot') {
    if (!f.bootSearched) {
      f.bootSearched = true;
      giveItem(state, 'smallKey');
      sfx.pickup();
      progress(state, 'Inside the boot: a SMALL KEY, still warm from hiding.');
    } else denied(state, 'The boot is empty now, and very wet.');
  } else if (id === 'locker') {
    if (f.lockerOpen) denied(state, 'The locker stands open. You took everything useful.');
    else if (!hasItem(state, 'smallKey')) denied(state, 'Locked. A small keyhole, green with salt.');
    else {
      f.lockerOpen = true;
      giveItem(state, 'crank');
      giveItem(state, 'logbook');
      giveItem(state, 'fuse');
      sfx.unlock();
      progress(state, 'Locker open: PUMP CRANK, LOGBOOK and a LAMP FUSE.');
    }
  } else if (id === 'chart') {
    giveItem(state, 'chartCopy');
    state.inspect = 'chart';
    sfx.paper();
    progress(state, 'Tide heights, every three hours. By itself, this is just weather.');
  } else if (id === 'logbook') {
    if (!hasItem(state, 'logbook')) denied(state, 'The desk copy is swollen shut. Find the keeper copy first.');
    else {
      f.logbookRead = true;
      state.inspect = 'logbook';
      sfx.paper();
      progress(state, 'Last entries, in a careful hand. Two numbers in here matter.');
    }
  } else if (id === 'lamp') {
    if (!hasItem(state, 'fuse')) denied(state, 'The desk lamp is dead. It needs a fuse.');
    else if (!f.lampLit) {
      f.lampLit = true;
      sfx.pickup();
      progress(state, 'Lamp lit. Painted behind the desk: “After the bell, four readings, lifted by flashes. Opposite tide, flashes fall away.”');
    } else denied(state, 'The lamp burns steady. The painted rule is still there.');
  } else if (id === 'pump') {
    if (!hasItem(state, 'crank')) denied(state, 'A pump with no crank. The tide wins for now.');
    else if (!f.crankFitted) {
      f.crankFitted = true;
      state.pumpAnimAt = performance.now();
      sfx.unlock();
      progress(state, 'Crank fitted. Click the pump again to drain the tide.');
    } else if (state.tideLevel > 0) {
      state.tideLevel -= 1;
      state.pumpAnimAt = performance.now();
      sfx.pump();
      progress(state, state.tideLevel === 0
        ? 'The last water gurgles away. A FLOOR HATCH is exposed.'
        : `You pump hard. Tide down to level ${state.tideLevel}. Keep going.`);
    } else denied(state, 'The floor is dry. The hatch is waiting.');
  } else if (id === 'hatch') {
    if (state.tideLevel > 0) denied(state, 'The hatch is under storm water. Drain the room first.');
    else if (!f.hatchOpen) {
      f.hatchOpen = true;
      giveItem(state, 'ironKey');
      sfx.pickup();
      progress(state, 'Under the hatch: the IRON KEY for Lock 1.');
    } else denied(state, 'The hatch is open and empty.');
  } else if (id === 'lock1') {
    if (state.locks.ironKey) denied(state, 'Lock 1 is already open.');
    else if (hasItem(state, 'ironKey')) openLock(state, 'ironKey', 'IRON KEY turns with a clunk. LOCK 1 OPENS.');
    else denied(state, 'Lock 1 wants an iron key. It is probably somewhere dry and hidden.');
  } else if (id === 'lock2') {
    if (state.locks.keypad) denied(state, 'Lock 2 is already open.');
    else {
      state.keypadOpen = true;
      sfx.click();
      progress(state, 'The keypad waits. Four digits, derived from chart and logbook.');
    }
  } else if (id === 'dialMinus' || id === 'dialPlus' || id === 'dial') {
    if (state.locks.tideDial) denied(state, 'Lock 3 is already open.');
    else {
      const step = id === 'dialMinus' ? 9 : 1;
      state.dialValue = (state.dialValue + step) % 10;
      sfx.dial();
      progress(state, `Tide dial turns to ${state.dialValue}. Press SET when your working says so.`);
    }
  } else if (id === 'dialSet') {
    if (state.locks.tideDial) denied(state, 'Lock 3 is already open.');
    else if (state.dialValue === state.dialTarget) {
      openLock(state, 'tideDial', `Dial ${state.dialValue}: opposite tide, flashes fallen away. LOCK 3 OPENS.`);
    } else denied(state, `Dial ${state.dialValue} grinds and refuses. Re-check the opposite hour.`);
  } else if (id === 'door') {
    if (locksOpen(state) === 3) {
      state.wonAt = performance.now();
      sfx.win();
      progress(state, 'The door swings open. Cold air, gulls, and the stairs up.');
    } else if (!state.locks.ironKey && hasItem(state, 'ironKey')) {
      openLock(state, 'ironKey', 'IRON KEY turns with a clunk. LOCK 1 OPENS. Two locks remain.');
    } else {
      denied(state, `${locksOpen(state)} of 3 locks open. The door still holds.`);
    }
  }
}

export function pressKey(state, key) {
  if (state.wonAt || state.intro || state.locks.keypad) return;
  if (key === 'C') {
    state.keypadEntry = '';
    sfx.click();
    progress(state, 'Keypad cleared.');
  } else if (key === 'OK') {
    if (state.keypadEntry === state.keypadCode) {
      state.keypadEntry = '';
      state.keypadOpen = false;
      openLock(state, 'keypad', 'Four derived digits, accepted first try or not. LOCK 2 OPENS.');
    } else {
      state.keypadEntry = '';
      denied(state, 'Wrong code. Bell hour, four readings, lifted by flashes.');
    }
  } else if (state.keypadEntry.length < 4) {
    state.keypadEntry += key;
    sfx.click();
    progress(state, `Keypad: ${state.keypadEntry.padEnd(4, '_')} - press OK to try it.`);
  }
}
