// Inventory: what the keeper has found, drawn as labelled slots.
export const ITEM_DEFS = {
  smallKey: { name: 'SMALL KEY', note: 'from the boot', color: '#ffd166' },
  crank: { name: 'PUMP CRANK', note: 'fits the pump', color: '#f4a261' },
  logbook: { name: 'LOGBOOK', note: 'count the flashes', color: '#e9c46a' },
  ironKey: { name: 'IRON KEY', note: 'opens Lock 1', color: '#ced4da' },
  fuse: { name: 'LAMP FUSE', note: 'lights the desk', color: '#90e0a8' },
  chartCopy: { name: 'CHART COPY', note: 'low row, high tide', color: '#a8dadc' },
};

export function drawItemIcon(ctx, id, cx, cy, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  if (id === 'smallKey' || id === 'ironKey') {
    ctx.beginPath(); ctx.arc(cx - 16, cy, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 4, cy); ctx.lineTo(cx + 30, cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 20, cy); ctx.lineTo(cx + 20, cy + 13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 30, cy); ctx.lineTo(cx + 30, cy + 16); ctx.stroke();
  } else if (id === 'crank') {
    ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 22, cy - 14); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + 26, cy - 17, 7, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'logbook' || id === 'chartCopy') {
    ctx.strokeRect(cx - 24, cy - 18, 48, 36);
    ctx.beginPath(); ctx.moveTo(cx, cy - 18); ctx.lineTo(cx, cy + 18); ctx.stroke();
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(cx - 18, cy - 8 + i * 9); ctx.lineTo(cx - 5, cy - 8 + i * 9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 5, cy - 8 + i * 9); ctx.lineTo(cx + 18, cy - 8 + i * 9); ctx.stroke();
    }
  } else if (id === 'fuse') {
    ctx.strokeRect(cx - 10, cy - 24, 20, 48);
    ctx.beginPath(); ctx.moveTo(cx, cy - 24); ctx.lineTo(cx, cy + 24); ctx.stroke();
  }
  ctx.restore();
}

export function drawInventory(ctx, state, roundRect, text) {
  ctx.fillStyle = '#0a1d29';
  ctx.fillRect(0, 648, 1280, 152);
  ctx.fillStyle = '#123447';
  ctx.fillRect(0, 648, 1280, 4);
  text(ctx, 'INVENTORY - WHAT YOU HAVE FOUND', 24, 676, 17, '#8fd8e8', 'left', 'bold');
  const ids = Object.keys(ITEM_DEFS);
  ids.forEach((id, i) => {
    const x = 24 + i * 158;
    const y = 688;
    const held = state.items.includes(id);
    roundRect(ctx, x, y, 146, 96, 10, held ? '#17394d' : '#0d2433', held ? ITEM_DEFS[id].color : '#274b5e');
    if (held) {
      drawItemIcon(ctx, id, x + 73, y + 34, ITEM_DEFS[id].color);
      text(ctx, ITEM_DEFS[id].name, x + 73, y + 70, 16, '#ffffff', 'center', 'bold');
      text(ctx, ITEM_DEFS[id].note, x + 73, y + 88, 13, '#b9d6de', 'center');
    } else {
      text(ctx, '?', x + 73, y + 44, 30, '#33596b', 'center', 'bold');
      text(ctx, 'not found yet', x + 73, y + 76, 13, '#4d7182', 'center');
    }
  });
  const x = 24 + ids.length * 158 + 8;
  roundRect(ctx, x, 688, 1280 - x - 20, 96, 10, '#0d2433', '#274b5e');
  text(ctx, 'CLICK objects  -  type keypad digits', x + 14, 716, 15, '#d7edf2', 'left', 'bold');
  text(ctx, 'H = hint when stalled', x + 14, 742, 15, '#9fc3cd', 'left');
  text(ctx, 'R = restart, new codes', x + 14, 766, 15, '#9fc3cd', 'left');
}
