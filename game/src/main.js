// Main: canvas setup, mouse and keyboard input, and the render loop.
import { VIEW_W, VIEW_H, newRoom } from './room-state.js';
import { hotspotAt, useHotspot, pressKey, askHint } from './puzzles.js';
import { keyAt } from './keypad-panel.js';
import { drawRoom } from './render-room.js';
import { drawHud } from './render-hud.js';
import { stageShot } from './shots-staging.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let state = stageShot(newRoom(shot ? 20261222 : (Date.now() % 2147483647)), shot);
let hoverId = null;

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

canvas.addEventListener('pointermove', (event) => {
  const p = toGame(event);
  const spot = hotspotAt(p.x, p.y);
  hoverId = spot ? spot.id : (keyAt(p.x, p.y) ? 'keypad' : null);
  canvas.style.cursor = hoverId ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  const p = toGame(event);
  const key = keyAt(p.x, p.y);
  if (key) pressKey(state, key);
  else {
    const spot = hotspotAt(p.x, p.y);
    if (spot) useHotspot(state, spot.id);
  }
  status.textContent = state.message;
});

addEventListener('keydown', (event) => {
  const k = event.key;
  if (/^[0-9]$/.test(k)) pressKey(state, k);
  else if (k === 'Enter') pressKey(state, 'OK');
  else if (k === 'Backspace') pressKey(state, 'C');
  else if (k === 'h' || k === 'H') askHint(state);
  else if (k === 'ArrowLeft') useHotspot(state, 'dialMinus');
  else if (k === 'ArrowRight') useHotspot(state, 'dialPlus');
  else if (k === 'r' || k === 'R') {
    state = newRoom(Date.now() % 2147483647);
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
  drawRoom(ctx, state, shot ? 1200 : now);
  drawHud(ctx, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
