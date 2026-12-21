// All painting: the moonlit glasshouse in one frame, HUD, inventory bar,
// title / help / chart / win screens. Plain canvas, no images, no libraries.
import {
  DIFFICULTIES, FLOWERS, INVENTORY_Y, VIEW_H, VIEW_W, formatClock, gradeForEscape,
} from './config.js';
import { ITEMS, drawItemIcon, drawPrism, drawShears } from './inventory.js';
import { drawDialPanel, drawKeypadPanel } from './keypad.js';
import { colourById, flowerById } from './puzzles.js';
import { GEO, hotspots, locksRemaining, objectiveLine, potRect, totalSeconds } from './room.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

export const HUD_BUTTONS = [
  { id: 'hint', label: '💡 HINT (H)', x: 884, y: 10, w: 118, h: 42 },
  { id: 'help', label: '? HELP', x: 1012, y: 10, w: 82, h: 42 },
  { id: 'restart', label: '↻ RESTART', x: 1104, y: 10, w: 164, h: 42 },
];
export const TITLE_START = { x: 490, y: 548, w: 300, h: 64 };
export const WIN_AGAIN = { x: 470, y: 548, w: 340, h: 58 };

export function inventorySlotRect(index) {
  return { x: 330 + index * 104, y: INVENTORY_Y + 8, w: 96, h: 68 };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circle(ctx, x, y, r, fill, stroke = null, lineWidth = 3) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}
function label(ctx, text, x, y, size, colour, align = 'center', font = 'Georgia, serif', weight = 'bold') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}
function pseudo(i) {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

function drawLeaf(ctx, x, y, len, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.32, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.32, 0, 0);
  ctx.fill();
  ctx.restore();
}

function drawFlowerHead(ctx, x, y, r, flower) {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    circle(ctx, x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, r * 0.62, flower.petal);
  }
  circle(ctx, x, y, r * 0.5, flower.centre, 'rgba(90,60,0,0.5)', 2);
}

function drawPlant(ctx, x, y, scale, colourA, colourB, t, swaySeed) {
  const sway = Math.sin(t * 0.9 + swaySeed) * 3;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.42;
    drawLeaf(ctx, x + sway * (i % 3) * 0.4, y, scale * (0.8 + pseudo(swaySeed * 10 + i) * 0.5), a, i % 2 ? colourA : colourB);
  }
}

function drawSkyAndGlass(ctx, state, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, state.variant.skyTop);
  grad.addColorStop(0.62, state.variant.skyBottom);
  grad.addColorStop(1, '#17301f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // stars
  for (let i = 0; i < 130; i++) {
    const x = pseudo(i) * VIEW_W;
    const y = pseudo(i + 500) * 430;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.4 + i));
    ctx.fillStyle = `rgba(255,250,220,${0.35 + tw * 0.6})`;
    circle(ctx, x, y, pseudo(i + 900) * 1.8 + 0.7, ctx.fillStyle);
  }
  // moon + halo, centre top behind the dome
  const halo = ctx.createRadialGradient(338, 150, 20, 338, 150, 230);
  halo.addColorStop(0, 'rgba(255,244,196,0.5)');
  halo.addColorStop(1, 'rgba(255,244,196,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(90, -60, 500, 430);
  circle(ctx, 338, 150, 52, '#fff3c4', '#e8d48a', 3);
  circle(ctx, 318, 136, 10, '#ead9a0');
  circle(ctx, 356, 166, 8, '#ead9a0');
  circle(ctx, 344, 128, 6, '#ead9a0');
  // distant hills + pine silhouettes through the glass
  ctx.fillStyle = '#12283e';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  for (let x = 0; x <= VIEW_W; x += 80) ctx.lineTo(x, 430 + pseudo(x) * 55);
  ctx.lineTo(VIEW_W, 560); ctx.lineTo(0, 560); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0d2033';
  for (let i = 0; i < 26; i++) {
    const x = 20 + i * 50 + pseudo(i + 77) * 22;
    const h = 54 + pseudo(i + 31) * 60;
    ctx.beginPath();
    ctx.moveTo(x, 520 - h); ctx.lineTo(x - 15, 520); ctx.lineTo(x + 15, 520);
    ctx.closePath(); ctx.fill();
  }
  // glass dome ribs
  ctx.strokeStyle = 'rgba(190,225,255,0.4)';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 8; i++) {
    const x = i * (VIEW_W / 8);
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.quadraticCurveTo(640 + (x - 640) * 0.55, 40, 640, 26);
    ctx.stroke();
  }
  for (const [y, inset] of [[120, 130], [230, 60], [350, 24], [470, 6]]) {
    ctx.beginPath();
    ctx.moveTo(inset, y + 90);
    ctx.quadraticCurveTo(640, y - 90, VIEW_W - inset, y + 90);
    ctx.stroke();
  }
  // frost variant: pale fern frost in the corners
  if (state.variant.id === 'frost') {
    ctx.strokeStyle = 'rgba(220,245,255,0.75)';
    ctx.lineWidth = 2;
    for (const cornerX of [8, VIEW_W - 8]) {
      for (let i = 0; i < 9; i++) {
        const a = (cornerX < 100 ? 0.25 : Math.PI - 0.25) + (i - 4) * 0.16;
        ctx.beginPath();
        ctx.moveTo(cornerX, 70);
        ctx.lineTo(cornerX + Math.cos(a) * (60 + i * 9), 70 + Math.sin(a) * (60 + i * 9));
        ctx.stroke();
      }
    }
  }
}

function drawFloor(ctx) {
  const grad = ctx.createLinearGradient(0, 540, 0, INVENTORY_Y);
  grad.addColorStop(0, '#3d5a44');
  grad.addColorStop(1, '#22382a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 540, VIEW_W, INVENTORY_Y - 540);
  ctx.strokeStyle = 'rgba(210,240,210,0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 12; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + (i - 6) * 62, 540);
    ctx.lineTo(640 + (i - 6) * 150, INVENTORY_Y);
    ctx.stroke();
  }
  for (const y of [562, 592, 618]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
  }
  // round rug under the cat
  ctx.fillStyle = '#7a2e4d';
  ctx.beginPath(); ctx.ellipse(1188, 610, 104, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffc53d';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(1188, 610, 86, 19, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(1188, 610, 58, 12, 0, 0, Math.PI * 2); ctx.stroke();
}

function drawLantern(ctx, x, y, t, seed) {
  const sway = Math.sin(t * 1.1 + seed) * 5;
  ctx.strokeStyle = 'rgba(20,16,8,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, 62); ctx.lineTo(x + sway, y - 26); ctx.stroke();
  const glow = ctx.createRadialGradient(x + sway, y, 4, x + sway, y, 86);
  glow.addColorStop(0, 'rgba(255,190,80,0.55)');
  glow.addColorStop(1, 'rgba(255,190,80,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x + sway - 86, y - 86, 172, 172);
  ctx.fillStyle = '#ffdf9e';
  ctx.strokeStyle = '#7a4d12';
  ctx.lineWidth = 3;
  rr(ctx, x + sway - 17, y - 26, 34, 48, 10); ctx.fill(); ctx.stroke();
  circle(ctx, x + sway, y - 2, 9 + Math.sin(t * 7 + seed) * 1.6, '#ffb703');
  ctx.fillStyle = '#7a4d12';
  ctx.fillRect(x + sway - 20, y - 32, 40, 8);
  ctx.fillRect(x + sway - 20, y + 20, 40, 7);
}

function drawBookshelf(ctx, state, t) {
  const b = GEO.bookshelf;
  ctx.fillStyle = '#4a2f1d';
  ctx.strokeStyle = '#241407';
  ctx.lineWidth = 4;
  rr(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill(); ctx.stroke();
  const bookColours = ['#c0392b', '#2471a3', '#229954', '#b7950b', '#7d3c98', '#ca6f1e', '#148f77'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const shelfY = b.y + 18 + shelf * 94;
    let x = b.x + 14;
    for (let i = 0; x < b.x + b.w - 30; i++) {
      const w = 15 + pseudo(shelf * 40 + i) * 12;
      const h = 62 + pseudo(shelf * 40 + i + 9) * 16;
      ctx.fillStyle = bookColours[(i + shelf * 3) % bookColours.length];
      ctx.fillRect(x, shelfY + 78 - h, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fillRect(x + 3, shelfY + 86 - h, w - 6, 5);
      x += w + 3;
    }
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(b.x + 8, shelfY + 78, b.w - 16, 10);
  }
  // shears resting on the middle shelf until taken
  if (!state.flags.shearsTaken) {
    circle(ctx, b.x + 132, b.y + 138, 30, 'rgba(255,197,61,0.28)');
    drawShears(ctx, b.x + 104, b.y + 108, 58);
  }
  // drawer: ivy-sealed, then open with the prism
  const d = GEO.drawer;
  ctx.fillStyle = state.flags.drawerCut ? '#2c1a0c' : '#5d3a20';
  ctx.strokeStyle = '#241407';
  ctx.lineWidth = 4;
  rr(ctx, d.x, d.y, d.w, d.h, 8); ctx.fill(); ctx.stroke();
  if (state.flags.drawerCut) {
    if (!state.flags.prismTaken) {
      circle(ctx, d.x + d.w / 2, d.y + d.h / 2, 40, 'rgba(140,230,255,0.35)');
      drawPrism(ctx, d.x + d.w / 2 - 30, d.y + 12, 62);
    } else {
      label(ctx, '✿ lavender drawer', d.x + d.w / 2, d.y + d.h / 2, 17, '#c9a8e8', 'center', 'sans-serif');
    }
  } else {
    circle(ctx, d.x + d.w / 2, d.y + d.h / 2, 9, '#ffc53d', '#7a4d12');
    for (let i = 0; i < 16; i++) {
      const x = d.x + 8 + pseudo(i + 300) * (d.w - 16);
      const y = d.y + 6 + pseudo(i + 400) * (d.h - 12);
      drawLeaf(ctx, x, y, 26 + pseudo(i) * 18, pseudo(i + 60) * Math.PI * 2, i % 2 ? '#2f9e44' : '#1e6b30');
    }
    label(ctx, 'IVY DRAWER', d.x + d.w / 2, d.y + d.h - 13, 15, '#eaffea', 'center', 'sans-serif');
  }
  drawPlant(ctx, b.x + 22, b.y + 4, 54, '#2f9e44', '#57cc5e', t, 3);
}

function drawFountain(ctx, state, t) {
  const f = GEO.fountain;
  const cx = f.x + f.w / 2;
  // basin
  ctx.fillStyle = '#8fa8b8';
  ctx.strokeStyle = '#40586a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(cx, f.y + 196, 98, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4cc9f0';
  ctx.beginPath(); ctx.ellipse(cx, f.y + 190, 86, 23, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a9c2d4';
  ctx.fillRect(cx - 92, f.y + 196, 184, 26);
  ctx.strokeRect(cx - 92, f.y + 196, 184, 26);
  // column + upper bowl
  ctx.fillStyle = '#8fa8b8';
  ctx.fillRect(cx - 13, f.y + 84, 26, 104);
  ctx.strokeRect(cx - 13, f.y + 84, 26, 104);
  ctx.beginPath(); ctx.ellipse(cx, f.y + 84, 58, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7be0ff';
  ctx.beginPath(); ctx.ellipse(cx, f.y + 80, 48, 13, 0, 0, Math.PI * 2); ctx.fill();
  circle(ctx, cx, f.y + 44, 15, '#a9c2d4', '#40586a');
  // animated water arcs + droplets
  ctx.strokeStyle = 'rgba(160,230,255,0.85)';
  ctx.lineWidth = 3;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx, f.y + 40);
    ctx.quadraticCurveTo(cx + side * 52, f.y + 52, cx + side * 50, f.y + 80);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + side * 52, f.y + 86);
    ctx.quadraticCurveTo(cx + side * 84, f.y + 120, cx + side * 78, f.y + 188);
    ctx.stroke();
  }
  for (let i = 0; i < 22; i++) {
    const phase = (t * 0.55 + pseudo(i + 800)) % 1;
    const side = i % 2 ? 1 : -1;
    const x = cx + side * (44 + phase * 40);
    const y = f.y + 84 + phase * phase * 104;
    circle(ctx, x, y, 2.6, 'rgba(200,245,255,0.9)');
  }
  // goldfish
  const fx = cx + Math.sin(t * 0.8) * 42;
  ctx.fillStyle = '#ff9f1c';
  ctx.beginPath(); ctx.ellipse(fx, f.y + 192, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(fx - 12, f.y + 192); ctx.lineTo(fx - 22, f.y + 185); ctx.lineTo(fx - 22, f.y + 199);
  ctx.closePath(); ctx.fill();
  circle(ctx, fx + 7, f.y + 190, 2, '#10203a');
  // lily pads
  for (const dx of [-58, 34, 66]) {
    ctx.fillStyle = '#2f9e44';
    ctx.beginPath(); ctx.ellipse(cx + dx, f.y + 196 + (dx % 7), 15, 6, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawStarChart(ctx, state, big = false) {
  const c = big ? { x: 340, y: 96, w: 600, h: 330 } : GEO.chart;
  ctx.fillStyle = '#f7ead0';
  ctx.strokeStyle = '#8a5a12';
  ctx.lineWidth = big ? 6 : 4;
  rr(ctx, c.x, c.y, c.w, c.h, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#16264d';
  rr(ctx, c.x + 12, c.y + 12, c.w - 24, c.h - 24, 9); ctx.fill();
  label(ctx, '✦ STAR CHART ✦', c.x + c.w / 2, c.y + (big ? 42 : 28), big ? 34 : 22, '#ffe9a8');
  // constellation: one star per flower, joined in chart order
  const pts = state.puzzles.chartOrder.map((id, i) => ({
    id,
    x: c.x + c.w * (0.16 + i * 0.225),
    y: c.y + c.h * (i % 2 === 0 ? (big ? 0.42 : 0.44) : (big ? 0.66 : 0.64)),
  }));
  ctx.strokeStyle = 'rgba(255,233,168,0.85)';
  ctx.lineWidth = big ? 4 : 3;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
  ctx.setLineDash([]);
  pts.forEach((p, i) => {
    const flower = flowerById(p.id);
    circle(ctx, p.x, p.y, big ? 30 : 21, 'rgba(255,243,196,0.25)');
    drawFlowerHead(ctx, p.x, p.y, big ? 19 : 13, flower);
    label(ctx, String(i + 1), p.x, p.y - (big ? 46 : 33), big ? 26 : 19, '#ffc53d', 'center', 'sans-serif');
    label(ctx, flower.name, p.x, p.y + (big ? 48 : 31), big ? 25 : 16, '#ffffff', 'center', 'sans-serif');
    if (i < pts.length - 1) {
      label(ctx, '→', (p.x + pts[i + 1].x) / 2, (p.y + pts[i + 1].y) / 2 - (big ? 26 : 18), big ? 30 : 21, '#7be0ff', 'center', 'sans-serif');
    }
  });
  if (big) label(ctx, 'the order the pots are read in', c.x + c.w / 2, c.y + c.h - 34, 22, '#cfe3ff', 'center', 'Georgia, serif', 'italic');
}

function drawBenchAndPots(ctx, state, t) {
  const b = GEO.bench;
  // bench
  ctx.fillStyle = '#5d3a20';
  ctx.strokeStyle = '#2c1a0c';
  ctx.lineWidth = 4;
  rr(ctx, b.x, b.y + 14, b.w, 26, 6); ctx.fill(); ctx.stroke();
  ctx.fillRect(b.x + 16, b.y + 40, 18, 84);
  ctx.fillRect(b.x + b.w - 34, b.y + 40, 18, 84);
  ctx.strokeRect(b.x + 16, b.y + 40, 18, 84);
  ctx.strokeRect(b.x + b.w - 34, b.y + 40, 18, 84);
  // seed packets + trowel under the bench for detail
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = ['#ef476f', '#ffc53d', '#57cc5e'][i];
    rr(ctx, b.x + 70 + i * 42, b.y + 66, 34, 44, 4); ctx.fill();
    drawFlowerHead(ctx, b.x + 87 + i * 42, b.y + 84, 9, FLOWERS[i]);
  }
  FLOWERS.forEach((flower, i) => {
    const p = potRect(i);
    const cx = p.x + p.w / 2;
    const dry = i === 0 && !state.flags.orchidBloomed;
    // stems + leaves
    ctx.strokeStyle = dry ? '#8a6d3b' : '#1e6b30';
    ctx.lineWidth = 4;
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.moveTo(cx, p.y + 52);
      ctx.quadraticCurveTo(cx + dx, p.y + 30, cx + dx * 1.5, p.y + (dry ? 26 : 14));
      ctx.stroke();
    }
    drawPlant(ctx, cx, p.y + 46, dry ? 30 : 46, dry ? '#a98a4a' : '#2f9e44', dry ? '#c2a15c' : '#57cc5e', t, i * 2 + 1);
    if (!dry) {
      drawFlowerHead(ctx, cx - 18, p.y + 16, 12, flower);
      drawFlowerHead(ctx, cx + 16, p.y + 8, 14, flower);
      drawFlowerHead(ctx, cx + 2, p.y + 30, 10, flower);
    } else {
      label(ctx, '💧?', cx + 22, p.y + 8, 20, '#7be0ff', 'center', 'sans-serif');
    }
    // terracotta pot
    ctx.fillStyle = '#b5542c';
    ctx.strokeStyle = '#5e2410';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(p.x + 6, p.y + 48); ctx.lineTo(p.x + p.w - 6, p.y + 48);
    ctx.lineTo(p.x + p.w - 14, p.y + 92); ctx.lineTo(p.x + 14, p.y + 92);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#cf6a3d';
    rr(ctx, p.x + 2, p.y + 40, p.w - 4, 14, 4); ctx.fill(); ctx.stroke();
    // the clue tag: flower name + digit, readable from the cover shot
    ctx.fillStyle = '#fffbe8';
    ctx.strokeStyle = '#8a5a12';
    ctx.lineWidth = 2;
    rr(ctx, p.x - 3, p.y + 58, p.w + 6, 30, 5); ctx.fill(); ctx.stroke();
    label(ctx, `${flower.name} ${state.puzzles.flowerDigits[flower.id]}`, cx, p.y + 74, 16, '#40260a', 'center', 'sans-serif');
    // brass key glinting in the bloomed orchid soil
    if (i === 0 && state.flags.orchidBloomed && !state.flags.keyTaken) {
      const pulse = 26 + Math.sin(t * 5) * 5;
      circle(ctx, cx + 24, p.y + 38, pulse, 'rgba(255,197,61,0.4)');
      drawItemIcon(ctx, 'brassKey', cx + 4, p.y + 16, 42);
    }
  });
}

function drawTelescopeAndPrism(ctx, state, t) {
  const s = GEO.prismStand;
  // moonbeam
  const beam = ctx.createLinearGradient(360, 170, s.x + 36, s.y + 30);
  beam.addColorStop(0, 'rgba(255,243,196,0.34)');
  beam.addColorStop(1, 'rgba(255,243,196,0.1)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(330, 186); ctx.lineTo(392, 172);
  ctx.lineTo(s.x + 58, s.y + 44); ctx.lineTo(s.x + 12, s.y + 44);
  ctx.closePath(); ctx.fill();
  // stand
  ctx.strokeStyle = '#8a5a12';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(s.x + 36, s.y + 62); ctx.lineTo(s.x + 36, s.y + 96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s.x + 36, s.y + 80); ctx.lineTo(s.x + 8, s.y + 104); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s.x + 36, s.y + 80); ctx.lineTo(s.x + 64, s.y + 104); ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath(); ctx.ellipse(s.x + 36, s.y + 62, 30, 9, 0, 0, Math.PI * 2); ctx.fill();
  if (state.flags.prismPlaced) {
    drawPrism(ctx, s.x + 2, s.y - 10, 70);
    // rainbow fan to the wall above the dial panel + colour spots in order
    const colours = state.puzzles.dialSequence;
    colours.forEach((id, i) => {
      const hex = colourById(id).hex;
      ctx.strokeStyle = hex;
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(s.x + 52, s.y + 34);
      ctx.lineTo(1108, 352 + i * 26);
      ctx.stroke();
      ctx.globalAlpha = 1;
    });
  } else {
    label(ctx, 'prism stand', s.x + 36, s.y + 118, 15, '#ffe9a8', 'center', 'sans-serif');
  }
  // telescope
  const tp = GEO.telescope;
  ctx.strokeStyle = '#5e3d10';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(tp.x + 64, tp.y + 150); ctx.lineTo(tp.x + 22, tp.y + 268); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(tp.x + 64, tp.y + 150); ctx.lineTo(tp.x + 106, tp.y + 268); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(tp.x + 64, tp.y + 150); ctx.lineTo(tp.x + 64, tp.y + 268); ctx.stroke();
  ctx.save();
  ctx.translate(tp.x + 64, tp.y + 128);
  ctx.rotate(-0.62);
  const tube = ctx.createLinearGradient(0, -20, 0, 20);
  tube.addColorStop(0, '#e8b64c');
  tube.addColorStop(0.5, '#fff0b3');
  tube.addColorStop(1, '#a8741a');
  ctx.fillStyle = tube;
  ctx.strokeStyle = '#5e3d10';
  ctx.lineWidth = 3;
  rr(ctx, -78, -19, 156, 38, 16); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7be0ff';
  ctx.beginPath(); ctx.ellipse(78, 0, 10, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a2c05';
  rr(ctx, -96, -9, 20, 18, 6); ctx.fill();
  ctx.restore();
  label(ctx, 'TELESCOPE', tp.x + 64, tp.y + 286, 15, '#cfe3ff', 'center', 'sans-serif');
}

function drawPadlock(ctx, x, y, open, text) {
  ctx.strokeStyle = open ? '#57cc5e' : '#d9dee6';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x, y - 12, 15, Math.PI, open ? Math.PI * 1.75 : 0);
  ctx.stroke();
  ctx.fillStyle = open ? '#2f9e44' : '#c0392b';
  ctx.strokeStyle = '#2b0d08';
  ctx.lineWidth = 3;
  rr(ctx, x - 24, y - 12, 48, 42, 9); ctx.fill(); ctx.stroke();
  circle(ctx, x, y + 6, 7, '#ffe9a8', '#2b0d08', 2);
  ctx.fillStyle = '#2b0d08';
  ctx.fillRect(x - 3, y + 6, 6, 11);
  label(ctx, text, x, y + 48, 15, open ? '#8dff9e' : '#ffd9d9', 'center', 'sans-serif');
  if (open) label(ctx, 'OPEN', x, y - 44, 14, '#8dff9e', 'center', 'sans-serif');
}

function drawDoorAndLocks(ctx, state, t) {
  const d = GEO.door;
  const shakeX = state.shake > 0 ? Math.sin(t * 70) * 4 * state.shake : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  // stone arch
  ctx.fillStyle = '#54626e';
  ctx.strokeStyle = '#232d36';
  ctx.lineWidth = 4;
  rr(ctx, d.x - 18, d.y - 20, d.w + 36, d.h + 20, 26); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 7; i++) {
    ctx.strokeStyle = 'rgba(20,28,36,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(d.x - 18, d.y + 40 + i * 68);
    ctx.lineTo(d.x + d.w + 18, d.y + 40 + i * 68);
    ctx.stroke();
  }
  label(ctx, 'IRON DOOR · 3 LOCKS', d.x + d.w / 2, d.y - 38, 19, '#ffe9a8', 'center', 'sans-serif');
  if (state.escaped) {
    // dawn garden beyond
    const dawn = ctx.createLinearGradient(0, d.y, 0, d.y + d.h);
    dawn.addColorStop(0, '#ffd9a0');
    dawn.addColorStop(0.55, '#ffb3ba');
    dawn.addColorStop(1, '#7bc96f');
    ctx.fillStyle = dawn;
    rr(ctx, d.x, d.y, d.w, d.h, 16); ctx.fill();
    circle(ctx, d.x + d.w / 2, d.y + 128, 40, '#fff3c4', '#ffb703', 3);
    ctx.fillStyle = '#3f7d3a';
    ctx.beginPath();
    ctx.moveTo(d.x, d.y + 330);
    ctx.quadraticCurveTo(d.x + 60, d.y + 270, d.x + d.w, d.y + 340);
    ctx.lineTo(d.x + d.w, d.y + d.h); ctx.lineTo(d.x, d.y + d.h);
    ctx.closePath(); ctx.fill();
    for (let i = 0; i < 12; i++) {
      drawFlowerHead(ctx, d.x + 18 + pseudo(i + 50) * (d.w - 36), d.y + 360 + pseudo(i + 90) * 100, 8, FLOWERS[i % 4]);
    }
    // door swung open to the left
    ctx.fillStyle = '#33404d';
    ctx.strokeStyle = '#141c24';
    ctx.beginPath();
    ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 58, d.y + 44);
    ctx.lineTo(d.x - 58, d.y + d.h - 30); ctx.lineTo(d.x, d.y + d.h);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    const iron = ctx.createLinearGradient(d.x, d.y, d.x + d.w, d.y);
    iron.addColorStop(0, '#3c4a58');
    iron.addColorStop(0.5, '#55687a');
    iron.addColorStop(1, '#2e3a46');
    ctx.fillStyle = iron;
    ctx.strokeStyle = '#141c24';
    ctx.lineWidth = 4;
    rr(ctx, d.x, d.y, d.w, d.h, 16); ctx.fill(); ctx.stroke();
    // planks + rivets + barred window
    ctx.strokeStyle = 'rgba(10,16,22,0.55)';
    ctx.lineWidth = 3;
    for (const dx of [42, 84, 126]) {
      ctx.beginPath(); ctx.moveTo(d.x + dx, d.y + 8); ctx.lineTo(d.x + dx, d.y + d.h - 8); ctx.stroke();
    }
    ctx.fillStyle = '#c9d4de';
    for (let i = 0; i < 8; i++) {
      circle(ctx, d.x + 16, d.y + 30 + i * 60, 4, '#c9d4de');
      circle(ctx, d.x + d.w - 16, d.y + 30 + i * 60, 4, '#c9d4de');
    }
    ctx.fillStyle = '#16264d';
    rr(ctx, d.x + 44, d.y + 26, 80, 74, 10); ctx.fill();
    ctx.strokeStyle = '#141c24';
    for (const dx of [64, 84, 104]) {
      ctx.beginPath(); ctx.moveTo(d.x + dx, d.y + 26); ctx.lineTo(d.x + dx, d.y + 100); ctx.stroke();
    }
    circle(ctx, d.x + 102, d.y + 48, 13, '#fff3c4');
    // handle ring + keyhole
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(d.x + d.w - 38, d.y + 252, 22, 0, Math.PI * 2); ctx.stroke();
    circle(ctx, d.x + d.w - 38, d.y + 224, 11, '#e8b64c', '#7a4d12', 3);
    circle(ctx, d.x + 52, d.y + 238, 13, '#0d141c', '#e8b64c', 4);
    ctx.fillStyle = '#0d141c';
    ctx.beginPath();
    ctx.moveTo(d.x + 45, d.y + 246); ctx.lineTo(d.x + 59, d.y + 246); ctx.lineTo(d.x + 55, d.y + 272); ctx.lineTo(d.x + 49, d.y + 272);
    ctx.closePath(); ctx.fill();
    label(ctx, 'keyhole', d.x + 52, d.y + 292, 14, '#ffe9a8', 'center', 'sans-serif');
  }
  // three padlocks down the door
  drawPadlock(ctx, d.x + 52, d.y + 142, state.locks.key, 'BRASS KEY');
  drawPadlock(ctx, d.x + 52, d.y + 300, state.locks.keypad, 'KEYPAD');
  drawPadlock(ctx, d.x + 52, d.y + 388, state.locks.dial, 'COLOUR DIAL');
  ctx.restore();

  // wall keypad panel (mini)
  const k = GEO.keypadPanel;
  ctx.fillStyle = '#1d2c47';
  ctx.strokeStyle = state.locks.keypad ? '#57cc5e' : '#ffc53d';
  ctx.lineWidth = 4;
  rr(ctx, k.x, k.y, k.w, k.h, 14); ctx.fill(); ctx.stroke();
  label(ctx, 'KEYPAD', k.x + k.w / 2, k.y + 24, 19, '#ffe9a8', 'center', 'sans-serif');
  ctx.fillStyle = '#0a1428';
  rr(ctx, k.x + 16, k.y + 40, k.w - 32, 34, 8); ctx.fill();
  label(ctx, state.locks.keypad ? 'OPEN ✓' : '• • • •', k.x + k.w / 2, k.y + 58, 20, state.locks.keypad ? '#8dff9e' : '#7be0ff', 'center', 'monospace');
  for (let r = 0; r < 3; r++) {
    for (let cIdx = 0; cIdx < 3; cIdx++) {
      ctx.fillStyle = '#2c4a7c';
      rr(ctx, k.x + 18 + cIdx * 36, k.y + 84 + r * 26, 28, 20, 5); ctx.fill();
      label(ctx, String(r * 3 + cIdx + 1), k.x + 32 + cIdx * 36, k.y + 95 + r * 26, 14, '#ffffff', 'center', 'sans-serif');
    }
  }
  // wall dial panel (mini colour wheel)
  const dp = GEO.dialPanel;
  ctx.fillStyle = '#1d2c47';
  ctx.strokeStyle = state.locks.dial ? '#57cc5e' : '#ffc53d';
  ctx.lineWidth = 4;
  rr(ctx, dp.x, dp.y, dp.w, dp.h, 14); ctx.fill(); ctx.stroke();
  label(ctx, 'COLOUR DIAL', dp.x + dp.w / 2, dp.y + 24, 17, '#ffe9a8', 'center', 'sans-serif');
  const cx = dp.x + dp.w / 2;
  const cy = dp.y + 98;
  const colours = ['#19c2b8', '#ffc53d', '#9b5de5', '#ef476f', '#57cc5e', '#4cc9f0'];
  colours.forEach((hex, i) => {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
    circle(ctx, cx + Math.cos(a) * 42, cy + Math.sin(a) * 42, 17, hex, '#101c33', 3);
  });
  circle(ctx, cx, cy, 19, '#c9a227', '#6e5410', 3);
  label(ctx, state.locks.dial ? 'OPEN ✓' : 'press 4', cx, cy, 12, '#3a2c05', 'center', 'sans-serif');
}

function drawCat(ctx, state, t) {
  const c = GEO.cat;
  const cx = c.x + 62;
  const cy = c.y + 30;
  const breathe = Math.sin(t * 1.6) * 2;
  // curled body
  ctx.fillStyle = '#e8913a';
  ctx.strokeStyle = '#8a4d12';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(cx, cy, 54, 24 + breathe * 0.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // stripes
  ctx.strokeStyle = 'rgba(138,77,18,0.7)';
  ctx.lineWidth = 4;
  for (const dx of [-30, -12, 8, 26]) {
    ctx.beginPath(); ctx.moveTo(cx + dx, cy - 20); ctx.lineTo(cx + dx + 4, cy - 4); ctx.stroke();
  }
  // head resting on paws
  circle(ctx, cx - 46, cy - 8 + breathe * 0.3, 22, '#f2a54a', '#8a4d12');
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#f2a54a';
    ctx.beginPath();
    ctx.moveTo(cx - 46 + side * 16, cy - 24);
    ctx.lineTo(cx - 46 + side * 22, cy - 42);
    ctx.lineTo(cx - 46 + side * 4, cy - 30);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.strokeStyle = '#5e3408';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx - 54, cy - 8, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx - 38, cy - 8, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  circle(ctx, cx - 46, cy + 1, 3.5, '#ef476f');
  // tail wrapping round, tip flicking
  ctx.strokeStyle = '#e8913a';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 50, cy + 8);
  ctx.quadraticCurveTo(cx + 66, cy + 26, cx + 30, cy + 26);
  ctx.stroke();
  const flick = Math.sin(t * 2.2) * 6;
  ctx.beginPath();
  ctx.moveTo(cx + 30, cy + 26);
  ctx.quadraticCurveTo(cx + 8, cy + 28, cx - 4, cy + 18 + flick);
  ctx.stroke();
  label(ctx, 'Miso', cx + 4, cy + 40, 14, '#ffe9a8', 'center', 'sans-serif');
  const zPhase = (t * 0.5) % 1;
  label(ctx, 'z', cx - 74, cy - 34 - zPhase * 22, 16 + zPhase * 10, `rgba(207,227,255,${1 - zPhase})`, 'center', 'Georgia, serif', 'italic');
}

function drawForegroundPlants(ctx, state, t) {
  drawPlant(ctx, 18, 640, 120, '#14532d', '#1e6b30', t, 21);
  drawPlant(ctx, 1274, 640, 84, '#14532d', '#1e6b30', t, 33);
  drawPlant(ctx, 236, 636, 74, '#1e6b30', '#2f9e44', t, 8);
  drawPlant(ctx, 884, 636, 70, '#1e6b30', '#2f9e44', t, 14);
  // hanging vines from the dome
  ctx.strokeStyle = '#1e6b30';
  ctx.lineWidth = 3;
  for (const [x, len, seed] of [[150, 150, 1], [330, 110, 2], [820, 130, 3], [1150, 160, 4]]) {
    const sway = Math.sin(t + seed) * 6;
    ctx.beginPath();
    ctx.moveTo(x, 62);
    ctx.quadraticCurveTo(x + sway, 62 + len * 0.6, x + sway * 1.6, 62 + len);
    ctx.stroke();
    for (let i = 1; i <= 5; i++) {
      drawLeaf(ctx, x + sway * i * 0.3, 62 + (len / 5) * i, 30, i % 2 ? 0.5 : Math.PI - 0.5, i % 2 ? '#2f9e44' : '#57cc5e');
    }
  }
  // fireflies
  for (let i = 0; i < 18; i++) {
    const x = (pseudo(i + 1200) * VIEW_W + Math.sin(t * 0.7 + i * 2) * 26 + VIEW_W) % VIEW_W;
    const y = 300 + pseudo(i + 1400) * 300 + Math.cos(t * 0.9 + i) * 16;
    const glow = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.8 + i * 1.7));
    circle(ctx, x, y, 3, `rgba(255,240,150,${glow})`);
  }
}

function drawRoom(ctx, state, t) {
  drawSkyAndGlass(ctx, state, t);
  drawFloor(ctx);
  drawLantern(ctx, 268, 176, t, 1);
  drawLantern(ctx, 878, 128, t, 4);
  drawBookshelf(ctx, state, t);
  drawFountain(ctx, state, t);
  if (!state.flags.canTaken) {
    circle(ctx, 232, 576, 40, 'rgba(255,197,61,0.3)');
    drawItemIcon(ctx, 'can', 198, 542, 68);
  }
  drawStarChart(ctx, state);
  drawBenchAndPots(ctx, state, t);
  drawTelescopeAndPrism(ctx, state, t);
  drawDoorAndLocks(ctx, state, t);
  if (state.flags.prismPlaced) {
    // numbered rainbow spots where the fan lands, on top of the wall panels
    state.puzzles.dialSequence.forEach((id, i) => {
      circle(ctx, 1084, 352 + i * 26, 16, colourById(id).hex, '#ffffff', 3);
      label(ctx, String(i + 1), 1084, 353 + i * 26, 16, '#10203a', 'center', 'sans-serif');
    });
  }
  drawCat(ctx, state, t);
  drawForegroundPlants(ctx, state, t);
}

function drawHotspotHighlight(ctx, state) {
  const id = state.hoverId ?? state.focusId;
  if (!id || state.modal) return;
  const spot = hotspots(state).find((h) => h.id === id);
  if (!spot) return;
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 8]);
  rr(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 14);
  ctx.stroke();
  ctx.setLineDash([]);
  // tooltip
  ctx.font = 'bold 19px sans-serif';
  const w = ctx.measureText(spot.label).width + 30;
  const x = Math.min(Math.max(spot.x + spot.w / 2 - w / 2, 8), VIEW_W - w - 8);
  const y = Math.max(spot.y - 52, 70);
  ctx.fillStyle = 'rgba(10,20,40,0.92)';
  ctx.strokeStyle = '#ffc53d';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, 38, 10); ctx.fill(); ctx.stroke();
  label(ctx, spot.label, x + w / 2, y + 20, 19, '#ffffff', 'center', 'sans-serif');
}

function drawHud(ctx, state, muted) {
  ctx.fillStyle = 'rgba(8,16,36,0.92)';
  ctx.fillRect(0, 0, VIEW_W, 62);
  ctx.fillStyle = '#ffc53d';
  ctx.fillRect(0, 62, VIEW_W, 3);
  label(ctx, '🌙 The Midnight Conservatory', 18, 32, 25, '#ffe9a8', 'left');
  // timer
  ctx.fillStyle = '#0a1428';
  ctx.strokeStyle = '#4cc9f0';
  ctx.lineWidth = 2;
  rr(ctx, 430, 10, 118, 42, 10); ctx.fill(); ctx.stroke();
  label(ctx, `⏱ ${formatClock(totalSeconds(state))}`, 489, 32, 24, '#7be0ff', 'center', 'monospace');
  // locks remaining
  const left = locksRemaining(state);
  label(ctx, left === 0 ? '🔓 ALL LOCKS OPEN' : `🔒 ${left} lock${left === 1 ? '' : 's'} shut`, 684, 32, 23, left === 0 ? '#8dff9e' : '#ffd9d9', 'center', 'sans-serif');
  label(ctx, muted ? '🔇 M' : '🔊 M', 828, 32, 18, '#cfe3ff', 'center', 'sans-serif');
  for (const btn of HUD_BUTTONS) {
    ctx.fillStyle = btn.id === 'hint' ? '#7a4d12' : '#24365e';
    ctx.strokeStyle = '#ffc53d';
    ctx.lineWidth = 2;
    rr(ctx, btn.x, btn.y, btn.w, btn.h, 10); ctx.fill(); ctx.stroke();
    label(ctx, btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, 17, '#ffffff', 'center', 'sans-serif');
  }
}

function drawObjectiveAndMessage(ctx, state) {
  // objective pill under the HUD
  ctx.font = 'bold 20px sans-serif';
  const objective = `🎯 ${objectiveLine(state)}`;
  const w = Math.min(ctx.measureText(objective).width + 36, 1060);
  ctx.fillStyle = 'rgba(8,16,36,0.88)';
  ctx.strokeStyle = 'rgba(255,197,61,0.8)';
  ctx.lineWidth = 2;
  rr(ctx, VIEW_W / 2 - w / 2, 72, w, 38, 19); ctx.fill(); ctx.stroke();
  label(ctx, objective, VIEW_W / 2, 92, 20, '#ffe9a8', 'center', 'sans-serif');
  // message bar above the inventory
  if (state.message) {
    ctx.fillStyle = 'rgba(8,16,36,0.92)';
    ctx.strokeStyle = '#4cc9f0';
    rr(ctx, 190, 594, 900, 38, 12); ctx.fill(); ctx.stroke();
    let size = 19;
    ctx.font = `bold ${size}px sans-serif`;
    while (ctx.measureText(state.message).width > 868 && size > 13) {
      size -= 1;
      ctx.font = `bold ${size}px sans-serif`;
    }
    label(ctx, state.message, VIEW_W / 2, 614, size, '#ffffff', 'center', 'sans-serif');
  }
  // toast (item found / lock open)
  if (state.toastTimer > 0 && state.toast) {
    const alpha = Math.min(1, state.toastTimer);
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 30px sans-serif';
    const w = ctx.measureText(state.toast).width + 52;
    ctx.fillStyle = '#1e6b30';
    ctx.strokeStyle = '#8dff9e';
    ctx.lineWidth = 3;
    rr(ctx, VIEW_W / 2 - w / 2, 500, w, 54, 16); ctx.fill(); ctx.stroke();
    label(ctx, state.toast, VIEW_W / 2, 528, 30, '#ffffff', 'center', 'sans-serif');
    ctx.globalAlpha = 1;
  }
}

function drawInventoryBar(ctx, state) {
  ctx.fillStyle = 'rgba(8,16,36,0.95)';
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, VIEW_H - INVENTORY_Y);
  ctx.fillStyle = '#ffc53d';
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, 3);
  label(ctx, '🎒 INVENTORY', 150, INVENTORY_Y + 30, 21, '#ffe9a8', 'center', 'sans-serif');
  label(ctx, 'click item, then click where to use it', 150, INVENTORY_Y + 58, 14, '#cfe3ff', 'center', 'sans-serif', 'normal');
  for (let i = 0; i < 5; i++) {
    const slot = inventorySlotRect(i);
    const id = state.inventory.held[i];
    const selected = id && state.inventory.selected === id;
    ctx.fillStyle = selected ? '#5c430f' : '#16264d';
    ctx.strokeStyle = selected ? '#ffc53d' : '#3a5a8a';
    ctx.lineWidth = selected ? 4 : 2;
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 12); ctx.fill(); ctx.stroke();
    if (id) {
      drawItemIcon(ctx, id, slot.x + 22, slot.y + 2, 52);
      label(ctx, ITEMS[id].name.replace(' fountain', '').replace('Pruning ', ''), slot.x + slot.w / 2, slot.y + slot.h - 9, 13, selected ? '#ffe9a8' : '#cfe3ff', 'center', 'sans-serif');
    } else {
      label(ctx, '·', slot.x + slot.w / 2, slot.y + slot.h / 2, 26, '#33507a', 'center', 'sans-serif');
    }
  }
  const left = locksRemaining(state);
  label(ctx, left === 0 ? '🚪 Click the door!' : `🔒×${left} to open`, 1040, INVENTORY_Y + 30, 21, left === 0 ? '#8dff9e' : '#ffd9d9', 'center', 'sans-serif');
  label(ctx, `hints used: ${state.hintsUsed}`, 1040, INVENTORY_Y + 58, 15, '#cfe3ff', 'center', 'sans-serif', 'normal');
}

function drawChartModal(ctx, state) {
  ctx.fillStyle = 'rgba(5,10,28,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawStarChart(ctx, state, true);
  // the four pot tags, enlarged, under the chart
  FLOWERS.forEach((flower, i) => {
    const x = 370 + i * 140;
    ctx.fillStyle = '#fffbe8';
    ctx.strokeStyle = '#8a5a12';
    ctx.lineWidth = 3;
    rr(ctx, x, 452, 124, 84, 12); ctx.fill(); ctx.stroke();
    drawFlowerHead(ctx, x + 24, 484, 13, flower);
    label(ctx, flower.name, x + 80, 476, 17, '#40260a', 'center', 'sans-serif');
    label(ctx, String(state.puzzles.flowerDigits[flower.id]), x + 62, 512, 36, '#c0392b', 'center', 'sans-serif');
  });
  label(ctx, 'Read the digits in chart order → that is the keypad code.', VIEW_W / 2, 572, 24, '#ffe9a8', 'center', 'sans-serif');
  label(ctx, 'click anywhere / Esc to close', VIEW_W / 2, 606, 17, '#cfe3ff', 'center', 'sans-serif', 'normal');
}

function drawHelpModal(ctx, state) {
  ctx.fillStyle = 'rgba(5,10,28,0.78)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#141f3a';
  ctx.strokeStyle = '#ffc53d';
  ctx.lineWidth = 4;
  rr(ctx, 290, 92, 700, 500, 24); ctx.fill(); ctx.stroke();
  label(ctx, 'HOW TO ESCAPE', VIEW_W / 2, 140, 36, '#ffe9a8');
  const lines = [
    '🖱  Click glowing hotspots to examine, take and use things.',
    '🎒  Click an inventory item to select it, then click its target.',
    '🔒  Three locks: brass key, 4-digit keypad, colour dial.',
    '✦  The keypad code hides in plain sight: star chart + pot tags.',
    '🌈  Moonlight through a prism reveals the dial colour order.',
    '⌨  Tab / [ ] cycle hotspots · Enter use · H hint · M mute · R restart',
    '⌨  Digits type on the keypad · Esc closes panels.',
    '🐱  Pet Miso. It does not help. It helps.',
  ];
  lines.forEach((line, i) => {
    label(ctx, line, 350, 198 + i * 44, 21, '#ffffff', 'left', 'sans-serif', 'normal');
  });
  label(ctx, 'click anywhere / Esc to close', VIEW_W / 2, 566, 17, '#cfe3ff', 'center', 'sans-serif', 'normal');
  void state;
}

function drawTitle(ctx, state, t, best) {
  drawRoom(ctx, state, t);
  ctx.fillStyle = 'rgba(5,10,28,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(10,20,44,0.94)';
  ctx.strokeStyle = '#ffc53d';
  ctx.lineWidth = 4;
  rr(ctx, 300, 84, 680, 560, 28); ctx.fill(); ctx.stroke();
  label(ctx, '🌙 THE MIDNIGHT', VIEW_W / 2, 150, 52, '#ffe9a8');
  label(ctx, 'CONSERVATORY', VIEW_W / 2, 206, 52, '#ffe9a8');
  label(ctx, 'One moonlit glasshouse. One iron door. Three locks.', VIEW_W / 2, 252, 22, '#cfe3ff', 'center', 'Georgia, serif', 'italic');
  label(ctx, 'A clue in plain sight, a keypad, a colour dial — and Miso the cat.', VIEW_W / 2, 284, 20, '#ffffff', 'center', 'sans-serif', 'normal');
  DIFFICULTIES.forEach((diff, i) => {
    const x = 370 + i * 290;
    const active = state.difficultyIndex === i;
    ctx.fillStyle = active ? '#5c430f' : '#16264d';
    ctx.strokeStyle = active ? '#ffc53d' : '#3a5a8a';
    ctx.lineWidth = active ? 4 : 2;
    rr(ctx, x, 322, 270, 104, 16); ctx.fill(); ctx.stroke();
    label(ctx, `${i + 1} · ${diff.name}`, x + 135, 352, 23, '#ffe9a8', 'center', 'sans-serif');
    const blurbLines = i === 0
      ? ['Clear objectives, free hints,', 'no time penalty.']
      : ['Vaguer objectives.', 'Each hint adds 30 seconds.'];
    blurbLines.forEach((line, li) => label(ctx, line, x + 135, 384 + li * 22, 15, '#cfe3ff', 'center', 'sans-serif', 'normal'));
  });
  label(ctx, `Room: ${state.variant.name} (V to change) · code shuffles`, VIEW_W / 2, 462, 18, '#cfe3ff', 'center', 'sans-serif', 'normal');
  label(ctx, 'Click hotspots · select items · H hint · Tab+Enter keyboard play', VIEW_W / 2, 494, 18, '#ffffff', 'center', 'sans-serif', 'normal');
  if (best > 0) label(ctx, `Best escape: ${formatClock(best)}`, VIEW_W / 2, 524, 18, '#8dff9e', 'center', 'sans-serif');
  ctx.fillStyle = '#2f9e44';
  ctx.strokeStyle = '#8dff9e';
  ctx.lineWidth = 3;
  rr(ctx, TITLE_START.x, TITLE_START.y, TITLE_START.w, TITLE_START.h, 18); ctx.fill(); ctx.stroke();
  label(ctx, '▶  START ESCAPING', VIEW_W / 2, TITLE_START.y + 33, 28, '#ffffff', 'center', 'sans-serif');
}

function drawWin(ctx, state, t, best) {
  drawRoom(ctx, state, t);
  drawHud(ctx, state, false);
  drawInventoryBar(ctx, state);
  ctx.fillStyle = 'rgba(30,16,40,0.45)';
  ctx.fillRect(0, 62, VIEW_W, INVENTORY_Y - 62);
  ctx.fillStyle = 'rgba(10,20,44,0.95)';
  ctx.strokeStyle = '#ffc53d';
  ctx.lineWidth = 4;
  rr(ctx, 360, 96, 560, 528, 28); ctx.fill(); ctx.stroke();
  label(ctx, '🌅 YOU ESCAPED!', VIEW_W / 2, 178, 48, '#ffe9a8');
  label(ctx, 'Dawn over the garden. Miso follows, obviously.', VIEW_W / 2, 222, 20, '#cfe3ff', 'center', 'Georgia, serif', 'italic');
  const seconds = totalSeconds(state);
  const grade = gradeForEscape(seconds, state.hintsUsed, state.difficulty.id);
  circle(ctx, VIEW_W / 2, 308, 58, '#5c430f', '#ffc53d', 5);
  label(ctx, grade, VIEW_W / 2, 312, 68, '#ffc53d', 'center', 'Georgia, serif');
  label(ctx, 'GRADE', VIEW_W / 2, 382, 17, '#cfe3ff', 'center', 'sans-serif');
  label(ctx, `⏱ Time  ${formatClock(seconds)}`, VIEW_W / 2, 420, 27, '#ffffff', 'center', 'sans-serif');
  label(ctx, `💡 Hints used  ${state.hintsUsed}   ·   🐱 Miso pets  ${state.flags.catPetted}`, VIEW_W / 2, 458, 21, '#ffffff', 'center', 'sans-serif');
  label(ctx, `${state.difficulty.name} · ${state.variant.name}`, VIEW_W / 2, 490, 18, '#cfe3ff', 'center', 'sans-serif', 'normal');
  if (best > 0) label(ctx, `Best escape: ${formatClock(best)}`, VIEW_W / 2, 518, 18, '#8dff9e', 'center', 'sans-serif');
  ctx.fillStyle = '#2f9e44';
  ctx.strokeStyle = '#8dff9e';
  ctx.lineWidth = 3;
  rr(ctx, WIN_AGAIN.x, WIN_AGAIN.y, WIN_AGAIN.w, WIN_AGAIN.h, 18); ctx.fill(); ctx.stroke();
  label(ctx, '↻  ESCAPE AGAIN', VIEW_W / 2, WIN_AGAIN.y + 30, 26, '#ffffff', 'center', 'sans-serif');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
  }
  window.addEventListener('resize', resize);
  resize();

  function draw(state, screen, best, ui = {}) {
    const scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
    const ox = (canvas.width - VIEW_W * scale) / 2;
    const oy = (canvas.height - VIEW_H * scale) / 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0a1226';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
    const t = state.animT ?? 0;
    if (screen === SCREEN_TITLE) {
      drawTitle(ctx, state, t, best);
    } else if (screen === SCREEN_WIN) {
      drawWin(ctx, state, t, best);
    } else {
      drawRoom(ctx, state, t);
      drawHotspotHighlight(ctx, state);
      drawHud(ctx, state, ui.muted);
      drawObjectiveAndMessage(ctx, state);
      drawInventoryBar(ctx, state);
      if (state.modal === 'keypad') drawKeypadPanel(ctx, state, ui.hoverKey);
      else if (state.modal === 'dial') drawDialPanel(ctx, state, ui.hoverColour);
      else if (state.modal === 'chart') drawChartModal(ctx, state);
      else if (state.modal === 'help') drawHelpModal(ctx, state);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  function toGameCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
    const ox = rect.left + (rect.width - VIEW_W * scale) / 2;
    const oy = rect.top + (rect.height - VIEW_H * scale) / 2;
    return { x: (clientX - ox) / scale, y: (clientY - oy) / scale };
  }

  return { draw, toGameCoords };
}
