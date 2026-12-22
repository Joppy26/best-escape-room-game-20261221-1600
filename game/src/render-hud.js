// Render HUD: title, objective, timer, lock count, message and win screen.
import { elapsedSeconds, formatClock, gradeFor, locksOpen } from './room-state.js';
import { roundRect, text } from './render-room.js';
import { drawKeypadPanel } from './keypad-panel.js';
import { drawInventory } from './inventory.js';

export function wrapText(ctx, str, x, y, maxWidth, size, color, lineHeight) {
  ctx.font = `${size}px Georgia, 'Times New Roman', serif`;
  const words = str.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      text(ctx, line, x, cy, size, color, 'left');
      line = word;
      cy += lineHeight;
    } else line = test;
  }
  if (line) text(ctx, line, x, cy, size, color, 'left');
  return cy;
}

export function drawHeader(ctx, state, now) {
  ctx.fillStyle = '#07131c';
  ctx.fillRect(0, 0, 1280, 76);
  ctx.fillStyle = '#e9a13b';
  ctx.fillRect(0, 72, 1280, 4);
  text(ctx, 'THE DROWNED SIGNAL ROOM', 24, 34, 29, '#ffffff', 'left', 'bold');
  text(ctx, state.objective, 24, 62, 18, '#8fd8e8', 'left', 'bold');
  roundRect(ctx, 856, 12, 150, 52, 10, '#0d2a3a', '#3d7186');
  text(ctx, 'LOCKS', 931, 32, 14, '#8fd8e8', 'center', 'bold');
  text(ctx, `${locksOpen(state)} / 3 OPEN`, 931, 56, 21,
    locksOpen(state) === 3 ? '#7bf1a8' : '#ffd166', 'center', 'bold');
  roundRect(ctx, 1022, 12, 112, 52, 10, '#0d2a3a', '#3d7186');
  text(ctx, 'TIME', 1078, 32, 14, '#8fd8e8', 'center', 'bold');
  text(ctx, formatClock(elapsedSeconds(state, now)), 1078, 56, 21, '#ffffff', 'center', 'bold');
  roundRect(ctx, 1150, 12, 106, 52, 10, '#0d2a3a', '#3d7186');
  text(ctx, 'HINTS', 1203, 32, 14, '#8fd8e8', 'center', 'bold');
  text(ctx, String(state.hintsUsed), 1203, 56, 21, '#ffffff', 'center', 'bold');
}

export function drawMessagePanel(ctx, state, now) {
  roundRect(ctx, 1064, 446, 192, 154, 14, '#102a3a', '#3d7186');
  text(ctx, 'KEEPER NOTES', 1160, 474, 16, '#8fd8e8', 'center', 'bold');
  wrapText(ctx, state.message, 1078, 500, 164, 16, '#e8f6f9', 21);
  const stalled = !state.wonAt && now - state.lastProgressAt > 45000;
  if (stalled) {
    text(ctx, 'Stalled? Press H', 1160, 588, 15, '#ffd166', 'center', 'bold');
  }
}

export function drawWinScreen(ctx, state, now) {
  ctx.fillStyle = 'rgba(4,18,26,0.82)';
  ctx.fillRect(0, 76, 1280, 572);
  roundRect(ctx, 340, 170, 600, 380, 20, '#0d2a3a', '#ffd166');
  text(ctx, 'YOU ESCAPED THE TIDE', 640, 244, 40, '#ffffff', 'center', 'bold');
  text(ctx, 'Up the iron stairs, into the storm light.', 640, 284, 20, '#b9d6de', 'center');
  text(ctx, `Time  ${formatClock(elapsedSeconds(state, now))}`, 640, 346, 28, '#8fd8e8', 'center', 'bold');
  text(ctx, `Hints used  ${state.hintsUsed}`, 640, 392, 24, '#b9d6de', 'center', 'bold');
  text(ctx, `Grade  ${gradeFor(state, now)}`, 640, 448, 28, '#ffd166', 'center', 'bold');
  text(ctx, 'Press R to play again with new codes', 640, 504, 19, '#e8f6f9', 'center', 'bold');
}

export function drawHud(ctx, state, now) {
  drawHeader(ctx, state, now);
  drawKeypadPanel(ctx, state, roundRect, text);
  drawMessagePanel(ctx, state, now);
  drawInventory(ctx, state, roundRect, text);
  if (state.wonAt) drawWinScreen(ctx, state, now);
}
