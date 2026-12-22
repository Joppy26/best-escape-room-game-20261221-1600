// Shots staging: deterministic, visually distinct states for screenshots.
//   ?shot=cover  fresh room, intro card, tide high, all locks shut
//   ?shot=clue   mid-game, chart inspect modal open, lamp lit
//   ?shot=keypad keypad close-up modal, three derived digits entered
//   ?shot=win    door swung open onto dawn, graded win panel
// Codes are set once and the keypad/dial answers are derived from them by
// the same functions the game uses, so staged states are always solvable.
import { giveItem, deriveKeypad, deriveDial } from './room-state.js';

export function stageShot(state, shot) {
  if (!shot) return state;
  state.codes = { heights: [3, 7, 2, 8, 5, 1, 6, 4], bellIndex: 2, flashes: 3 };
  state.keypadCode = deriveKeypad(state.codes); // bell 06: 2,8,5,1 +3 -> 5184
  state.dialTarget = deriveDial(state.codes); // opposite 18: 6 - 3 -> 3
  const now = performance.now();
  state.lastProgressAt = now;

  if (shot === 'cover') {
    state.intro = true;
    state.startedAt = now;
    state.tideLevel = 2;
    return state;
  }

  state.intro = false;

  if (shot === 'clue' || shot === 'logbook') {
    state.startedAt = now - 107000;
    state.flags.bootSearched = true;
    state.flags.lockerOpen = true;
    state.flags.logbookRead = true;
    state.flags.lampLit = true;
    ['smallKey', 'crank', 'logbook', 'fuse', 'chartCopy'].forEach((id) => giveItem(state, id));
    state.tideLevel = 1;
    state.inspect = shot === 'logbook' ? 'logbook' : 'chart';
    state.message = 'Chart heights plus the logbook bell and flashes. The code is worked out, not read off.';
    state.objective = 'Combine chart and logbook. Then drain the tide.';
  }

  if (shot === 'keypad') {
    state.startedAt = now - 192000;
    state.flags.bootSearched = true;
    state.flags.lockerOpen = true;
    state.flags.crankFitted = true;
    state.flags.hatchOpen = true;
    state.flags.logbookRead = true;
    state.flags.lampLit = true;
    ['smallKey', 'crank', 'logbook', 'ironKey', 'fuse', 'chartCopy']
      .forEach((id) => giveItem(state, id));
    state.tideLevel = 0;
    state.locks.ironKey = true;
    state.keypadOpen = true;
    state.keypadEntry = state.keypadCode.slice(0, 3);
    state.dialValue = 1;
    state.message = 'Lock 1 open. Three derived digits in. One reading left to work out.';
    state.objective = 'Finish the keypad, then set the tide dial.';
  }

  if (shot === 'win') {
    state.flags.bootSearched = true;
    state.flags.lockerOpen = true;
    state.flags.crankFitted = true;
    state.flags.hatchOpen = true;
    state.flags.logbookRead = true;
    state.flags.lampLit = true;
    ['smallKey', 'crank', 'logbook', 'ironKey', 'fuse', 'chartCopy']
      .forEach((id) => giveItem(state, id));
    state.tideLevel = 0;
    state.locks.ironKey = true;
    state.locks.keypad = true;
    state.locks.tideDial = true;
    state.dialValue = state.dialTarget;
    state.hintsUsed = 1;
    state.wonAt = now - 1800; // door fully swung
    state.startedAt = state.wonAt - 245000;
    state.message = 'All three locks open. The keeper climbs into the light.';
    state.objective = 'Escaped. The tide keeps the room, not the keeper.';
  }
  return state;
}
