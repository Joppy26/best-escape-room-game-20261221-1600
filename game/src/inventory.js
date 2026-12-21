// Inventory: the found tools, their names, and the little painted icons used
// both in the room (where they lie) and in the inventory bar (where they ride).

export const ITEMS = {
  can: { id: 'can', name: 'Watering can', hint: 'Empty. The fountain is right there.' },
  canFull: { id: 'canFull', name: 'Can of fountain water', hint: 'Something dry and thirsty wants this.' },
  shears: { id: 'shears', name: 'Pruning shears', hint: 'Sharp enough for the ivy on the drawer.' },
  brassKey: { id: 'brassKey', name: 'Brass key', hint: 'Fits the big keyhole in the iron door.' },
  prism: { id: 'prism', name: 'Glass prism', hint: 'It wants a beam of moonlight.' },
};

export function createInventory() {
  const held = [];
  let selected = null;
  return {
    held,
    get selected() { return selected; },
    has(id) { return held.includes(id); },
    add(id) { if (!held.includes(id)) held.push(id); },
    remove(id) {
      const i = held.indexOf(id);
      if (i >= 0) held.splice(i, 1);
      if (selected === id) selected = null;
    },
    replace(oldId, newId) {
      const i = held.indexOf(oldId);
      if (i >= 0) held[i] = newId; else this.add(newId);
      if (selected === oldId) selected = newId;
    },
    select(id) { selected = selected === id ? null : id; return selected; },
    clearSelection() { selected = null; },
  };
}

// ---- item icons, drawn at (x, y) inside a box of `size` -------------------

export function drawWateringCan(ctx, x, y, size, full) {
  const s = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = full ? '#2e9cca' : '#7fb3c8';
  ctx.strokeStyle = '#12303f';
  ctx.lineWidth = 3;
  // body
  ctx.beginPath();
  ctx.roundRect(14, 24, 30, 30, 6);
  ctx.fill(); ctx.stroke();
  // spout + rose head
  ctx.beginPath();
  ctx.moveTo(16, 34); ctx.lineTo(2, 20); ctx.lineTo(8, 14); ctx.lineTo(20, 26);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(5, 15, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // handle
  ctx.strokeStyle = '#12303f';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(46, 36, 11, -1.2, 1.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(29, 24, 12, Math.PI, 0); ctx.stroke();
  if (full) {
    ctx.fillStyle = '#bdefff';
    ctx.beginPath(); ctx.ellipse(29, 28, 11, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4cc9f0';
    for (const dx of [-2, 4, 10]) {
      ctx.beginPath(); ctx.arc(dx, 26 + (dx % 3) * 4, 2.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

export function drawShears(ctx, x, y, size) {
  const s = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  // blades
  ctx.fillStyle = '#dfe7ee';
  ctx.strokeStyle = '#26313b';
  ctx.lineWidth = 2.5;
  for (const flip of [1, -1]) {
    ctx.beginPath();
    ctx.moveTo(32, 34);
    ctx.lineTo(32 + 20 * flip, 6);
    ctx.lineTo(32 + 8 * flip, 34);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // pivot
  ctx.fillStyle = '#ffc53d';
  ctx.beginPath(); ctx.arc(32, 36, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // handles
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(20, 52, 8, 10, 0.5, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(44, 52, 8, 10, -0.5, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

export function drawBrassKey(ctx, x, y, size) {
  const s = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#8a5a12';
  ctx.fillStyle = '#ffc53d';
  ctx.lineWidth = 4;
  // bow
  ctx.beginPath(); ctx.arc(18, 20, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(18, 20, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // shaft
  ctx.strokeStyle = '#e8a91c';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(26, 28); ctx.lineTo(52, 54); ctx.stroke();
  // teeth
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(44, 46); ctx.lineTo(54, 40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(50, 52); ctx.lineTo(60, 47); ctx.stroke();
  ctx.restore();
}

export function drawPrism(ctx, x, y, size) {
  const s = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const grad = ctx.createLinearGradient(8, 54, 56, 10);
  grad.addColorStop(0, '#7be0ff');
  grad.addColorStop(0.5, '#e6fbff');
  grad.addColorStop(1, '#ffb3e2');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#1d4e5f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(32, 6); ctx.lineTo(56, 54); ctx.lineTo(8, 54);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(29,78,95,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(32, 6); ctx.lineTo(32, 54); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20, 32); ctx.lineTo(46, 32); ctx.stroke();
  // rainbow flecks
  const flecks = ['#ef476f', '#ffc53d', '#57cc5e', '#4cc9f0'];
  flecks.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(50 + i * 3, 58 - i * 5, 2.6, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}

export function drawItemIcon(ctx, id, x, y, size) {
  if (id === 'can') drawWateringCan(ctx, x, y, size, false);
  else if (id === 'canFull') drawWateringCan(ctx, x, y, size, true);
  else if (id === 'shears') drawShears(ctx, x, y, size);
  else if (id === 'brassKey') drawBrassKey(ctx, x, y, size);
  else if (id === 'prism') drawPrism(ctx, x, y, size);
}
