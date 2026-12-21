// Close-up panels for the two combination locks: the 4-digit keypad and the
// rotating colour dial. Geometry is shared between drawing (render.js calls
// these) and hit-testing (main.js), so what you see is exactly what you press.
import { DIAL_COLOURS } from './config.js';
import { colourById } from './puzzles.js';

export const PANEL = { x: 390, y: 108, w: 500, h: 470 };

export function keypadButtonRect(index) {
  // index 0..11 : 1-9, C, 0, ⌫
  const col = index % 3;
  const row = Math.floor(index / 3);
  return { x: PANEL.x + 92 + col * 112, y: PANEL.y + 168 + row * 72, w: 96, h: 60 };
}

export const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];

export function keypadKeyAt(x, y) {
  for (let i = 0; i < KEYPAD_KEYS.length; i++) {
    const r = keypadButtonRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return KEYPAD_KEYS[i];
  }
  return null;
}

export function dialButtonCentre(index) {
  const angle = (index / DIAL_COLOURS.length) * Math.PI * 2 - Math.PI / 2;
  return {
    x: PANEL.x + PANEL.w / 2 + Math.cos(angle) * 138,
    y: PANEL.y + 292 + Math.sin(angle) * 118,
    r: 44,
  };
}

export function dialColourAt(x, y) {
  for (let i = 0; i < DIAL_COLOURS.length; i++) {
    const c = dialButtonCentre(i);
    if ((x - c.x) ** 2 + (y - c.y) ** 2 <= c.r * c.r) return DIAL_COLOURS[i].id;
  }
  return null;
}

export function panelCloseRect() {
  return { x: PANEL.x + PANEL.w - 58, y: PANEL.y + 14, w: 44, h: 44 };
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function drawPanelShell(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(5,10,28,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  const grad = ctx.createLinearGradient(PANEL.x, PANEL.y, PANEL.x, PANEL.y + PANEL.h);
  grad.addColorStop(0, '#23365e');
  grad.addColorStop(1, '#141f3a');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#ffc53d';
  ctx.lineWidth = 4;
  roundRectPath(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 24);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, PANEL.x + PANEL.w / 2, PANEL.y + 54);
  ctx.fillStyle = '#cfe3ff';
  ctx.font = '19px Georgia, serif';
  ctx.fillText(subtitle, PANEL.x + PANEL.w / 2, PANEL.y + 86);
  // close button
  const c = panelCloseRect();
  ctx.fillStyle = '#ef476f';
  ctx.strokeStyle = '#5c1027';
  ctx.lineWidth = 3;
  roundRectPath(ctx, c.x, c.y, c.w, c.h, 12);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('×', c.x + c.w / 2, c.y + 32);
}

export function drawKeypadPanel(ctx, state, hoverKey) {
  drawPanelShell(ctx, 'KEYPAD LOCK', 'Chart order → pot-tag digits. 4 numbers.');
  // display
  ctx.fillStyle = '#0a1428';
  ctx.strokeStyle = '#4cc9f0';
  ctx.lineWidth = 3;
  roundRectPath(ctx, PANEL.x + 92, PANEL.y + 104, 316, 52, 12);
  ctx.fill(); ctx.stroke();
  ctx.font = 'bold 38px monospace';
  for (let i = 0; i < 4; i++) {
    const digit = state.keypadEntry[i];
    ctx.fillStyle = digit ? '#7CFC9A' : '#33507a';
    ctx.fillText(digit ?? '•', PANEL.x + 140 + i * 72, PANEL.y + 143);
  }
  KEYPAD_KEYS.forEach((key, i) => {
    const r = keypadButtonRect(i);
    const hover = hoverKey === key;
    ctx.fillStyle = key === 'C' || key === '⌫' ? '#5b4a8a' : hover ? '#3f6fb5' : '#2c4a7c';
    ctx.strokeStyle = hover ? '#ffe9a8' : '#101c33';
    ctx.lineWidth = hover ? 4 : 3;
    roundRectPath(ctx, r.x, r.y, r.w, r.h, 14);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(key, r.x + r.w / 2, r.y + 41);
  });
}

export function drawDialPanel(ctx, state, hoverColour) {
  const clue = state.flags.prismPlaced
    ? `Rainbow order: ${state.puzzles.dialSequence.map((id) => colourById(id).name).join(' → ')}`
    : 'Four colours, in an order moonlight knows…';
  drawPanelShell(ctx, 'COLOUR DIAL LOCK', clue);
  // progress pips
  for (let i = 0; i < 4; i++) {
    const pressed = state.dialPressed[i];
    ctx.fillStyle = pressed ? colourById(pressed).hex : '#33507a';
    ctx.strokeStyle = '#101c33';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(PANEL.x + PANEL.w / 2 - 72 + i * 48, PANEL.y + 128, 17, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }
  // hub
  const hubX = PANEL.x + PANEL.w / 2;
  const hubY = PANEL.y + 292;
  ctx.fillStyle = '#c9a227';
  ctx.strokeStyle = '#6e5410';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(hubX, hubY, 52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a2c05';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('PRESS', hubX, hubY - 4);
  ctx.fillText('IN ORDER', hubX, hubY + 18);
  // pointer showing progress rotation
  const angle = -Math.PI / 2 + state.dialPressed.length * (Math.PI / 2);
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(hubX, hubY);
  ctx.lineTo(hubX + Math.cos(angle) * 84, hubY + Math.sin(angle) * 74);
  ctx.stroke();
  DIAL_COLOURS.forEach((colour, i) => {
    const c = dialButtonCentre(i);
    const hover = hoverColour === colour.id;
    ctx.fillStyle = colour.hex;
    ctx.strokeStyle = hover ? '#ffffff' : '#101c33';
    ctx.lineWidth = hover ? 6 : 4;
    ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.arc(c.x - 14, c.y - 16, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#10203a';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(colour.name, c.x, c.y + 5);
  });
}
