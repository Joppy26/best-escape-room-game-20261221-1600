// Shots staging: deterministic mid-game states for screenshots (?shot=cover).
import { giveItem } from './room-state.js';

export function stageShot(state, shot) {
  if (!shot) return state;
  state.codes = { lowRow: [4, 1, 7, 3], highTide: 4, flashes: 3 };
  state.dialTarget = 7;
  state.startedAt = performance.now() - 184000;
  state.lastProgressAt = performance.now();
  if (shot === 'cover' || shot === 'keypad' || shot === 'win') {
    state.flags.bootSearched = true;
    state.flags.lockerOpen = true;
    state.flags.crankFitted = true;
    state.flags.hatchOpen = true;
    state.flags.logbookRead = true;
    state.flags.lampLit = true;
    ['smallKey', 'crank', 'logbook', 'ironKey', 'fuse', 'chartCopy']
      .forEach((id) => giveItem(state, id));
    state.tideLevel = 1;
    state.locks.ironKey = true;
    state.keypadEntry = '417';
    state.dialValue = 5;
    state.message = 'Lock 1 open. Keypad shows 417 - the low row is 4-1-7-3. One digit left.';
    state.objective = 'Lock 1 open. Finish the keypad, then turn the tide dial.';
  }
  if (shot === 'clue') {
    state.flags.bootSearched = true;
    state.flags.lockerOpen = true;
    state.flags.logbookRead = true;
    state.flags.lampLit = true;
    ['smallKey', 'crank', 'logbook', 'fuse'].forEach((id) => giveItem(state, id));
    state.tideLevel = 2;
    state.message = 'Chart: LOW row 4-1-7-3 is the keypad. HIGH 4 + 3 flashes turns the dial.';
    state.objective = 'Read the chart and logbook. Then drain the tide.';
  }
  if (shot === 'keypad') {
    state.keypadEntry = '4173';
    state.message = 'Full low row entered: 4-1-7-3. Press OK to open Lock 2.';
  }
  if (shot === 'win') {
    state.tideLevel = 0;
    state.locks.keypad = true;
    state.locks.tideDial = true;
    state.keypadEntry = '';
    state.dialValue = 7;
    state.hintsUsed = 1;
    state.wonAt = performance.now();
    state.message = 'All three locks open. The keeper climbs into the light.';
    state.objective = 'Escaped. The tide keeps the room, not the keeper.';
  }
  return state;
}
