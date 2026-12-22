// Keypad panel: Lock 2's keypad, its geometry shared by drawing and clicks.
export const KEYPAD = { x: 1064, y: 104, w: 192, h: 326 };
export const KEY_LABELS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];

export function keyRect(index) {
  const col = index % 3;
  const row = Math.floor(index / 3);
  return { x: KEYPAD.x + 14 + col * 56, y: KEYPAD.y + 104 + row * 54, w: 50, h: 46 };
}

export function keyAt(px, py) {
  for (let i = 0; i < KEY_LABELS.length; i++) {
    const r = keyRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return KEY_LABELS[i];
  }
  return null;
}

export function drawKeypadPanel(ctx, state, roundRect, text) {
  roundRect(ctx, KEYPAD.x, KEYPAD.y, KEYPAD.w, KEYPAD.h, 14, '#102a3a', '#3d7186');
  text(ctx, 'LOCK 2 KEYPAD', KEYPAD.x + KEYPAD.w / 2, KEYPAD.y + 30, 19, '#ffffff', 'center', 'bold');
  text(ctx, state.locks.keypad ? 'OPEN' : 'enter the low row', KEYPAD.x + KEYPAD.w / 2, KEYPAD.y + 54, 15,
    state.locks.keypad ? '#7bf1a8' : '#9fc3cd', 'center', 'bold');
  const shown = state.locks.keypad ? 'OPEN' : (state.keypadEntry.padEnd(4, '_').split('').join(' '));
  roundRect(ctx, KEYPAD.x + 14, KEYPAD.y + 64, KEYPAD.w - 28, 34, 7, '#04141d', '#2b5a6e');
  text(ctx, shown, KEYPAD.x + KEYPAD.w / 2, KEYPAD.y + 88, 24, '#7bf1a8', 'center', 'bold');
  KEY_LABELS.forEach((label, i) => {
    const r = keyRect(i);
    const accent = label === 'OK' ? '#1d6f4a' : label === 'C' ? '#6e2b2b' : '#1a4056';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8, accent, '#4d8296');
    text(ctx, label, r.x + r.w / 2, r.y + 30, 21, '#ffffff', 'center', 'bold');
  });
}
