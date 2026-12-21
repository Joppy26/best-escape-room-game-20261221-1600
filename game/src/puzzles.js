// The three locks and the clues that open them.
//  1. Brass key lock  — the key hides in a thirsty orchid pot.
//  2. Keypad lock     — a 4-digit code hidden in plain sight: the star chart
//     names four flowers in order, and each labelled pot carries one digit.
//  3. Colour dial     — the prism splits moonlight into the colour order;
//     press the dial colours in that order.
import { DIAL_COLOURS, FLOWERS } from './config.js';

export function generatePuzzles(random) {
  // Each flower gets a distinct digit; the chart order is shuffled per run.
  const digits = random.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
  const flowerDigits = {};
  FLOWERS.forEach((flower, i) => { flowerDigits[flower.id] = digits[i]; });
  const chartOrder = random.shuffle(FLOWERS.map((f) => f.id));
  const keypadCode = chartOrder.map((id) => String(flowerDigits[id])).join('');

  // Dial sequence: 4 presses drawn from the 6 colours, no immediate repeat.
  const dialSequence = [];
  while (dialSequence.length < 4) {
    const colour = random.pick(DIAL_COLOURS).id;
    if (dialSequence[dialSequence.length - 1] !== colour) dialSequence.push(colour);
  }

  return { flowerDigits, chartOrder, keypadCode, dialSequence };
}

export function flowerById(id) {
  return FLOWERS.find((f) => f.id === id);
}

export function colourById(id) {
  return DIAL_COLOURS.find((c) => c.id === id);
}

export function checkKeypadEntry(entry, code) {
  if (entry.length < code.length) return 'typing';
  return entry === code ? 'open' : 'wrong';
}

export function checkDialPress(sequence, pressedSoFar, colourId) {
  const next = [...pressedSoFar, colourId];
  for (let i = 0; i < next.length; i++) {
    if (next[i] !== sequence[i]) return { result: 'wrong', pressed: [] };
  }
  if (next.length === sequence.length) return { result: 'open', pressed: next };
  return { result: 'progress', pressed: next };
}

export function describeChartClue(puzzles) {
  const names = puzzles.chartOrder.map((id) => flowerById(id).name);
  return `Star chart order: ${names.join(' → ')}. Each pot tag carries that flower's digit.`;
}

export function describeDialClue(puzzles) {
  const names = puzzles.dialSequence.map((id) => colourById(id).name);
  return `The prism rainbow reads: ${names.join(' → ')}.`;
}
