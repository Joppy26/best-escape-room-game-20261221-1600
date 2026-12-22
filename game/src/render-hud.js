// Render HUD: slim header, bottom inventory + notes bar, intro card,
// keypad/inspect modals and the win panel. The room stays the picture.
import { elapsedSeconds, formatClock, gradeFor, locksOpen } from './room-state.js';
import { rr, text, wrapText, drawInspect } from './render-room.js';
import { drawKeypadModal } from './keypad-panel.js';
import { drawInventory } from './inventory.js';

function drawHeader(ctx, state, now) {
  ctx.fillStyle = '#07131c';
  ctx.fillRect(0, 0, 1280, 54);
  ctx.fillStyle = '#e9a13b';
  ctx.fillRect(0, 52, 1280, 3);
  text(ctx, 'THE DROWNED SIGNAL ROOM', 20, 26, 22, '#ffffff', 'left', 'bold');
  text(ctx, state.objective, 20, 47, 15.5, '#8fd8e8', 'left', 'bold');
  const stats = [
    ['LOCKS', `${locksOpen(state)} / 3`, locksOpen(state) === 3 ? '#7bf1a8' : '#ffd166'],
    ['TIME', formatClock(elapsedSeconds(state, now)), '#ffffff'],
    ['HINTS', String(state.hintsUsed), '#ffffff'],
  ];
  stats.forEach(([label, value, color], i) => {
    const x = 916 + i * 118;
    rr(ctx, x, 7, 108, 40, 9, '#0d2a3a', '#3d7186');
    text(ctx, label, x + 14, 24, 12, '#8fd8e8', 'left', 'bold');
    text(ctx, value, x + 94, 38, 19, color, 'right', 'bold');
  });
}

function drawBottomBar(ctx, state, now) {
  ctx.fillStyle = '#081a26';
  ctx.fillRect(0, 676, 1280, 124);
  ctx.fillStyle = '#e9a13b';
  ctx.fillRect(0, 676, 1280, 3);
  text(ctx, 'INVENTORY', 16, 694, 13, '#8fd8e8', 'left', 'bold');
  text(ctx, 'click objects · K keypad · H hint · R restart · M mute',
    500, 694, 13, '#5e8a99', 'left', 'bold');
  drawInventory(ctx, state, rr, text);
  // Keeper notes
  rr(ctx, 820, 686, 444, 102, 12, '#102a3a', '#3d7186');
  text(ctx, 'KEEPER NOTES', 838, 708, 13, '#8fd8e8', 'left', 'bold');
  const stalled = !state.wonAt && !state.intro && now - state.lastProgressAt > 45000;
  if (stalled) text(ctx, 'Stalled? Press H', 1246, 708, 13.5, '#ffd166', 'right', 'bold');
  wrapText(ctx, state.message, 838, 732, 408, 16.5, '#e8f6f9', 21);
}

function drawIntro(ctx, state, t) {
  // Translucent story card; the flooded room and its three locks stay visible.
  rr(ctx, 44, 244, 548, 356, 20, 'rgba(5,22,33,0.88)', '#c9a45c');
  text(ctx, 'THE DROWNED', 80, 318, 46, '#ffffff', 'left', 'bold');
  text(ctx, 'SIGNAL ROOM', 80, 366, 46, '#ffd166', 'left', 'bold');
  wrapText(ctx,
    'Storm water is rising through the floor of the lighthouse signal room. '
    + 'The escape door has three locks, and neither code is written down anywhere: '
    + 'the tide chart and the keeper logbook only mean something together.',
    80, 406, 472, 18.5, '#d7edf2', 26);
  text(ctx, 'Click objects to search and inspect · H for hints', 80, 510, 16.5, '#8fd8e8', 'left', 'bold');
  const pulse = 0.72 + 0.28 * Math.sin(t / 320);
  rr(ctx, 80, 526, 300, 44, 12, `rgba(29,111,74,${pulse})`, '#7bf1a8');
  text(ctx, 'CLICK TO BEGIN', 230, 555, 21, '#ffffff', 'center', 'bold');
  void state;
}

function drawWin(ctx, state, now) {
  const x = 64, y = 150, w = 548, h = 392;
  rr(ctx, x, y, w, h, 20, 'rgba(7,28,40,0.92)', '#ffd166');
  text(ctx, 'YOU ESCAPED THE TIDE', x + w / 2, y + 78, 38, '#ffffff', 'center', 'bold');
  text(ctx, 'Up the iron stairs, into the storm light.', x + w / 2, y + 118, 19, '#b9d6de', 'center');
  text(ctx, `Time   ${formatClock(elapsedSeconds(state, now))}`, x + w / 2, y + 188, 28, '#8fd8e8', 'center', 'bold');
  text(ctx, `Hints used   ${state.hintsUsed}`, x + w / 2, y + 234, 23, '#b9d6de', 'center', 'bold');
  text(ctx, `Grade   ${gradeFor(state, now)}`, x + w / 2, y + 292, 28, '#ffd166', 'center', 'bold');
  rr(ctx, x + w / 2 - 170, y + 318, 340, 48, 12, '#1d6f4a', '#7bf1a8');
  text(ctx, 'PRESS R · NEW CODES', x + w / 2, y + 350, 20, '#ffffff', 'center', 'bold');
}

export function drawHud(ctx, state, now, t, hoverKey) {
  drawHeader(ctx, state, now);
  drawBottomBar(ctx, state, now);
  if (state.intro) drawIntro(ctx, state, t);
  if (state.inspect) drawInspect(ctx, state);
  if (state.keypadOpen) drawKeypadModal(ctx, state, rr, text, hoverKey);
  if (state.wonAt) drawWin(ctx, state, now);
}
