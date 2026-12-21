// Screenshot scenes behind ?shot=cover|keypad|clue|win. Each stages a
// reachable moment of a real run (same flags the rules produce), so the
// frame is the game itself, deterministically.
import { SCREEN_PLAY, SCREEN_WIN } from './render.js';
import { say } from './room.js';

function midEscape(state) {
  const f = state.flags;
  f.canTaken = true;
  f.orchidBloomed = true;
  f.keyTaken = true;
  f.shearsTaken = true;
  f.drawerCut = true;
  f.prismTaken = true;
  f.prismPlaced = true;
  f.chartRead = true;
  f.catPetted = 2;
  state.inventory.add('can');
  state.inventory.add('shears');
  state.inventory.add('brassKey');
  state.locks.key = true;
  state.elapsed = 154;
  state.hintsUsed = 1;
  state.animT = 6.4;
  return state;
}

export function stageShot(name, state) {
  if (name === 'keypad') {
    midEscape(state);
    state.modal = 'keypad';
    state.keypadEntry = state.puzzles.keypadCode.slice(0, 2);
    say(state, 'Entering the code from the star chart and pot tags…');
    return { screen: SCREEN_PLAY, best: 187 };
  }
  if (name === 'clue') {
    midEscape(state);
    state.locks.key = false;
    state.modal = 'chart';
    state.elapsed = 96;
    say(state, 'The clue was in plain sight all along: chart order + pot tags.');
    return { screen: SCREEN_PLAY, best: 187 };
  }
  if (name === 'win') {
    midEscape(state);
    state.locks.keypad = true;
    state.locks.dial = true;
    state.escaped = true;
    state.elapsed = 187;
    state.flags.catPetted = 3;
    return { screen: SCREEN_WIN, best: 187 };
  }
  // cover: richest mid-game frame — whole room, rainbow from the prism,
  // brass lock open, inventory full, star chart + pot tags readable.
  midEscape(state);
  say(state, 'Rainbow revealed! Now the colour dial, then the keypad code from the chart.');
  return { screen: SCREEN_PLAY, best: 187 };
}
