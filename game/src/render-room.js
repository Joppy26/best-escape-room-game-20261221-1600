// Render room: the flooded signal room in one frame, drawn on canvas.
export function roundRect(ctx, x, y, w, h, r, fill, stroke) {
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

export function labelPlate(ctx, str, cx, y, w = 118) {
  roundRect(ctx, cx - w / 2, y, w, 26, 7, 'rgba(4,20,29,0.88)', '#3d7186');
  text(ctx, str, cx, y + 18, 15, '#e8f6f9', 'center', 'bold');
}

function drawWallAndFloor(ctx, t) {
  const wall = ctx.createLinearGradient(0, 76, 0, 648);
  wall.addColorStop(0, '#1d4256');
  wall.addColorStop(0.6, '#16303f');
  wall.addColorStop(1, '#0f2531');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 76, 1280, 572);
  ctx.strokeStyle = 'rgba(120,180,195,0.14)';
  ctx.lineWidth = 2;
  for (let y = 140; y < 540; y += 56) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
    for (let x = (y % 112 === 28 ? 40 : 110); x < 1280; x += 140) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 56); ctx.stroke();
    }
  }
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(0, 540, 1280, 108);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  for (let x = 0; x < 1280; x += 92) {
    ctx.beginPath(); ctx.moveTo(x, 540); ctx.lineTo(x - 26, 648); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,214,150,0.10)';
  ctx.beginPath(); ctx.ellipse(640, 300, 620, 260, 0, 0, Math.PI * 2); ctx.fill();
  void t;
}

function drawPorthole(ctx, t) {
  const cx = 150, cy = 216, r = 80;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  const sea = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sea.addColorStop(0, '#0b2a44');
  sea.addColorStop(0.55, '#0e4a66');
  sea.addColorStop(1, '#08303e');
  ctx.fillStyle = sea;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.fillStyle = '#f4f1de';
  ctx.beginPath(); ctx.arc(cx + 34, cy - 38, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0b2a44';
  ctx.beginPath(); ctx.arc(cx + 42, cy - 42, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(190,240,250,0.85)';
  ctx.lineWidth = 4;
  for (let row = 0; row < 4; row++) {
    ctx.beginPath();
    for (let x = cx - r; x <= cx + r; x += 8) {
      const y = cy + 6 + row * 19 + Math.sin(x / 22 + t / 420 + row) * 5;
      if (x === cx - r) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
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
  labelPlate(ctx, 'STORM SEA', cx, cy + r + 20, 118);
}

function drawTideGauge(ctx, state) {
  const x = 262, y = 124, w = 42, h = 298;
  roundRect(ctx, x - 8, y - 34, w + 16, h + 48, 10, '#0d2a3a', '#3d7186');
  text(ctx, 'TIDE', x + w / 2, y - 14, 16, '#8fd8e8', 'center', 'bold');
  ctx.fillStyle = '#061a26';
  ctx.fillRect(x, y, w, h);
  const fillH = (state.tideLevel / 3) * h;
  const grad = ctx.createLinearGradient(0, y + h - fillH, 0, y + h);
  grad.addColorStop(0, '#39c2d7');
  grad.addColorStop(1, '#12677d');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y + h - fillH, w, fillH);
  ctx.strokeStyle = '#b9d6de';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 3; i++) {
    const ty = y + h - (i / 3) * h;
    ctx.beginPath(); ctx.moveTo(x, ty); ctx.lineTo(x + w, ty); ctx.stroke();
    text(ctx, String(i), x + w / 2, i === 0 ? ty - 6 : ty + 18, 14, '#ffffff', 'center', 'bold');
  }
  text(ctx, `LEVEL ${state.tideLevel}`, x + w / 2, y + h + 34, 16,
    state.tideLevel === 0 ? '#7bf1a8' : '#ffd166', 'center', 'bold');
}

function drawChart(ctx, state) {
  const x = 330, y = 104, w = 370, h = 196;
  roundRect(ctx, x, y, w, h, 8, '#f2e3bd', '#8a6d3b');
  ctx.fillStyle = '#8a6d3b';
  ctx.fillRect(x, y, w, 40);
  text(ctx, 'TIDE CHART - IN PLAIN SIGHT', x + w / 2, y + 28, 21, '#fff7dd', 'center', 'bold');
  text(ctx, 'LOW row  (keypad code):', x + 24, y + 76, 19, '#4a3220', 'left', 'bold');
  state.codes.lowRow.forEach((d, i) => {
    const bx = x + 24 + i * 62;
    roundRect(ctx, bx, y + 88, 52, 52, 8, '#123447', '#8a6d3b');
    text(ctx, String(d), bx + 26, y + 126, 34, '#ffd166', 'center', 'bold');
  });
  text(ctx, `HIGH = ${state.codes.highTide}`, x + 270, y + 112, 20, '#7a1f1f', 'left', 'bold');
  text(ctx, 'final dial:', x + 288, y + 138, 17, '#4a3220', 'left', 'bold');
  text(ctx, 'HIGH + flashes', x + 24, y + 172, 20, '#7a1f1f', 'left', 'bold');
  text(ctx, '(logbook flashes)', x + 196, y + 172, 17, '#4a3220', 'left');
}

function drawLockerAndBoot(ctx, state) {
  const open = state.flags.lockerOpen;
  roundRect(ctx, 36, 356, 140, 214, 8, open ? '#274b3a' : '#1d4a5e', '#6fa8b8');
  ctx.strokeStyle = '#0a1d29';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 370, 116, 86);
  ctx.strokeRect(48, 466, 116, 86);
  if (open) {
    ctx.fillStyle = '#0d2a1e';
    ctx.fillRect(48, 370, 116, 182);
    ctx.strokeStyle = '#3d7186';
    ctx.beginPath(); ctx.moveTo(48, 430); ctx.lineTo(164, 430); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(48, 496); ctx.lineTo(164, 496); ctx.stroke();
    text(ctx, 'EMPTY', 106, 470, 18, '#7bf1a8', 'center', 'bold');
  } else {
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(150, 462, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(147, 462, 6, 16);
  }
  labelPlate(ctx, open ? 'LOCKER OPEN' : 'LOCKER', 106, 578, 132);
  // Boot
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.moveTo(210, 472); ctx.lineTo(254, 472); ctx.lineTo(254, 528);
  ctx.lineTo(302, 540); ctx.lineTo(304, 568); ctx.lineTo(206, 568); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e1c10';
  ctx.fillRect(206, 558, 98, 12);
  if (!state.flags.bootSearched) {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(232, 462, 10, 0, Math.PI * 2); ctx.stroke();
  }
  labelPlate(ctx, 'BOOT', 248, 578, 84);
}

function drawDesk(ctx, state) {
  ctx.fillStyle = '#6b4527';
  ctx.fillRect(330, 530, 370, 16);
  ctx.fillStyle = '#54341e';
  ctx.fillRect(338, 546, 86, 78);
  ctx.fillRect(606, 546, 86, 78);
  ctx.strokeStyle = '#2e1c10';
  ctx.lineWidth = 3;
  ctx.strokeRect(348, 556, 66, 26);
  ctx.strokeRect(348, 590, 66, 26);
  ctx.strokeRect(616, 556, 66, 26);
  ctx.strokeRect(616, 590, 66, 26);
  // Open logbook
  roundRect(ctx, 404, 452, 170, 84, 6, '#f7ecd2', '#8a6d3b');
  ctx.strokeStyle = '#8a6d3b';
  ctx.beginPath(); ctx.moveTo(489, 452); ctx.lineTo(489, 536); ctx.stroke();
  text(ctx, 'LOGBOOK', 489, 476, 17, '#4a3220', 'center', 'bold');
  if (state.items.includes('logbook')) {
    for (let i = 0; i < state.codes.flashes; i++) {
      ctx.fillStyle = '#e9a13b';
      ctx.beginPath();
      ctx.arc(440 + i * 34, 502, 11, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, '!', 440 + i * 34, 508, 15, '#4a3220', 'center', 'bold');
    }
    text(ctx, `${state.codes.flashes} flashes, then the bell`, 489, 530, 14, '#7a1f1f', 'center', 'bold');
  } else {
    text(ctx, 'swollen shut', 489, 508, 16, '#7a6a4a', 'center', 'bold');
  }
  // Lamp
  const lit = state.flags.lampLit;
  if (lit) {
    const glow = ctx.createRadialGradient(650, 452, 6, 650, 452, 130);
    glow.addColorStop(0, 'rgba(255,209,102,0.55)');
    glow.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(520, 322, 260, 260);
  }
  ctx.strokeStyle = '#d9b36c';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(650, 536); ctx.lineTo(650, 478); ctx.stroke();
  ctx.fillStyle = lit ? '#ffd166' : '#5e6a70';
  ctx.beginPath();
  ctx.moveTo(618, 478); ctx.lineTo(682, 478); ctx.lineTo(666, 436); ctx.lineTo(634, 436);
  ctx.closePath(); ctx.fill();
  labelPlate(ctx, lit ? 'LAMP LIT' : 'LAMP', 650, 578, 104);
  labelPlate(ctx, 'DESK', 489, 578, 84);
}

function drawPumpAndHatch(ctx, state, t) {
  ctx.fillStyle = '#33565e';
  ctx.fillRect(742, 470, 42, 102);
  ctx.fillStyle = '#1d4a5e';
  ctx.beginPath(); ctx.arc(763, 446, 42, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = state.flags.crankFitted ? '#ffd166' : '#5e7a82';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(763, 446, 34, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + (state.flags.crankFitted ? t / 900 : 0);
    ctx.beginPath();
    ctx.moveTo(763, 446);
    ctx.lineTo(763 + Math.cos(a) * 34, 446 + Math.sin(a) * 34);
    ctx.stroke();
  }
  ctx.fillStyle = '#d9b36c';
  ctx.beginPath(); ctx.arc(763, 446, 9, 0, Math.PI * 2); ctx.fill();
  labelPlate(ctx, state.flags.crankFitted ? 'PUMP: DRAIN' : 'PUMP', 763, 578, 126);
  // Floor hatch
  const dry = state.tideLevel === 0;
  roundRect(ctx, 360, 572, 220, 62, 8, dry ? '#6b4a2a' : '#3a2a1c', dry ? '#ffd166' : '#274b5e');
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  for (let x = 396; x < 580; x += 36) {
    ctx.beginPath(); ctx.moveTo(x, 572); ctx.lineTo(x, 634); ctx.stroke();
  }
  text(ctx, state.flags.hatchOpen ? 'HATCH OPEN' : dry ? 'FLOOR HATCH - OPEN IT' : 'HATCH UNDER WATER',
    470, 610, 18, dry ? '#ffe9a8' : '#8fb6c2', 'center', 'bold');
}

function lockPlate(ctx, x, y, w, title, sub, open) {
  roundRect(ctx, x, y, w, 74, 10, open ? '#14532d' : '#3d1d1d', open ? '#7bf1a8' : '#e07a5f');
  text(ctx, title, x + 16, y + 30, 19, '#ffffff', 'left', 'bold');
  text(ctx, sub, x + 16, y + 56, 16, open ? '#b7f4cc' : '#f2c4b3', 'left', 'bold');
  text(ctx, open ? 'OPEN' : 'LOCKED', x + w - 14, y + 30, 16,
    open ? '#7bf1a8' : '#ff9e7a', 'right', 'bold');
}

function drawDoor(ctx, state) {
  const x = 824, y = 104, w = 220, h = 496;
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, state.wonAt ? '#2e6b4f' : '#2b4a5a');
  grad.addColorStop(1, state.wonAt ? '#1d4a35' : '#17303d');
  roundRect(ctx, x, y, w, h, 14, grad, '#8fb6c2');
  ctx.strokeStyle = 'rgba(200,230,240,0.25)';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 14, y + 14, w - 28, h - 28);
  text(ctx, state.wonAt ? 'OPEN - CLIMB!' : 'ESCAPE DOOR', x + w / 2, y + 44, 23, '#ffffff', 'center', 'bold');
  lockPlate(ctx, x + 18, y + 62, w - 36, 'LOCK 1', 'iron key', state.locks.ironKey);
  lockPlate(ctx, x + 18, y + 150, w - 36, 'LOCK 2', 'keypad: low row', state.locks.keypad);
  // Lock 3 with tide dial
  const ly = y + 238;
  roundRect(ctx, x + 18, ly, w - 36, 150, 10,
    state.locks.tideDial ? '#14532d' : '#3d1d1d', state.locks.tideDial ? '#7bf1a8' : '#e07a5f');
  text(ctx, 'LOCK 3 - TIDE DIAL', x + w / 2, ly + 28, 18, '#ffffff', 'center', 'bold');
  const cx = x + w / 2, cy = ly + 82;
  ctx.fillStyle = '#0d2a3a';
  ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    text(ctx, String(i), cx + Math.cos(a) * 30, cy + Math.sin(a) * 30 + 5, 13, '#b9d6de', 'center', 'bold');
  }
  const pa = -Math.PI / 2 + (state.dialValue / 10) * Math.PI * 2;
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(pa) * 26, cy + Math.sin(pa) * 26); ctx.stroke();
  text(ctx, String(state.dialValue), cx, cy + 8, 24, '#ffffff', 'center', 'bold');
  text(ctx, state.locks.tideDial ? 'OPEN' : 'high + flashes', cx, ly + 142, 16,
    state.locks.tideDial ? '#7bf1a8' : '#f2c4b3', 'center', 'bold');
  // Dial buttons
  [[852, '-'], [964, '+']].forEach(([bx, sign]) => {
    roundRect(ctx, bx, 500, 52, 52, 10, '#1a4056', '#ffd166');
    text(ctx, sign, bx + 26, 538, 32, '#ffd166', 'center', 'bold');
  });
  text(ctx, 'dial', x + w / 2, 532, 15, '#d7edf2', 'center', 'bold');
  text(ctx, 'click door when 3/3 open', x + w / 2, 584, 15, '#9fc3cd', 'center', 'bold');
}

function drawWater(ctx, state, t) {
  if (state.tideLevel === 0) return;
  const top = 648 - state.tideLevel * 44;
  ctx.fillStyle = 'rgba(32,150,180,0.42)';
  ctx.beginPath();
  ctx.moveTo(0, 648);
  for (let x = 0; x <= 1280; x += 16) {
    ctx.lineTo(x, top + Math.sin(x / 46 + t / 380) * 5);
  }
  ctx.lineTo(1280, 648);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,240,250,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= 1280; x += 16) {
    const y = top + Math.sin(x / 46 + t / 380) * 5;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

export function drawRoom(ctx, state, t) {
  drawWallAndFloor(ctx, t);
  drawPorthole(ctx, t);
  drawTideGauge(ctx, state);
  drawChart(ctx, state);
  drawLockerAndBoot(ctx, state);
  drawDesk(ctx, state);
  drawPumpAndHatch(ctx, state, t);
  drawDoor(ctx, state);
  drawWater(ctx, state, t);
}
