// Render room: the flooded signal room filling the frame, drawn on canvas.
// Animated water, rain on the porthole, lamp flicker, pump wheel, lock
// shackles and a door that swings open onto dawn light.
import { HOURS, bellHour } from './room-state.js';
import { HOTSPOTS } from './puzzles.js';

export function rr(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

export function text(ctx, str, x, y, size, color, align = 'left', weight = '') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`.trim();
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

export function wrapText(ctx, str, x, y, maxWidth, size, color, lineHeight, weight = '') {
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`.trim();
  const words = str.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      text(ctx, line, x, cy, size, color, 'left', weight);
      line = word;
      cy += lineHeight;
    } else line = test;
  }
  if (line) text(ctx, line, x, cy, size, color, 'left', weight);
  return cy;
}

function labelPlate(ctx, str, cx, y, w = 118) {
  rr(ctx, cx - w / 2, y, w, 24, 7, 'rgba(4,20,29,0.85)', '#3d7186');
  text(ctx, str, cx, y + 17, 13.5, '#e8f6f9', 'center', 'bold');
}

function drawWallAndFloor(ctx, t) {
  const wall = ctx.createLinearGradient(0, 54, 0, 676);
  wall.addColorStop(0, '#21485e');
  wall.addColorStop(0.55, '#173444');
  wall.addColorStop(1, '#102633');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 54, 1280, 622);
  // Stone courses
  ctx.strokeStyle = 'rgba(130,190,205,0.13)';
  ctx.lineWidth = 2;
  for (let y = 118; y < 560; y += 54) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
    for (let x = (Math.floor(y / 54) % 2 ? 60 : 130); x < 1280; x += 140) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 54); ctx.stroke();
    }
  }
  // Timber beams
  ctx.fillStyle = '#3a2716';
  ctx.fillRect(0, 54, 1280, 22);
  [300, 742, 884].forEach((x) => ctx.fillRect(x, 54, 18, 506));
  ctx.fillStyle = 'rgba(255,214,150,0.07)';
  ctx.beginPath(); ctx.ellipse(560, 320, 640, 280, 0, 0, Math.PI * 2); ctx.fill();
  // Floor planks
  ctx.fillStyle = '#503620';
  ctx.fillRect(0, 560, 1280, 116);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let x = -40; x < 1320; x += 92) {
    ctx.beginPath(); ctx.moveTo(x, 560); ctx.lineTo(x - 30, 676); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 560); ctx.lineTo(1280, 560); ctx.stroke();
  // Hanging bulb, swaying with the storm
  const sway = Math.sin(t / 900) * 10;
  ctx.strokeStyle = '#0a1d29';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(560, 76); ctx.lineTo(560 + sway, 128); ctx.stroke();
  const flicker = 0.82 + 0.18 * Math.sin(t / 90) * Math.sin(t / 37);
  const glow = ctx.createRadialGradient(560 + sway, 140, 4, 560 + sway, 140, 190);
  glow.addColorStop(0, `rgba(255,214,140,${0.34 * flicker})`);
  glow.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(360, 54, 420, 320);
  ctx.fillStyle = '#ffe2a0';
  ctx.beginPath(); ctx.arc(560 + sway, 140, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6d3b';
  ctx.fillRect(552 + sway, 122, 16, 10);
}

function drawPorthole(ctx, t) {
  const cx = 150, cy = 190, r = 78;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  const sea = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sea.addColorStop(0, '#0a2742');
  sea.addColorStop(0.55, '#0e4a66');
  sea.addColorStop(1, '#07303e');
  ctx.fillStyle = sea;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.fillStyle = '#f4f1de';
  ctx.beginPath(); ctx.arc(cx + 32, cy - 36, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0a2742';
  ctx.beginPath(); ctx.arc(cx + 40, cy - 40, 14, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(190,240,250,0.85)';
  ctx.lineWidth = 4;
  for (let row = 0; row < 4; row++) {
    ctx.beginPath();
    for (let x = cx - r; x <= cx + r; x += 8) {
      const y = cy + 8 + row * 18 + Math.sin(x / 22 + t / 380 + row * 1.3) * 5;
      if (x === cx - r) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Rain streaks running down the glass
  ctx.strokeStyle = 'rgba(210,245,255,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const rx = cx - r + ((i * 53) % (r * 2));
    const ry = cy - r + ((t / 6 + i * 71) % (r * 2));
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 16); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#d9b36c';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * (r + 4), cy + Math.sin(a) * (r + 4), 5, 0, Math.PI * 2);
    ctx.fill();
  }
  labelPlate(ctx, 'STORM SEA', cx, cy + r + 18, 116);
}

function drawTideGauge(ctx, state, t) {
  const x = 258, y = 118, w = 38, h = 300;
  rr(ctx, x - 9, y - 38, w + 18, h + 82, 10, '#0d2a3a', '#3d7186');
  text(ctx, 'TIDE', x + w / 2, y - 16, 16, '#8fd8e8', 'center', 'bold');
  ctx.fillStyle = '#061a26';
  ctx.fillRect(x, y, w, h);
  const fillH = (state.tideLevel / 3) * h;
  if (fillH > 0) {
    const grad = ctx.createLinearGradient(0, y + h - fillH, 0, y + h);
    grad.addColorStop(0, '#39c2d7');
    grad.addColorStop(1, '#12677d');
    ctx.fillStyle = grad;
    const bob = Math.sin(t / 500) * 2;
    ctx.fillRect(x, y + h - fillH + bob, w, fillH - bob);
  }
  ctx.strokeStyle = '#b9d6de';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 3; i++) {
    const ty = y + h - (i / 3) * h;
    ctx.beginPath(); ctx.moveTo(x, ty); ctx.lineTo(x + w, ty); ctx.stroke();
    text(ctx, String(i), x + w / 2, i === 0 ? ty - 6 : ty + 18, 14, '#ffffff', 'center', 'bold');
  }
  text(ctx, `LVL ${state.tideLevel}`, x + w / 2, y + h + 32, 15,
    state.tideLevel === 0 ? '#7bf1a8' : '#ffd166', 'center', 'bold');
}

function drawChartWall(ctx, state) {
  const x = 336, y = 82, w = 392, h = 216;
  rr(ctx, x, y, w, h, 8, '#f2e3bd', '#8a6d3b');
  ctx.fillStyle = '#8a6d3b';
  ctx.fillRect(x, y, w, 40);
  text(ctx, 'TIDE HEIGHTS · FEET', x + w / 2, y + 28, 21, '#fff7dd', 'center', 'bold');
  const base = y + h - 42;
  const colW = (w - 48) / HOURS.length;
  HOURS.forEach((hour, i) => {
    const cx = x + 24 + colW * i + colW / 2;
    const height = state.codes.heights[i];
    const barH = 18 + height * 10;
    ctx.fillStyle = '#2a7a9e';
    ctx.fillRect(cx - 13, base - barH, 26, barH);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(cx - 13, base - barH, 26, 4);
    text(ctx, String(height), cx, base - barH - 8, 19, '#4a3220', 'center', 'bold');
    text(ctx, String(hour).padStart(2, '0'), cx, base + 22, 15, '#4a3220', 'center', 'bold');
  });
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 16, base); ctx.lineTo(x + w - 16, base); ctx.stroke();
  text(ctx, 'click to inspect', x + w - 14, y + 62, 13.5, '#7a6a4a', 'right', 'bold');
}

function drawLockerAndBoot(ctx, state, t) {
  const open = state.flags.lockerOpen;
  rr(ctx, 34, 330, 152, 252, 8, open ? '#274b3a' : '#1d4a5e', '#6fa8b8');
  ctx.strokeStyle = '#0a1d29';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(58, 356 + i * 14); ctx.lineTo(162, 356 + i * 14); ctx.stroke();
  }
  if (open) {
    ctx.fillStyle = '#0d2a1e';
    ctx.fillRect(48, 424, 124, 142);
    ctx.strokeStyle = '#3d7186';
    ctx.beginPath(); ctx.moveTo(48, 492); ctx.lineTo(172, 492); ctx.stroke();
    text(ctx, 'EMPTY', 110, 488, 18, '#7bf1a8', 'center', 'bold');
    // Door swung open
    ctx.fillStyle = '#1d4a5e';
    ctx.beginPath();
    ctx.moveTo(34, 330); ctx.lineTo(6, 356); ctx.lineTo(6, 606); ctx.lineTo(34, 582);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.strokeRect(48, 424, 124, 142);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(156, 492, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(153, 492, 6, 16);
  }
  labelPlate(ctx, open ? 'LOCKER OPEN' : 'LOCKER', 110, 590, 132);
  // Boot with a glinting key ring until searched
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.moveTo(218, 486); ctx.lineTo(264, 486); ctx.lineTo(264, 540);
  ctx.lineTo(316, 552); ctx.lineTo(318, 582); ctx.lineTo(214, 582); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e1c10';
  ctx.fillRect(214, 570, 104, 12);
  ctx.fillStyle = '#6b4527';
  ctx.fillRect(218, 486, 46, 16);
  if (!state.flags.bootSearched) {
    const pulse = 0.6 + 0.4 * Math.sin(t / 300);
    ctx.strokeStyle = `rgba(255,209,102,${pulse})`;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(241, 476, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(241, 486); ctx.lineTo(241, 500); ctx.stroke();
  }
  labelPlate(ctx, 'BOOT', 262, 590, 84);
}

function drawDesk(ctx, state, t) {
  ctx.fillStyle = '#6b4527';
  ctx.fillRect(336, 494, 392, 16);
  ctx.fillStyle = '#54341e';
  ctx.fillRect(346, 510, 88, 72);
  ctx.fillRect(626, 510, 88, 72);
  ctx.strokeStyle = '#2e1c10';
  ctx.lineWidth = 3;
  ctx.strokeRect(356, 520, 68, 24);
  ctx.strokeRect(356, 552, 68, 24);
  ctx.strokeRect(636, 520, 68, 24);
  ctx.strokeRect(636, 552, 68, 24);
  // Closed logbook on the desk; contents only in the inspect view
  const has = state.items.includes('logbook');
  rr(ctx, 420, 398, 186, 92, 6, has ? '#7a2e2e' : '#5e4a3a', '#d9b36c');
  ctx.strokeStyle = 'rgba(217,179,108,0.7)';
  ctx.strokeRect(432, 410, 162, 68);
  text(ctx, 'LOGBOOK', 513, 442, 21, '#f7ecd2', 'center', 'bold');
  text(ctx, has ? 'click to read' : 'swollen shut', 513, 468, 14.5, '#e8d9b0', 'center', 'bold');
  // Lamp with flickering glow
  const lit = state.flags.lampLit;
  if (lit) {
    const flicker = 0.85 + 0.15 * Math.sin(t / 70) * Math.sin(t / 29 + 2);
    const glow = ctx.createRadialGradient(670, 424, 6, 670, 424, 165);
    glow.addColorStop(0, `rgba(255,209,102,${0.5 * flicker})`);
    glow.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(500, 260, 340, 330);
    // Painted rule revealed on the wall behind the desk
    rr(ctx, 336, 310, 392, 58, 8, 'rgba(4,20,29,0.82)', 'rgba(255,209,102,0.65)');
    text(ctx, '“after the bell, four readings, lifted by flashes”',
      532, 334, 16, 'rgba(255,233,168,0.97)', 'center', 'bold');
    text(ctx, '“opposite tide, flashes fall away”',
      532, 358, 16, 'rgba(255,233,168,0.97)', 'center', 'bold');
  }
  ctx.strokeStyle = '#d9b36c';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(670, 494); ctx.lineTo(670, 438); ctx.stroke();
  ctx.fillStyle = lit ? '#ffd166' : '#5e6a70';
  ctx.beginPath();
  ctx.moveTo(636, 438); ctx.lineTo(704, 438); ctx.lineTo(688, 392); ctx.lineTo(652, 392);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2716';
  ctx.fillRect(646, 490, 48, 8);
  labelPlate(ctx, lit ? 'LAMP LIT' : 'LAMP', 670, 590, 104);
  labelPlate(ctx, 'DESK', 438, 590, 84);
}

function drawPumpAndHatch(ctx, state, t, now) {
  // Pipe down into the floor
  ctx.strokeStyle = '#33565e';
  ctx.lineWidth = 16;
  ctx.beginPath(); ctx.moveTo(804, 470); ctx.lineTo(804, 600); ctx.lineTo(700, 600); ctx.stroke();
  ctx.fillStyle = '#33565e';
  ctx.fillRect(782, 478, 44, 104);
  ctx.fillStyle = '#1d4a5e';
  ctx.beginPath(); ctx.arc(804, 436, 46, 0, Math.PI * 2); ctx.fill();
  // Wheel: slow idle when fitted, fast spin decaying after a pump click
  let angle = state.flags.crankFitted ? t / 1400 : 0.4;
  if (state.pumpAnimAt) {
    const age = now - state.pumpAnimAt;
    if (age < 1400) angle += (1 - age / 1400) * age / 90;
  }
  ctx.strokeStyle = state.flags.crankFitted ? '#ffd166' : '#5e7a82';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(804, 436, 37, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + angle;
    ctx.beginPath();
    ctx.moveTo(804, 436);
    ctx.lineTo(804 + Math.cos(a) * 37, 436 + Math.sin(a) * 37);
    ctx.stroke();
  }
  ctx.fillStyle = '#d9b36c';
  ctx.beginPath(); ctx.arc(804, 436, 9, 0, Math.PI * 2); ctx.fill();
  if (!state.flags.crankFitted) {
    text(ctx, 'no crank', 804, 384, 15, '#f2c4b3', 'center', 'bold');
  }
  labelPlate(ctx, state.flags.crankFitted ? 'PUMP · DRAIN' : 'PUMP', 804, 590, 132);
  // Floor hatch
  const dry = state.tideLevel === 0;
  rr(ctx, 372, 596, 252, 62, 8, state.flags.hatchOpen ? '#2e1c10' : dry ? '#6b4a2a' : '#3a2a1c',
    dry ? '#ffd166' : '#274b5e');
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let x = 408; x < 624; x += 36) {
    ctx.beginPath(); ctx.moveTo(x, 596); ctx.lineTo(x, 658); ctx.stroke();
  }
  text(ctx, state.flags.hatchOpen ? 'HATCH OPEN' : dry ? 'FLOOR HATCH · OPEN IT' : 'HATCH UNDER WATER',
    498, 634, 18, dry ? '#ffe9a8' : '#8fb6c2', 'center', 'bold');
}

function padlock(ctx, cx, cy, open, pop) {
  const lift = open ? 7 + pop * 5 : 0;
  ctx.strokeStyle = open ? '#7bf1a8' : '#e07a5f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy - 8 - lift, 13, Math.PI, open ? Math.PI * 0.15 : 0);
  ctx.stroke();
  rr(ctx, cx - 18, cy - 8, 36, 30, 6, open ? '#14532d' : '#5e2b1d', open ? '#7bf1a8' : '#e07a5f');
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(cx, cy + 5, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(cx - 2.5, cy + 5, 5, 9);
}

function lockPlate(ctx, x, y, w, title, sub, open, pop) {
  rr(ctx, x, y, w, 66, 10, open ? '#14532d' : '#3d1d1d', open ? '#7bf1a8' : '#e07a5f');
  padlock(ctx, x + 36, y + 30, open, pop);
  text(ctx, title, x + 66, y + 30, 20, '#ffffff', 'left', 'bold');
  text(ctx, sub, x + 66, y + 54, 15.5, open ? '#b7f4cc' : '#f2c4b3', 'left', 'bold');
  text(ctx, open ? 'OPEN' : 'LOCKED', x + w - 14, y + 30, 16,
    open ? '#7bf1a8' : '#ff9e7a', 'right', 'bold');
}

function drawDoor(ctx, state, t, now) {
  const x = 900, y = 82, w = 300, h = 542;
  // Dawn light behind the door once won; door panel swings away
  const open01 = state.wonAt ? Math.min(1, (now - state.wonAt) / 1300) : 0;
  if (open01 > 0) {
    const dawn = ctx.createLinearGradient(x, y, x, y + h);
    dawn.addColorStop(0, '#ffe9a8');
    dawn.addColorStop(0.6, '#ffb26b');
    dawn.addColorStop(1, '#7a4a5e');
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.clip();
    ctx.fillStyle = dawn;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(x + w * 0.68, y + 150, 42, 0, Math.PI * 2); ctx.fill();
    // Stairs silhouette climbing into the light
    ctx.fillStyle = '#2b1d2e';
    ctx.beginPath();
    ctx.moveTo(x + 24, y + h);
    for (let i = 0; i < 6; i++) {
      const sx = x + 24 + i * 40;
      const sy = y + h - 34 - i * 36;
      ctx.lineTo(sx, sy); ctx.lineTo(sx + 40, sy);
    }
    ctx.lineTo(x + w - 24, y + h);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#8fb6c2';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.stroke();
    // Light spill on the floor
    ctx.fillStyle = `rgba(255,214,140,${0.22 * open01})`;
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w + 60, 676); ctx.lineTo(x - 260, 676);
    ctx.closePath(); ctx.fill();
  }
  const swing = open01 * 0.92; // panel foreshortens as it swings
  const pw = w * (1 - swing);
  if (pw > 8) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, pw, h); ctx.clip();
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, '#2e5266');
    grad.addColorStop(1, '#17303d');
    rr(ctx, x, y, w, h, 14, grad, '#8fb6c2');
    ctx.strokeStyle = 'rgba(200,230,240,0.25)';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 14, y + 14, w - 28, h - 28);
    // Rivets
    ctx.fillStyle = '#9fc3cd';
    for (let ry = y + 30; ry < y + h - 10; ry += 62) {
      [x + 26, x + w - 26].forEach((rx) => {
        ctx.beginPath(); ctx.arc(rx, ry, 4, 0, Math.PI * 2); ctx.fill();
      });
    }
    text(ctx, 'ESCAPE DOOR', x + w / 2, y + 42, 25, '#ffffff', 'center', 'bold');
    const pop = (which) => {
      const at = state.lockAnimAt[which];
      if (!at) return 0;
      const age = now - at;
      return age < 600 ? Math.sin((age / 600) * Math.PI) : 0;
    };
    lockPlate(ctx, x + 24, 146, w - 48, 'LOCK 1', 'iron key', state.locks.ironKey, pop('ironKey'));
    lockPlate(ctx, x + 24, 228, w - 48, 'LOCK 2', 'keypad · click to open', state.locks.keypad, pop('keypad'));
    // Lock 3 tide dial
    const ly = 310;
    rr(ctx, x + 24, ly, w - 48, 158, 10,
      state.locks.tideDial ? '#14532d' : '#3d1d1d', state.locks.tideDial ? '#7bf1a8' : '#e07a5f');
    text(ctx, 'LOCK 3 · TIDE DIAL', x + w / 2, ly + 28, 19, '#ffffff', 'center', 'bold');
    const cx = x + w / 2, cy = ly + 84;
    ctx.fillStyle = '#0d2a3a';
    ctx.beginPath(); ctx.arc(cx, cy, 52, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, 52, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const active = i === state.dialValue;
      text(ctx, String(i), cx + Math.cos(a) * 40, cy + Math.sin(a) * 40 + 6, active ? 17 : 14,
        active ? '#ffd166' : '#b9d6de', 'center', 'bold');
    }
    const pa = -Math.PI / 2 + (state.dialValue / 10) * Math.PI * 2;
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(pa) * 32, cy + Math.sin(pa) * 32); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();
    text(ctx, state.locks.tideDial ? 'OPEN' : 'opposite tide, flashes fall', cx, ly + 150, 15,
      state.locks.tideDial ? '#7bf1a8' : '#f2c4b3', 'center', 'bold');
    // Dial controls
    [[928, '−'], [1114, '+']].forEach(([bx, sign]) => {
      const hover = state.hoverId === (sign === '−' ? 'dialMinus' : 'dialPlus');
      rr(ctx, bx, 486, 58, 58, 10, hover ? '#2a5a78' : '#1a4056', '#ffd166');
      text(ctx, sign, bx + 29, 526, 34, '#ffd166', 'center', 'bold');
    });
    const setHover = state.hoverId === 'dialSet';
    rr(ctx, 1000, 486, 100, 58, 10, setHover ? '#27a35f' : '#1d6f4a', '#7bf1a8');
    text(ctx, 'SET', 1050, 524, 24, '#ffffff', 'center', 'bold');
    text(ctx, 'click door when 3/3 open', x + w / 2, 584, 16, '#9fc3cd', 'center', 'bold');
    ctx.restore();
  }
  void t;
}

function drawWater(ctx, state, t) {
  if (state.tideLevel === 0) return;
  const top = 676 - state.tideLevel * 42;
  ctx.fillStyle = 'rgba(32,150,180,0.40)';
  ctx.beginPath();
  ctx.moveTo(0, 676);
  for (let x = 0; x <= 1280; x += 16) {
    ctx.lineTo(x, top + Math.sin(x / 46 + t / 380) * 5);
  }
  ctx.lineTo(1280, 676);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,240,250,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= 1280; x += 16) {
    const y = top + Math.sin(x / 46 + t / 380) * 5;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // Bubbles rising through the flood
  ctx.fillStyle = 'rgba(220,250,255,0.5)';
  for (let i = 0; i < 22; i++) {
    const bx = (i * 173) % 1280;
    const by = 676 - ((t / 14 + i * 47) % Math.max(20, 676 - top));
    ctx.beginPath(); ctx.arc(bx, by, 2 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
}

function drawHover(ctx, state) {
  if (!state.hoverId || state.intro || state.inspect || state.keypadOpen || state.wonAt) return;
  const h = HOTSPOTS.find((s) => s.id === state.hoverId);
  if (!h) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,209,102,0.95)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 7]);
  ctx.strokeRect(h.x - 4, h.y - 4, h.w + 8, h.h + 8);
  ctx.restore();
  const w = Math.max(120, h.label.length * 9.5);
  const cx = Math.min(1280 - w / 2 - 8, Math.max(w / 2 + 8, h.x + h.w / 2));
  labelPlate(ctx, h.label, cx, Math.max(60, h.y - 36), w);
}

// ---- Inspect modals: chart and logbook, big and readable ----
export function inspectCloseRect() {
  return { x: 972, y: 118, w: 40, h: 40 };
}

export function drawInspect(ctx, state) {
  if (!state.inspect) return;
  ctx.fillStyle = 'rgba(3,14,22,0.74)';
  ctx.fillRect(0, 0, 1280, 800);
  const x = 250, y = 104, w = 780, h = 520;
  rr(ctx, x, y, w, h, 16, '#f2e3bd', '#8a6d3b');
  ctx.strokeStyle = 'rgba(138,109,59,0.6)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 16, y + 16, w - 32, h - 32);
  const c = inspectCloseRect();
  rr(ctx, c.x, c.y, c.w, c.h, 9, '#7a2e2e', '#f2c4b3');
  text(ctx, '×', c.x + c.w / 2, c.y + 30, 28, '#ffffff', 'center', 'bold');

  if (state.inspect === 'chart') {
    text(ctx, 'TIDE CHART', x + w / 2, y + 64, 36, '#4a3220', 'center', 'bold');
    text(ctx, 'Height of the tide, in feet, every three hours.', x + w / 2, y + 98, 19, '#7a6a4a', 'center', 'bold');
    const base = y + h - 118;
    const colW = (w - 120) / HOURS.length;
    HOURS.forEach((hour, i) => {
      const cx = x + 60 + colW * i + colW / 2;
      const height = state.codes.heights[i];
      const barH = 34 + height * 26;
      ctx.fillStyle = '#2a7a9e';
      ctx.fillRect(cx - 24, base - barH, 48, barH);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fillRect(cx - 24, base - barH, 48, 6);
      text(ctx, String(height), cx, base - barH - 14, 32, '#4a3220', 'center', 'bold');
      text(ctx, `${String(hour).padStart(2, '0')}:00`, cx, base + 32, 19, '#4a3220', 'center', 'bold');
    });
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 44, base); ctx.lineTo(x + w - 44, base); ctx.stroke();
    text(ctx, 'Nothing on this chart is a code by itself. It needs the logbook.',
      x + w / 2, y + h - 52, 19, '#7a1f1f', 'center', 'bold');
  } else {
    const codes = state.codes;
    const bell = String(bellHour(codes)).padStart(2, '0');
    text(ctx, 'KEEPER LOGBOOK', x + w / 2, y + 64, 36, '#4a3220', 'center', 'bold');
    ctx.strokeStyle = 'rgba(138,109,59,0.45)';
    ctx.lineWidth = 1.5;
    for (let ly = y + 130; ly < y + h - 60; ly += 44) {
      ctx.beginPath(); ctx.moveTo(x + 56, ly); ctx.lineTo(x + w - 56, ly); ctx.stroke();
    }
    const ink = '#3a2a1c';
    text(ctx, `“Storm took the lower stairs before midnight.”`, x + 64, y + 124, 23, ink, 'left');
    text(ctx, `“The bell struck at ${bell}:00. I counted the lamp`, x + 64, y + 168, 23, ink, 'left');
    // Flash marks the player counts
    text(ctx, 'flashes before it struck again:”', x + 64, y + 212, 23, ink, 'left');
    for (let i = 0; i < codes.flashes; i++) {
      const fx = x + 470 + i * 62;
      const fy = y + 196;
      ctx.fillStyle = '#e9a13b';
      ctx.beginPath();
      ctx.moveTo(fx, fy - 26); ctx.lineTo(fx + 14, fy - 2); ctx.lineTo(fx + 4, fy - 2);
      ctx.lineTo(fx + 12, fy + 24); ctx.lineTo(fx - 12, fy - 6); ctx.lineTo(fx - 2, fy - 6);
      ctx.closePath(); ctx.fill();
    }
    if (state.flags.lampLit) {
      text(ctx, '“Rule, so I never write the numbers down:', x + 64, y + 300, 23, ink, 'left');
      text(ctx, 'after the bell, four readings, lifted by flashes.', x + 64, y + 344, 23, ink, 'left');
      text(ctx, 'Opposite tide, flashes fall away.”', x + 64, y + 388, 23, ink, 'left');
    } else {
      text(ctx, '“Rule, so I never write the numbers down: …”', x + 64, y + 300, 23, ink, 'left');
      text(ctx, '(the rest is too faint in this light)', x + 64, y + 344, 20, '#7a6a4a', 'left', 'bold');
    }
    text(ctx, 'Esc or click outside to step back.', x + w / 2, y + h - 52, 17, '#7a6a4a', 'center', 'bold');
  }
}

export function drawRoom(ctx, state, t, now) {
  drawWallAndFloor(ctx, t);
  drawPorthole(ctx, t);
  drawTideGauge(ctx, state, t);
  drawChartWall(ctx, state);
  drawLockerAndBoot(ctx, state, t);
  drawDesk(ctx, state, t);
  drawPumpAndHatch(ctx, state, t, now);
  drawDoor(ctx, state, t, now);
  drawWater(ctx, state, t);
  drawHover(ctx, state);
  // Vignette
  const vig = ctx.createRadialGradient(640, 380, 420, 640, 380, 860);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 54, 1280, 622);
}
