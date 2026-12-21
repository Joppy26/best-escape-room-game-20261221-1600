// Boot and the one loop: screens (title, escaping, win), mouse + keyboard
// input, sound events from the room rules, best escape kept locally.
// ?seed=N fixes the code/dial shuffle. ?shot=cover|keypad|clue|win stages a scene.
import { BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import {
  activateHotspot, clearKeypad, createRoom, hotspotAt, hotspots, pressDialColour,
  pressKeypadDigit, resetRoom, selectInventoryItem, tickRoom, totalSeconds, useHint,
} from './room.js';
import {
  HUD_BUTTONS, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, TITLE_START, WIN_AGAIN,
  createRenderer, inventorySlotRect,
} from './render.js';
import { dialColourAt, keypadKeyAt, panelCloseRect } from './keypad.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const baseSeed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const audio = createAudio();
let runNumber = 0;
const state = createRoom(createRandom(baseSeed), 0, 0);
state.animT = 0;

function readBest() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; }
}
function saveBest(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); } catch { /* storage off */ }
}

function playEvent(event, detail) {
  if (!event) return;
  if (event === 'keyBeep') audio.keyBeep(detail ?? 5);
  else if (event === 'dialTurn') audio.dialTurn(state.dialPressed.length);
  else if (typeof audio[event] === 'function') audio[event]();
}

function announce() {
  status.textContent = state.message;
}

if (shot) {
  const scene = stageShot(shot, state);
  let painted = 0;
  const paint = () => {
    renderer.draw(state, scene.screen, scene.best, { muted: false });
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  let screen = SCREEN_TITLE;
  let best = readBest();
  let hoverKey = null;
  let hoverColour = null;
  let last = performance.now();

  function freshRun(keepChoices = true) {
    runNumber += 1;
    const difficulty = keepChoices ? state.difficultyIndex : 0;
    const variant = keepChoices ? state.variantIndex : 0;
    resetRoom(state, createRandom(baseSeed + runNumber * 7919), difficulty, variant);
    state.animT = 0;
  }

  function startEscape() {
    audio.unlock();
    audio.click();
    screen = SCREEN_PLAY;
    announce();
  }

  function finishEscape() {
    screen = SCREEN_WIN;
    const seconds = Math.round(totalSeconds(state));
    if (!best || seconds < best) { best = seconds; saveBest(best); }
    announce();
  }

  function inside(rect, x, y) {
    return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
  }

  function handlePlayClick(x, y) {
    // modal panels first
    if (state.modal === 'keypad' || state.modal === 'dial') {
      const close = panelCloseRect();
      if (inside(close, x, y)) { state.modal = null; audio.click(); return; }
      if (state.modal === 'keypad') {
        const key = keypadKeyAt(x, y);
        if (key === 'C' || key === '⌫') playEvent(clearKeypad(state));
        else if (key) playEvent(pressKeypadDigit(state, Number(key)), Number(key));
        announce();
        return;
      }
      const colour = dialColourAt(x, y);
      if (colour) playEvent(pressDialColour(state, colour));
      announce();
      return;
    }
    if (state.modal === 'chart' || state.modal === 'help') {
      state.modal = null;
      audio.click();
      return;
    }
    // HUD buttons
    for (const btn of HUD_BUTTONS) {
      if (!inside(btn, x, y)) continue;
      if (btn.id === 'hint') playEvent(useHint(state));
      else if (btn.id === 'help') { state.modal = 'help'; audio.click(); }
      else if (btn.id === 'restart') { freshRun(); audio.click(); }
      announce();
      return;
    }
    // inventory slots
    for (let i = 0; i < state.inventory.held.length; i++) {
      if (inside(inventorySlotRect(i), x, y)) {
        playEvent(selectInventoryItem(state, state.inventory.held[i]));
        announce();
        return;
      }
    }
    // room hotspots
    const spot = hotspotAt(state, x, y);
    if (spot) {
      playEvent(activateHotspot(state, spot.id));
      if (state.escaped) finishEscape();
      announce();
    }
  }

  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = renderer.toGameCoords(event.clientX, event.clientY);
    hoverKey = state.modal === 'keypad' ? keypadKeyAt(x, y) : null;
    hoverColour = state.modal === 'dial' ? dialColourAt(x, y) : null;
    const spot = screen === SCREEN_PLAY && !state.modal ? hotspotAt(state, x, y) : null;
    const nextHover = spot ? spot.id : null;
    if (nextHover !== state.hoverId) {
      state.hoverId = nextHover;
      if (nextHover) audio.hover();
    }
    canvas.style.cursor = spot || hoverKey || hoverColour ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    audio.unlock();
    const { x, y } = renderer.toGameCoords(event.clientX, event.clientY);
    if (screen === SCREEN_TITLE) {
      // difficulty cards
      for (let i = 0; i < 2; i++) {
        if (inside({ x: 370 + i * 290, y: 322, w: 270, h: 104 }, x, y)) {
          state.difficultyIndex = i;
          resetRoom(state, createRandom(baseSeed + runNumber * 7919), i, state.variantIndex);
          audio.click();
          return;
        }
      }
      if (inside(TITLE_START, x, y)) startEscape();
      return;
    }
    if (screen === SCREEN_WIN) {
      if (inside(WIN_AGAIN, x, y)) {
        freshRun();
        screen = SCREEN_PLAY;
        audio.click();
        announce();
      }
      return;
    }
    handlePlayClick(x, y);
  });

  window.addEventListener('keydown', (event) => {
    audio.unlock();
    const key = event.key;
    if (screen === SCREEN_TITLE) {
      if (key === '1' || key === '2') {
        const i = Number(key) - 1;
        resetRoom(state, createRandom(baseSeed + runNumber * 7919), i, state.variantIndex);
        audio.click();
      } else if (key.toLowerCase() === 'v') {
        resetRoom(state, createRandom(baseSeed + runNumber * 7919), state.difficultyIndex, (state.variantIndex + 1) % 2);
        audio.click();
      } else if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        startEscape();
      }
      return;
    }
    if (screen === SCREEN_WIN) {
      if (key === 'Enter' || key === ' ' || key.toLowerCase() === 'r') {
        freshRun();
        screen = SCREEN_PLAY;
        audio.click();
        announce();
      }
      return;
    }
    // play screen
    if (key === 'Escape') { state.modal = null; audio.click(); return; }
    if (key.toLowerCase() === 'm') { audio.setMuted(!audio.muted); return; }
    if (state.modal === 'keypad' && /^[0-9]$/.test(key)) {
      playEvent(pressKeypadDigit(state, Number(key)), Number(key));
      announce();
      return;
    }
    if (state.modal === 'keypad' && key === 'Backspace') {
      playEvent(clearKeypad(state));
      return;
    }
    if (state.modal) return;
    if (key.toLowerCase() === 'h') { playEvent(useHint(state)); announce(); return; }
    if (key.toLowerCase() === 'r') { freshRun(); audio.click(); announce(); return; }
    if (key === 'Tab' || key === '[' || key === ']') {
      event.preventDefault();
      const list = hotspots(state);
      const dir = key === '[' || event.shiftKey ? -1 : 1;
      const current = list.findIndex((h) => h.id === state.focusId);
      const next = list[(current + dir + list.length) % list.length];
      state.focusId = next.id;
      state.message = next.label;
      state.messageTimer = 4;
      audio.hover();
      announce();
      return;
    }
    if (key === 'Enter' && state.focusId) {
      playEvent(activateHotspot(state, state.focusId));
      if (state.escaped) finishEscape();
      announce();
    }
  });

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    state.animT += dt;
    if (screen === SCREEN_PLAY) tickRoom(state, dt);
    renderer.draw(state, screen, best, { muted: audio.muted, hoverKey, hoverColour });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
