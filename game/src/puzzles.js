// Puzzles: chained clues. Boot key opens the locker, the crank drains the
// tide to reveal the iron key, the chart's low row is the keypad code, and
// the final dial combines the chart's high tide with the logbook's flashes.
import { giveItem, hasItem, locksOpen } from './room-state.js';
import { sfx } from './audio.js';

export const HOTSPOTS = [
  { id: 'boot', x: 196, y: 500, w: 104, h: 70, label: 'BOOT' },
  { id: 'locker', x: 36, y: 356, w: 140, h: 214, label: 'LOCKER' },
  { id: 'chart', x: 330, y: 104, w: 370, h: 196, label: 'TIDE CHART' },
  { id: 'logbook', x: 404, y: 452, w: 170, h: 84, label: 'LOGBOOK' },
  { id: 'lamp', x: 612, y: 420, w: 76, h: 116, label: 'LAMP' },
  { id: 'pump', x: 716, y: 386, w: 92, h: 186, label: 'PUMP' },
  { id: 'hatch', x: 360, y: 572, w: 220, h: 62, label: 'FLOOR HATCH' },
  { id: 'door', x: 824, y: 104, w: 220, h: 496, label: 'DOOR' },
  { id: 'dialMinus', x: 852, y: 500, w: 52, h: 52, label: '-' },
  { id: 'dialPlus', x: 964, y: 500, w: 52, h: 52, label: '+' },
];

export function hotspotAt(px, py) {
  // Dial buttons sit on the door, so test them before the door itself.
  const ordered = [...HOTSPOTS].sort((a, b) =>
    (a.id.startsWith('dial') ? 0 : 1) - (b.id.startsWith('dial') ? 0 : 1));
  return ordered.find((h) => px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) || null;
}

function progress(state, message) {
  state.message = message;
  state.lastProgressAt = performance.now();
}

function denied(state, message) {
  state.message = message;
  state.shake = 8;
  sfx.denied();
}

export function nextHint(state) {
  if (!state.flags.bootSearched) return 'Hint: the keeper always hid a key in his boot.';
  if (!state.flags.lockerOpen) return 'Hint: the small key fits the locker.';
  if (!state.flags.crankFitted) return 'Hint: fit the crank on the pump, then pump the tide down.';
  if (state.tideLevel > 0) return 'Hint: keep pumping until the floor hatch shows.';
  if (!hasItem(state, 'ironKey')) return 'Hint: open the floor hatch now that the water is gone.';
  if (!state.locks.ironKey) return 'Hint: click the door to use the iron key on Lock 1.';
  if (!state.locks.keypad) return 'Hint: the keypad code is the chart LOW row, left to right.';
  if (!state.locks.tideDial) return 'Hint: dial = HIGH tide + logbook flashes. Use - and + on Lock 3.';
  return 'Hint: all locks are open. Click the door and climb.';
}

export function useHotspot(state, id) {
  if (state.wonAt) return;
  const f = state.flags;
  if (id === 'boot') {
    if (!f.bootSearched) {
      f.bootSearched = true;
      giveItem(state, 'smallKey');
      sfx.pickup();
      progress(state, 'Inside the boot: a SMALL KEY. The locker is next.');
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
    sfx.click();
    progress(state, `Chart copied. LOW row ${state.codes.lowRow.join('-')}, HIGH tide ${state.codes.highTide}.`);
  } else if (id === 'logbook') {
    if (!hasItem(state, 'logbook')) denied(state, 'The desk logbook is swollen shut. Find the keeper copy first.');
    else {
      f.logbookRead = true;
      sfx.click();
      progress(state, `Logbook: "I count ${state.codes.flashes} flashes before the bell." That number matters.`);
    }
  } else if (id === 'lamp') {
    if (!hasItem(state, 'fuse')) denied(state, 'The desk lamp is dead. It needs a fuse.');
    else if (!f.lampLit) {
      f.lampLit = true;
      sfx.pickup();
      progress(state, 'Lamp lit. Painted under the desk: LOW ROW OPENS, HIGH PLUS FLASHES TURNS.');
    } else denied(state, 'The lamp burns steady against the storm.');
  } else if (id === 'pump') {
    if (!hasItem(state, 'crank')) denied(state, 'A pump with no crank. The tide wins for now.');
    else if (!f.crankFitted) {
      f.crankFitted = true;
      sfx.unlock();
      progress(state, 'Crank fitted. Click the pump again to drain the tide.');
    } else if (state.tideLevel > 0) {
      state.tideLevel -= 1;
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
  } else if (id === 'dialMinus' || id === 'dialPlus') {
    if (state.locks.tideDial) denied(state, 'Lock 3 is already open.');
    else {
      state.dialValue = (state.dialValue + (id === 'dialPlus' ? 1 : 9)) % 10;
      sfx.dial();
      if (state.dialValue === state.dialTarget && state.locks.keypad) {
        state.locks.tideDial = true;
        sfx.unlock();
        progress(state, `Dial ${state.dialValue}: high tide plus flashes. LOCK 3 OPENS.`);
      } else if (state.dialValue === state.dialTarget) {
        progress(state, `Dial ${state.dialValue} feels right, but Lock 2 must open first.`);
      } else {
        progress(state, `Tide dial turns to ${state.dialValue}. It wants high tide + flashes.`);
      }
    }
  } else if (id === 'door') {
    if (locksOpen(state) === 3) {
      state.wonAt = performance.now();
      sfx.win();
      progress(state, 'The door swings open. Cold air, gulls, and the stairs up.');
    } else if (!state.locks.ironKey && hasItem(state, 'ironKey')) {
      state.locks.ironKey = true;
      sfx.unlock();
      progress(state, 'IRON KEY turns. LOCK 1 OPENS. Two locks remain.');
    } else if (!state.locks.ironKey) denied(state, 'Lock 1 wants an iron key. The other locks watch.');
    else denied(state, `${locksOpen(state)} of 3 locks open. The door still holds.`);
  }
}

export function pressKey(state, key) {
  if (state.wonAt || state.locks.keypad) return;
  if (key === 'C') {
    state.keypadEntry = '';
    sfx.click();
    progress(state, 'Keypad cleared.');
  } else if (key === 'OK') {
    if (state.keypadEntry === state.codes.lowRow.join('')) {
      state.locks.keypad = true;
      sfx.unlock();
      progress(state, 'The low row was the code. LOCK 2 OPENS.');
      if (state.dialValue === state.dialTarget && !state.locks.tideDial) {
        state.locks.tideDial = true;
        progress(state, 'LOCK 2 OPENS, and the waiting dial clicks: LOCK 3 OPENS too.');
      }
    } else {
      state.keypadEntry = '';
      denied(state, 'Wrong code. The chart LOW row, left to right.');
    }
  } else if (state.keypadEntry.length < 4) {
    state.keypadEntry += key;
    sfx.click();
    progress(state, `Keypad: ${state.keypadEntry.padEnd(4, '_')} - press OK to try it.`);
  }
}

export function askHint(state) {
  state.hintsUsed += 1;
  state.message = nextHint(state);
  state.lastProgressAt = performance.now();
  sfx.click();
}
