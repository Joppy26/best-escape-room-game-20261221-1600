// Room state and rules: hotspots, item use, the three locks, objectives and
// hints. Rendering lives in render.js; this file decides what a click means.
import { DIFFICULTIES, ROOM_VARIANTS } from './config.js';
import { createInventory, ITEMS } from './inventory.js';
import {
  checkDialPress, checkKeypadEntry, describeChartClue, describeDialClue, generatePuzzles,
} from './puzzles.js';

// Fixed furniture geometry (1280x720 frame). render.js paints exactly these.
export const GEO = {
  bookshelf: { x: 36, y: 150, w: 184, h: 412 },
  drawer: { x: 56, y: 452, w: 144, h: 92 },
  fountain: { x: 238, y: 372, w: 196, h: 232 },
  chart: { x: 452, y: 146, w: 300, h: 176 },
  bench: { x: 444, y: 470, w: 316, h: 132 },
  telescope: { x: 766, y: 330, w: 128, h: 272 },
  prismStand: { x: 796, y: 238, w: 72, h: 96 },
  door: { x: 908, y: 148, w: 168, h: 486 },
  keypadPanel: { x: 1096, y: 196, w: 132, h: 168 },
  dialPanel: { x: 1096, y: 388, w: 132, h: 168 },
  cat: { x: 1124, y: 542, w: 130, h: 56 },
};

// The four labelled pots on the bench, left to right (FLOWERS order).
export function potRect(index) {
  return { x: 462 + index * 76, y: 392, w: 68, h: 92 };
}

export function createRoom(random, difficultyIndex = 0, variantIndex = 0) {
  const state = {};
  resetRoom(state, random, difficultyIndex, variantIndex);
  return state;
}

export function resetRoom(state, random, difficultyIndex = state.difficultyIndex ?? 0, variantIndex = state.variantIndex ?? 0) {
  state.difficultyIndex = difficultyIndex;
  state.variantIndex = variantIndex;
  state.difficulty = DIFFICULTIES[difficultyIndex];
  state.variant = ROOM_VARIANTS[variantIndex];
  state.puzzles = generatePuzzles(random);
  state.inventory = createInventory();
  state.locks = { key: false, keypad: false, dial: false };
  state.flags = {
    canTaken: false, orchidBloomed: false, keyTaken: false,
    shearsTaken: false, drawerCut: false, prismTaken: false, prismPlaced: false,
    chartRead: false, catPetted: 0,
  };
  state.elapsed = 0;
  state.hintPenalty = 0;
  state.hintsUsed = 0;
  state.keypadEntry = '';
  state.dialPressed = [];
  state.modal = null; // null | 'keypad' | 'dial' | 'chart' | 'help'
  state.message = 'Locked in at midnight. Three locks on the iron door.';
  state.messageTimer = 6;
  state.toast = '';
  state.toastTimer = 0;
  state.hoverId = null;
  state.focusId = null;
  state.escaped = false;
  state.shake = 0;
  return state;
}

export function locksRemaining(state) {
  return Object.values(state.locks).filter((open) => !open).length;
}

export function totalSeconds(state) {
  return state.elapsed + state.hintPenalty;
}

export function say(state, message, toast = '') {
  state.message = message;
  state.messageTimer = 7;
  if (toast) { state.toast = toast; state.toastTimer = 3.2; }
}

export function objectiveLine(state) {
  const vague = state.difficulty.vagueObjectives;
  const f = state.flags;
  if (state.escaped) return 'You are out. Dawn, birdsong, freedom.';
  if (locksRemaining(state) === 0) return 'All three locks are open — click the iron door!';
  if (!f.canTaken) return vague ? 'Look around. Tools first.' : 'Take the watering can by the fountain.';
  if (!state.inventory.has('canFull') && !f.orchidBloomed) {
    return vague ? 'Something here is thirsty.' : 'Fill the can at the fountain, then water the dry orchid.';
  }
  if (!f.orchidBloomed) return vague ? 'Something here is thirsty.' : 'Water the dry orchid pot (first pot on the bench).';
  if (!f.keyTaken) return 'The orchid bloomed — take the brass key from its pot.';
  if (!state.locks.key) return vague ? 'One lock wants the brass key.' : 'Select the brass key, then click the door keyhole.';
  if (!f.shearsTaken) return vague ? 'Something sharp is shelved nearby.' : 'Take the pruning shears from the bookshelf.';
  if (!f.drawerCut) return vague ? 'Ivy is hiding something.' : 'Select the shears and cut the ivy off the bookshelf drawer.';
  if (!f.prismTaken) return 'Open the drawer and take the glass prism.';
  if (!f.prismPlaced) return vague ? 'Moonlight wants splitting.' : 'Place the prism on the stand in the moonbeam.';
  if (!state.locks.dial) return vague ? 'Follow the rainbow on the dial.' : 'Press the dial colours in the rainbow order.';
  if (!state.locks.keypad) return vague ? 'The chart and the pots agree.' : 'Read the star chart + pot tags, then enter the keypad code.';
  return 'Click the iron door.';
}

const HINTS = [
  'The watering can sits by the fountain. Fill it there.',
  'Water the dry orchid (first pot). Something brass hides in its soil.',
  'Select the brass key in your inventory, then click the keyhole.',
  'Pruning shears are on the bookshelf. The ivy drawer wants cutting.',
  'The drawer holds a glass prism. Put it on the stand in the moonbeam.',
  'The rainbow spots give the dial colour order. Press them on the dial.',
  'Star chart order + the digit on each pot tag = the keypad code.',
  'All locks open? Click the door and walk into dawn.',
];

export function useHint(state) {
  const vague = state.difficulty.vagueObjectives;
  const f = state.flags;
  let index = 7;
  if (!f.canTaken || (!state.inventory.has('canFull') && !f.orchidBloomed)) index = 0;
  else if (!f.orchidBloomed || !f.keyTaken) index = 1;
  else if (!state.locks.key) index = 2;
  else if (!f.shearsTaken || !f.drawerCut) index = 3;
  else if (!f.prismTaken || !f.prismPlaced) index = 4;
  else if (!state.locks.dial) index = 5;
  else if (!state.locks.keypad) index = 6;
  state.hintsUsed += 1;
  state.hintPenalty += state.difficulty.hintCostSeconds;
  const cost = state.difficulty.hintCostSeconds
    ? ` (+${state.difficulty.hintCostSeconds}s)` : '';
  say(state, `Hint${cost}: ${HINTS[index]}`, vague ? 'Hint used' : '');
  return 'click';
}

export function hotspots(state) {
  const f = state.flags;
  const list = [
    { id: 'chart', ...GEO.chart, label: 'Star chart — read the clue' },
    { id: 'fountain', ...GEO.fountain, label: state.inventory.has('can') ? 'Fountain — fill the can' : 'Fountain' },
    { id: 'bookshelf', x: GEO.bookshelf.x, y: GEO.bookshelf.y, w: GEO.bookshelf.w, h: 300, label: f.shearsTaken ? 'Bookshelf of botany books' : 'Bookshelf — take the pruning shears' },
    { id: 'drawer', ...GEO.drawer, label: f.drawerCut ? (f.prismTaken ? 'Empty drawer' : 'Drawer — take the glass prism') : 'Ivy-covered drawer' },
    { id: 'telescope', ...GEO.telescope, label: 'Telescope — peek at the moon' },
    { id: 'prismStand', ...GEO.prismStand, label: f.prismPlaced ? 'Prism splitting the moonbeam' : 'Empty prism stand in the moonbeam' },
    { id: 'door', ...GEO.door, label: locksRemaining(state) === 0 ? 'Iron door — OPEN IT' : `Iron door — ${locksRemaining(state)} lock(s) shut` },
    { id: 'keypadPanel', ...GEO.keypadPanel, label: state.locks.keypad ? 'Keypad lock — OPEN' : 'Keypad lock — enter the code' },
    { id: 'dialPanel', ...GEO.dialPanel, label: state.locks.dial ? 'Colour dial lock — OPEN' : 'Colour dial lock' },
    { id: 'cat', ...GEO.cat, label: 'Miso the cat — pet her' },
  ];
  if (!f.canTaken) list.push({ id: 'can', x: 196, y: 540, w: 72, h: 72, label: 'Watering can — take it' });
  for (let i = 0; i < 4; i++) {
    const names = ['Orchid pot', 'Fern pot', 'Rose pot', 'Lily pot'];
    list.push({ id: `pot${i}`, ...potRect(i), label: i === 0 && !f.orchidBloomed ? 'Dry orchid pot — it looks thirsty' : `${names[i]} — read its tag` });
  }
  return list;
}

export function hotspotAt(state, x, y) {
  // Later entries are smaller/foreground, so test in reverse.
  const list = hotspots(state);
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

function openLock(state, which, toast) {
  state.locks[which] = true;
  const left = locksRemaining(state);
  say(state, left === 0
    ? 'CLUNK! The last lock opens. Click the iron door!'
    : `CLUNK! Lock open. ${left} lock${left === 1 ? '' : 's'} to go.`, toast);
  return 'lockOpen';
}

export function activateHotspot(state, id) {
  const f = state.flags;
  const inv = state.inventory;
  const selected = inv.selected;

  switch (id) {
    case 'can':
      f.canTaken = true;
      inv.add('can');
      say(state, 'Took the watering can. It is empty — the fountain burbles nearby.', '+ Watering can');
      return 'pickup';
    case 'fountain':
      if (inv.has('can')) {
        inv.replace('can', 'canFull');
        say(state, 'Filled the can with fountain water. Something dry wants this.', 'Can filled');
        return 'water';
      }
      if (inv.has('canFull')) { say(state, 'The can is already full. The dry orchid is waiting.'); return 'click'; }
      say(state, 'A marble fountain. A goldfish judges you silently.');
      return 'water';
    case 'pot0':
      if (!f.orchidBloomed) {
        if (inv.has('canFull') && (selected === 'canFull' || selected === null)) {
          f.orchidBloomed = true;
          inv.replace('canFull', 'can');
          say(state, 'The orchid drinks, shudders — and blooms! Something brass glints in the soil. Click the pot again.', 'Orchid bloomed!');
          return 'bloom';
        }
        say(state, 'A bone-dry orchid. Its tag reads ORCHID with a digit. It needs water first.');
        return 'denied';
      }
      if (!f.keyTaken) {
        f.keyTaken = true;
        inv.add('brassKey');
        say(state, 'A brass key was buried in the orchid pot!', '+ Brass key');
        return 'pickup';
      }
      say(state, `Blooming orchid. Tag: ORCHID · ${state.puzzles.flowerDigits.orchid}`);
      return 'click';
    case 'pot1': case 'pot2': case 'pot3': {
      const flower = ['orchid', 'fern', 'rose', 'lily'][Number(id.slice(3))];
      say(state, `Tag: ${flower.toUpperCase()} · ${state.puzzles.flowerDigits[flower]}. ${describeChartClue(state.puzzles)}`);
      return 'click';
    }
    case 'chart':
      f.chartRead = true;
      state.modal = 'chart';
      say(state, describeChartClue(state.puzzles));
      return 'click';
    case 'bookshelf':
      if (!f.shearsTaken) {
        f.shearsTaken = true;
        inv.add('shears');
        say(state, 'Took the pruning shears from between "Ferns & Feelings" and "Moon Gardening".', '+ Pruning shears');
        return 'pickup';
      }
      say(state, 'Botany books, a pressed leaf, and a bookmark that says "the chart knows".');
      return 'click';
    case 'drawer':
      if (!f.drawerCut) {
        if (inv.has('shears') && (selected === 'shears' || selected === null)) {
          f.drawerCut = true;
          say(state, 'Snip, snip. The ivy falls away. The drawer slides open — click it again.', 'Drawer opened');
          return 'snip';
        }
        say(state, 'A drawer sealed shut by thick ivy. Something sharp would help.');
        return 'denied';
      }
      if (!f.prismTaken) {
        f.prismTaken = true;
        inv.add('prism');
        say(state, 'Inside: a glass prism, cold as moonlight.', '+ Glass prism');
        return 'pickup';
      }
      say(state, 'Empty drawer. A faint smell of lavender.');
      return 'click';
    case 'prismStand':
      if (f.prismPlaced) {
        say(state, describeDialClue(state.puzzles));
        return 'prism';
      }
      if (inv.has('prism') && (selected === 'prism' || selected === null)) {
        f.prismPlaced = true;
        inv.remove('prism');
        say(state, `The prism catches the moonbeam and throws a rainbow on the wall. ${describeDialClue(state.puzzles)}`, 'Rainbow revealed!');
        return 'prism';
      }
      say(state, 'A brass stand angled at the moonbeam. It is shaped to hold a prism.');
      return 'denied';
    case 'telescope':
      say(state, f.chartRead
        ? 'Through the telescope: the same four bright stars as the chart, in the same order.'
        : 'Through the telescope: four bright stars. Someone charted them on the wall…');
      return 'click';
    case 'cat':
      f.catPetted += 1;
      say(state, f.catPetted === 1
        ? 'Miso purrs and headbutts the orchid pot. Hint taken, Miso.'
        : f.catPetted === 3
          ? 'Miso rolls over. She has seen every escape. She believes in you.'
          : 'Miso purrs. Morale +1.');
      return 'catPurr';
    case 'door':
      if (locksRemaining(state) === 0) {
        state.escaped = true;
        say(state, 'The iron door swings wide. Dawn!');
        return 'escape';
      }
      if (!state.locks.key && inv.has('brassKey') && (selected === 'brassKey' || selected === null)) {
        return openLock(state, 'key', 'Brass lock OPEN'); // key stays in the inventory
      }
      state.shake = 0.35;
      say(state, `Rattle. ${locksRemaining(state)} lock(s) still shut: ${[
        !state.locks.key && 'brass key', !state.locks.keypad && 'keypad', !state.locks.dial && 'colour dial',
      ].filter(Boolean).join(', ')}.`);
      return 'denied';
    case 'keypadPanel':
      if (state.locks.keypad) { say(state, 'Keypad lock is open, its light green.'); return 'click'; }
      state.modal = 'keypad';
      state.keypadEntry = '';
      say(state, 'A 4-digit keypad. The chart and the pot tags know the code.');
      return 'click';
    case 'dialPanel':
      if (state.locks.dial) { say(state, 'Colour dial lock is open, its light green.'); return 'click'; }
      state.modal = 'dial';
      state.dialPressed = [];
      say(state, f.prismPlaced ? describeDialClue(state.puzzles) : 'A colour dial. Four presses. But in what order? Moonlight might know.');
      return 'click';
    default:
      return 'click';
  }
}

export function pressKeypadDigit(state, digit) {
  if (state.locks.keypad || state.keypadEntry.length >= 4) return 'denied';
  state.keypadEntry += String(digit);
  const verdict = checkKeypadEntry(state.keypadEntry, state.puzzles.keypadCode);
  if (verdict === 'open') {
    state.modal = null;
    return openLock(state, 'keypad', 'Keypad lock OPEN');
  }
  if (verdict === 'wrong') {
    state.keypadEntry = '';
    state.shake = 0.35;
    say(state, 'Buzz! Wrong code. Chart order first, then each pot tag digit.');
    return 'denied';
  }
  return 'keyBeep';
}

export function clearKeypad(state) {
  state.keypadEntry = '';
  return 'click';
}

export function pressDialColour(state, colourId) {
  if (state.locks.dial) return 'denied';
  const { result, pressed } = checkDialPress(state.puzzles.dialSequence, state.dialPressed, colourId);
  state.dialPressed = pressed;
  if (result === 'open') {
    state.modal = null;
    return openLock(state, 'dial', 'Dial lock OPEN');
  }
  if (result === 'wrong') {
    state.shake = 0.35;
    say(state, state.flags.prismPlaced
      ? `Clunk — wrong colour, dial resets. ${describeDialClue(state.puzzles)}`
      : 'Clunk — wrong colour, dial resets. You need the rainbow order first.');
    return 'denied';
  }
  return 'dialTurn';
}

export function selectInventoryItem(state, id) {
  const selected = state.inventory.select(id);
  if (selected) say(state, `${ITEMS[id].name} selected. ${ITEMS[id].hint}`);
  return 'click';
}

export function tickRoom(state, dt) {
  if (!state.escaped && !state.modal) state.elapsed += dt;
  else if (!state.escaped) state.elapsed += dt; // thinking at a lock still counts
  if (state.messageTimer > 0) state.messageTimer -= dt;
  if (state.toastTimer > 0) state.toastTimer -= dt;
  if (state.shake > 0) state.shake -= dt;
}
