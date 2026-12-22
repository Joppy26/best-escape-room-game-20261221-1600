// Keypad: Lock 2's keypad as a close-up modal, opened from the door plate
// (or by typing a digit / pressing K). Geometry shared by drawing + clicks.
export const KEYPAD_MODAL = { x: 430, y: 96, w: 420, h: 568 };
export const KEY_LABELS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];

export function keyRect(index) {
  const col = index % 3;
  const row = Math.floor(index / 3);
  return {
    x: KEYPAD_MODAL.x + 48 + col * 112,
    y: KEYPAD_MODAL.y + 214 + row * 78,
    w: 100,
    h: 66,
  };
}

export function keypadCloseRect() {
  return { x: KEYPAD_MODAL.x + KEYPAD_MODAL.w - 52, y: KEYPAD_MODAL.y + 14, w: 38, h: 38 };
}

export function keyAt(px, py) {
  for (let i = 0; i < KEY_LABELS.length; i++) {
    const r = keyRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return KEY_LABELS[i];
  }
  return null;
}

export function drawKeypadModal(ctx, state, rr, text, hoverKey) {
  const m = KEYPAD_MODAL;
  ctx.fillStyle = 'rgba(3,14,22,0.72)';
  ctx.fillRect(0, 0, 1280, 800);
  // Brass plate with rivets
  rr(ctx, m.x, m.y, m.w, m.h, 22, '#142f42', '#c9a45c');
  ctx.strokeStyle = 'rgba(201,164,92,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(m.x + 14, m.y + 14, m.w - 28, m.h - 28);
  ctx.fillStyle = '#c9a45c';
  [[26, 26], [m.w - 26, 26], [26, m.h - 26], [m.w - 26, m.h - 26]].forEach(([dx, dy]) => {
    ctx.beginPath(); ctx.arc(m.x + dx, m.y + dy, 6, 0, Math.PI * 2); ctx.fill();
  });
  text(ctx, 'LOCK 2', m.x + m.w / 2, m.y + 58, 20, '#8fd8e8', 'center', 'bold');
  text(ctx, 'SIGNAL KEYPAD', m.x + m.w / 2, m.y + 96, 34, '#ffffff', 'center', 'bold');
  text(ctx, state.locks.keypad ? 'OPEN' : 'Four digits. Derived, not written anywhere.',
    m.x + m.w / 2, m.y + 126, 17, state.locks.keypad ? '#7bf1a8' : '#b9d6de', 'center', 'bold');
  // Display
  rr(ctx, m.x + 48, m.y + 142, m.w - 96, 58, 10, '#04141d', '#2b5a6e');
  const shown = state.locks.keypad
    ? 'O P E N'
    : state.keypadEntry.padEnd(4, '_').split('').join('  ');
  text(ctx, shown, m.x + m.w / 2, m.y + 182, 36, '#7bf1a8', 'center', 'bold');
  KEY_LABELS.forEach((label, i) => {
    const r = keyRect(i);
    const hover = hoverKey === label;
    const accent = label === 'OK' ? (hover ? '#27a35f' : '#1d6f4a')
      : label === 'C' ? (hover ? '#9a3d3d' : '#6e2b2b')
        : (hover ? '#2a5a78' : '#1a4056');
    rr(ctx, r.x, r.y, r.w, r.h, 12, accent, hover ? '#ffd166' : '#4d8296');
    text(ctx, label, r.x + r.w / 2, r.y + 44, 30, '#ffffff', 'center', 'bold');
  });
  const c = keypadCloseRect();
  rr(ctx, c.x, c.y, c.w, c.h, 9, '#0d2a3a', '#4d8296');
  text(ctx, '×', c.x + c.w / 2, c.y + 29, 26, '#e8f6f9', 'center', 'bold');
  text(ctx, 'type digits · Enter = OK · Esc = step back',
    m.x + m.w / 2, m.y + m.h - 24, 15, '#8fb6c2', 'center');
}
