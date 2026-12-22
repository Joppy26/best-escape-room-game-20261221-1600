// Inventory: what the keeper has found, drawn as labelled slots in the
// bottom bar. Clicking the logbook or chart copy re-opens its inspect view.
export const ITEM_DEFS = {
  smallKey: { name: 'SMALL KEY', note: 'from the boot', color: '#ffd166', blurb: 'A small brass key, green with salt. It fits a small lock.' },
  crank: { name: 'PUMP CRANK', note: 'fits the pump', color: '#f4a261', blurb: 'A heavy crank handle. The pump is missing exactly this.' },
  logbook: { name: 'LOGBOOK', note: 'click to read', color: '#e9c46a', blurb: 'The keeper logbook. Click it to read the last entries.' },
  ironKey: { name: 'IRON KEY', note: 'opens Lock 1', color: '#ced4da', blurb: 'A cold iron key. Lock 1 on the escape door wants it.' },
  fuse: { name: 'LAMP FUSE', note: 'lights the desk', color: '#90e0a8', blurb: 'A glass fuse. The dead desk lamp needs one.' },
  chartCopy: { name: 'CHART COPY', note: 'click to study', color: '#a8dadc', blurb: 'Your copy of the tide chart. Click it to study the heights.' },
};

export const SLOT = { x: 16, y: 700, w: 126, h: 88, gap: 8 };

export function slotRect(index) {
  return { x: SLOT.x + index * (SLOT.w + SLOT.gap), y: SLOT.y, w: SLOT.w, h: SLOT.h };
}

export function inventoryAt(px, py) {
  const ids = Object.keys(ITEM_DEFS);
  for (let i = 0; i < ids.length; i++) {
    const r = slotRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return ids[i];
  }
  return null;
}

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
    ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 21, cy - 13); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + 25, cy - 16, 7, 0, Math.PI * 2); ctx.fill();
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
    ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawInventory(ctx, state, rr, text) {
  const ids = Object.keys(ITEM_DEFS);
  ids.forEach((id, i) => {
    const r = slotRect(i);
    const held = state.items.includes(id);
    const hover = state.hoverId === `inv:${id}`;
    rr(ctx, r.x, r.y, r.w, r.h, 10,
      held ? (hover ? '#1e4a63' : '#17394d') : '#0d2433',
      held ? ITEM_DEFS[id].color : '#274b5e');
    if (held) {
      drawItemIcon(ctx, id, r.x + r.w / 2, r.y + 30, ITEM_DEFS[id].color);
      text(ctx, ITEM_DEFS[id].name, r.x + r.w / 2, r.y + 64, 15, '#ffffff', 'center', 'bold');
      text(ctx, ITEM_DEFS[id].note, r.x + r.w / 2, r.y + 81, 12.5, '#b9d6de', 'center');
    } else {
      text(ctx, '?', r.x + r.w / 2, r.y + 42, 30, '#33596b', 'center', 'bold');
      text(ctx, 'not found yet', r.x + r.w / 2, r.y + 70, 12.5, '#4d7182', 'center');
    }
  });
}
