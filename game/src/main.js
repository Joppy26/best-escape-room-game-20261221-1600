// Main: canvas setup, mouse and keyboard input, and the render loop.
import { VIEW_W, VIEW_H, newRoom } from './room-state.js';
import { hotspotAt, useHotspot, pressKey, askHint } from './puzzles.js';
import { keyAt, keypadCloseRect, KEYPAD_MODAL } from './keypad-panel.js';
import { inventoryAt, ITEM_DEFS } from './inventory.js';
import { drawRoom, inspectCloseRect } from './render-room.js';
import { drawHud } from './render-hud.js';
import { stageShot } from './shots-staging.js';
import { sfx, startAmbience, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let state = stageShot(newRoom(shot ? 20261222 : (Date.now() % 2147483647)), shot);
let hoverKey = null;

function resize() {
  const scale = Math.min(innerWidth / VIEW_W, innerHeight / VIEW_H);
  canvas.width = Math.round(VIEW_W * scale * devicePixelRatio);
  canvas.height = Math.round(VIEW_H * scale * devicePixelRatio);
  canvas.style.width = `${VIEW_W * scale}px`;
  canvas.style.height = `${VIEW_H * scale}px`;
  canvas.style.left = `${(innerWidth - VIEW_W * scale) / 2}px`;
  canvas.style.top = `${(innerHeight - VIEW_H * scale) / 2}px`;
  canvas.style.position = 'fixed';
}
addEventListener('resize', resize);
resize();

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function inside(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

function begin() {
  state.intro = false;
  state.startedAt = performance.now();
  state.lastProgressAt = performance.now();
  state.message = 'Storm water is rising. Search the room, in plain sight first.';
  sfx.click();
}

canvas.addEventListener('pointermove', (event) => {
  const p = toGame(event);
  hoverKey = state.keypadOpen ? keyAt(p.x, p.y) : null;
  if (state.intro || state.inspect || state.keypadOpen) {
    state.hoverId = null;
    canvas.style.cursor = 'pointer';
    return;
  }
  const inv = inventoryAt(p.x, p.y);
  const spot = hotspotAt(p.x, p.y);
  state.hoverId = inv ? `inv:${inv}` : (spot ? spot.id : null);
  canvas.style.cursor = state.hoverId ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  startAmbience();
  const p = toGame(event);
  if (state.intro) {
    begin();
  } else if (state.inspect) {
    const panel = { x: 250, y: 104, w: 780, h: 520 };
    if (inside(p, inspectCloseRect()) || !inside(p, panel)) {
      state.inspect = null;
      sfx.click();
    }
  } else if (state.keypadOpen) {
    const key = keyAt(p.x, p.y);
    if (key) pressKey(state, key);
    else if (inside(p, keypadCloseRect()) || !inside(p, KEYPAD_MODAL)) {
      state.keypadOpen = false;
      sfx.click();
    }
  } else if (!state.wonAt) {
    const inv = inventoryAt(p.x, p.y);
    if (inv && state.items.includes(inv)) {
      if (inv === 'logbook') useHotspot(state, 'logbook');
      else if (inv === 'chartCopy') useHotspot(state, 'chart');
      else {
        state.message = ITEM_DEFS[inv].blurb;
        sfx.click();
      }
    } else {
      const spot = hotspotAt(p.x, p.y);
      if (spot) useHotspot(state, spot.id);
    }
  }
  status.textContent = state.message;
});

addEventListener('keydown', (event) => {
  const k = event.key;
  startAmbience();
  if (state.intro && (k === 'Enter' || k === ' ')) begin();
  else if (k === 'Escape') {
    state.inspect = null;
    state.keypadOpen = false;
  } else if (state.inspect) {
    // Any other key leaves the inspect view alone.
  } else if (/^[0-9]$/.test(k)) {
    if (!state.locks.keypad && !state.wonAt) state.keypadOpen = true;
    pressKey(state, k);
  } else if (k === 'Enter') {
    if (state.keypadOpen) pressKey(state, 'OK');
    else useHotspot(state, 'dialSet');
  } else if (k === 'Backspace') {
    if (state.keypadOpen) pressKey(state, 'C');
  } else if (k === 'k' || k === 'K') {
    if (!state.locks.keypad && !state.wonAt) state.keypadOpen = !state.keypadOpen;
  } else if (k === 'h' || k === 'H') askHint(state);
  else if (k === 'm' || k === 'M') {
    state.message = toggleMute() ? 'Sound muted. Press M to bring the storm back.'
      : 'Sound on. Rain, water and brass.';
  } else if (k === 'ArrowLeft') useHotspot(state, 'dialMinus');
  else if (k === 'ArrowRight') useHotspot(state, 'dialPlus');
  else if (k === 'r' || k === 'R') {
    state = newRoom(Date.now() % 2147483647);
    state.intro = false;
    state.startedAt = performance.now();
  }
  status.textContent = state.message;
});

function frame(now) {
  ctx.setTransform(canvas.width / VIEW_W, 0, 0, canvas.height / VIEW_H, 0, 0);
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake, 0);
    state.shake *= 0.82;
    if (state.shake < 0.4) state.shake = 0;
  }
  ctx.fillStyle = '#07131c';
  ctx.fillRect(-20, -20, VIEW_W + 40, VIEW_H + 40);
  drawRoom(ctx, state, now, now);
  drawHud(ctx, state, now, now, hoverKey);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
