// The Last Light of Gull Rock — the game itself: input, walking, the loop.
// Wren walks where the player clicks; on arrival the pending action runs, so a
// click always answers at once and the game never leaves the player waiting.
import { createState, say } from './state.js';
import { SCENES } from './scenes.js';
import { draw, cycleTargets } from './paint.js';
import { advanceDialogue, closeDialogue, dialogueOpen } from './dialogue.js';
import { combineItems, interact, refreshObjective, useItemOn } from './puzzles.js';
import { applyShot } from './shots.js';
import { isMuted, primeAudio, setMuted, sfx } from './audio.js';

const W = 1280;
const H = 720;
const WALK_SPEED = 260; // canvas pixels a second

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const hintLine = document.getElementById('hint');

const state = createState();
let pending = null; // { target, itemId } to run when Wren arrives
let lastTick = performance.now();

/** Start a fresh game from the title screen. */
function startGame() {
  const fresh = createState();
  Object.assign(state, fresh);
  pending = null;
  hintLine.style.display = 'none';
  state.screen = 'play';
  state.startedAt = state.time;
  state.wren.y = SCENES.cottage.floorY;
  state.wren.x = 640;
  state.wren.targetX = 640;
  refreshObjective(state);
  say(state, 'Dusk on Gull Rock. The lamp is dark, and Maren is waiting by the fire.', 6);
  sfx.talk();
}

function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

function targetsNow() {
  return cycleTargets(state);
}

function findTargetAt(x, y) {
  for (const t of targetsNow()) {
    const dx = x - t.x;
    const dy = y - t.y;
    if (dx * dx + dy * dy <= t.r * t.r) return t;
  }
  return null;
}

function inventorySlotAt(x, y) {
  if (y < 614 || y > 698) return -1;
  const index = Math.floor((x - 190) / 108);
  if (index < 0 || index >= state.inventory.length) return -1;
  return index;
}

/** Send Wren walking to a canvas x, then run `action` on arrival. */
function walkTo(x, action) {
  const scene = SCENES[state.scene];
  const clamped = Math.max(scene.walkMin, Math.min(scene.walkMax, x));
  state.wren.targetX = clamped;
  state.wren.facing = clamped >= state.wren.x ? 1 : -1;
  state.wren.walking = true;
  pending = action ?? null;
}

function arrive() {
  state.wren.walking = false;
  const action = pending;
  pending = null;
  if (!action) return;
  if (action.itemId) {
    const ok = useItemOn(state, action.itemId, action.target);
    if (ok) sfx.success();
    else sfx.fail();
  } else {
    interact(state, action.target);
    if (action.target.kind === 'npc') sfx.talk();
    else if (action.target.kind === 'hotspot') sfx.click();
  }
}

function onClick(event) {
  primeAudio();
  state.clicks += 1;
  if (state.screen === 'title') {
    startGame();
    return;
  }
  if (state.screen === 'ending') {
    startGame();
    return;
  }
  const { x, y } = toCanvas(event);
  if (dialogueOpen(state)) {
    advanceDialogue(state);
    sfx.click();
    return;
  }
  const slot = inventorySlotAt(x, y);
  if (slot >= 0) {
    const itemId = state.inventory[slot];
    if (state.selected === itemId) {
      state.selected = null;
      sfx.click();
    } else if (state.selected) {
      combineItems(state, state.selected, itemId);
      sfx.pickup();
    } else {
      state.selected = itemId;
      sfx.click();
    }
    return;
  }
  const target = findTargetAt(x, y);
  if (target) {
    const stopX = target.kind === 'exit' ? target.x : target.x + (target.x < state.wren.x ? 90 : -90);
    walkTo(stopX, { target, itemId: state.selected ?? undefined });
    return;
  }
  // Empty floor: just walk there.
  if (y < 600) {
    state.selected = null;
    walkTo(x, null);
  }
}

function onMove(event) {
  const { x, y } = toCanvas(event);
  const target = findTargetAt(x, y);
  state.hover = target ? target.id : null;
  canvas.style.cursor = target ? 'pointer' : inventorySlotAt(x, y) >= 0 ? 'pointer' : 'default';
  if (target) {
    statusLine.textContent = `${target.label}: ${target.verb}`;
  }
}

function onKey(event) {
  if (event.key === 'm' || event.key === 'M') {
    setMuted(!isMuted());
    say(state, isMuted() ? 'Sound off.' : 'Sound on.');
    return;
  }
  if (state.screen !== 'play') {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      startGame();
    }
    return;
  }
  if (dialogueOpen(state)) {
    if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      closeDialogue(state);
    }
    return;
  }
  const targets = targetsNow();
  if (event.key === 'Tab') {
    event.preventDefault();
    state.focus = (state.focus + (event.shiftKey ? targets.length - 1 : 1)) % targets.length;
    const t = targets[state.focus];
    state.hover = t.id;
    statusLine.textContent = `${t.label}: ${t.verb}`;
    return;
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    const t = targets[state.focus];
    if (t) {
      const stopX = t.kind === 'exit' ? t.x : t.x + (t.x < state.wren.x ? 90 : -90);
      walkTo(stopX, { target: t, itemId: state.selected ?? undefined });
    }
    return;
  }
  if (event.key === 'Escape') {
    state.selected = null;
    return;
  }
  if (event.key >= '1' && event.key <= '8') {
    const index = Number(event.key) - 1;
    if (index < state.inventory.length) {
      state.selected = state.selected === state.inventory[index] ? null : state.inventory[index];
      sfx.click();
    }
    return;
  }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    const scene = SCENES[state.scene];
    const dir = event.key === 'ArrowLeft' ? -1 : 1;
    state.wren.targetX = Math.max(scene.walkMin, Math.min(scene.walkMax, state.wren.x + dir * 60));
    state.wren.facing = dir;
    state.wren.walking = true;
    pending = null;
  }
}

/** One frame: advance the clock, walk Wren, draw. */
function tick(now) {
  const dt = Math.min(0.05, (now - lastTick) / 1000);
  lastTick = now;
  state.time += dt;
  if (state.screen === 'play') state.elapsed += dt;
  const w = state.wren;
  if (w.walking) {
    const dx = w.targetX - w.x;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      w.x = w.targetX;
      arrive();
    } else {
      w.x += Math.sign(dx) * step;
      w.bob += dt * 10;
    }
  }
  if (state.flags.lampLit && state.screen === 'play') {
    // The lamp is lit: the game is already showing the ending screen.
  }
  draw(ctx, state);
  requestAnimationFrame(tick);
}

// -- boot -----------------------------------------------------------------------

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  hintLine.style.display = 'none';
  state.wren.y = SCENES.cottage.floorY;
  applyShot(state, shot);
  // A staged shot must look settled: run a few frames' worth of time forward.
  state.time = 2.5;
  state.toastUntil = Math.max(state.toastUntil, 99999);
} else {
  state.wren.y = SCENES.cottage.floorY;
}
// A read-only handle for automated play-testing (screenshots and self-checks).
window.__gullrock = state;
canvas.addEventListener('click', onClick);
canvas.addEventListener('mousemove', onMove);
window.addEventListener('keydown', onKey);
requestAnimationFrame(tick);
