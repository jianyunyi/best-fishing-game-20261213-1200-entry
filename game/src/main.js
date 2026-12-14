// Browser boot, input routing, animation, and reproducible photographic compositions.
import * as day from './state.js';
import { renderSky } from './render-sky.js';
import { renderWater } from './render-water.js';
import { renderHUD, hitTestUI, SHOP_CHOICES } from './render-hud.js';
import { createParticles, emitParticles, updateParticles, renderParticles } from './particles.js';
import { startAudio, setMuted, playSound, updateAudio } from './audio.js';
import { seededRandom } from './rng.js';

const canvas = document.querySelector('#lake');
const ctx = canvas.getContext('2d', { alpha: false });
const params = new URLSearchParams(location.search);
let state = day.createDay(params.get('seed') || 7319);
const photograph = params.get('shot');
if (['cover', 'rain', 'trophy', 'ledger', 'dusk'].includes(photograph)) day.stageShot(state, photograph);
const particles = createParticles();
let particleRandom = seededRandom(`${state.seed}:water-traces`);
const input = { held: false, aimX: 850, aimY: 350 };
let lastTime = 0, manual = false, savedSummary = false;

try { state.bestDay = JSON.parse(localStorage.getItem('emberline.best') || 'null'); } catch { state.bestDay = null; }

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(1280 * dpr); canvas.height = Math.round(720 * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  render();
}

function render() {
  ctx.save();
  if (state.impactShake > 0) {
    ctx.translate(Math.sin(state.elapsed * 107) * state.impactShake,
      Math.cos(state.elapsed * 89) * state.impactShake);
  }
  renderSky(ctx, state); renderWater(ctx, state);
  renderParticles(ctx, particles); renderHUD(ctx, state);
  ctx.restore();
  if (state.impactFlash > 0) {
    ctx.save();ctx.globalAlpha=state.impactFlash*.28;ctx.fillStyle='#fff';ctx.fillRect(0,0,1280,720);ctx.restore();
  }
}

function drainEvents() {
  for (const event of state.events || []) {
    const type = typeof event === 'string' ? event : event.type;
    playSound(event, state.fish?.species?.rarity || 1);
    const x = event.x ?? state.fish?.x ?? state.lure?.x ?? 750;
    const y = type === 'catch' || type === 'landed' ? 310 : event.y ?? 310;
    if (['bite', 'cast', 'plip', 'splash', 'catch', 'landed'].includes(type)) emitParticles(particles, type, x, y, particleRandom);
    if (type === 'catch') emitParticles(particles, 'text', state.boatX + 40, 242, particleRandom, `+${event.value || state.lastCatch?.value || 0} coins`);
    if (type === 'twitch') emitParticles(particles, 'plip', x, 310, particleRandom);
  }
  if (state.events) state.events.length = 0;
}

function tick(dt) {
  if (!state.paused && !state.help && !state.shot) {
    day.updateDay(state, dt, input);
    updateParticles(particles, dt); drainEvents(); updateAudio(state, dt, input.held);
    if (state.phase === 'summary' && !savedSummary) {
      savedSummary = true;
      try {
        if (!state.bestDay || state.coins > state.bestDay.coins) {
          state.bestDay = { coins: state.coins, catches: state.landed, seed: state.seed };
          localStorage.setItem('emberline.best', JSON.stringify(state.bestDay));
        }
      } catch { /* Private browsing can deny storage; the lake remains playable. */ }
    }
  }
}

function frame(time) {
  const dt = Math.min(0.04, (time - (lastTime || time)) / 1000); lastTime = time;
  if (!manual) tick(dt);
  render(); requestAnimationFrame(frame);
}

function restart() {
  const previousBest = state.bestDay;
  const previousMute = state.muted;
  const seed = (Number(state.seed) + 7919) >>> 0;
  state = day.createDay(seed); state.bestDay = previousBest; state.muted = previousMute; day.startDay(state);
  particleRandom = seededRandom(`${seed}:water-traces`);
  input.held = false; particles.length = 0; savedSummary = false;
}

function interruptInput() {
  input.held = false; state.held = false;
  if (state.cast) state.cast.charging = false;
}

function beginAction() {
  startAudio();
  if (state.help || state.paused || state.shot) return;
  if (state.phase === 'menu') { day.startDay(state); return; }
  if (['ledger', 'summary', 'landed'].includes(state.phase)) return;
  input.held = true;
  if (state.phase === 'aim') day.startCharge(state);
  else day.actionPress(state);
}

function endAction() {
  if (state.cast?.charging) day.releaseCast(state);
  day.actionRelease(state); input.held = false;
}

function uiAction(action) {
  if (!action) return false;
  startAudio();
  switch (action.type) {
    case 'start': day.startDay(state); break;
    case 'keep': day.keepCatch(state); break;
    case 'release': day.releaseCatch(state); break;
    case 'closeLedger': day.toggleLedger(state); break;
    case 'buy': day.buyItem(state, action.itemType || action.category, action.id); break;
    case 'restart': restart(); break;
    case 'help': interruptInput(); state.help = !state.help; break;
    case 'resume': state.paused = false; break;
    case 'spot': day.setSpot(state, action.index); break;
    default: return false;
  }
  input.held = false; return true;
}

function pointerPosition(event) {
  const bounds = canvas.getBoundingClientRect();
  return { x: (event.clientX - bounds.left) / bounds.width * 1280, y: (event.clientY - bounds.top) / bounds.height * 720 };
}
canvas.addEventListener('pointermove', event => {
  const p = pointerPosition(event); input.aimX = p.x; input.aimY = p.y;
});
canvas.addEventListener('pointerdown', event => {
  event.preventDefault(); canvas.focus();
  const p = pointerPosition(event); input.aimX = p.x; input.aimY = p.y;
  if (!uiAction(hitTestUI(state, p.x, p.y))) { canvas.setPointerCapture(event.pointerId); beginAction(); }
});
canvas.addEventListener('pointerup', endAction);
canvas.addEventListener('pointercancel', endAction);
window.addEventListener('blur', () => { interruptInput(); if (!state.shot && state.phase !== 'menu') state.paused = true; });
window.addEventListener('keydown', event => {
  const key = event.key.toLowerCase();
  if ([' ', 'tab', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(key)) event.preventDefault();
  if (event.repeat || state.shot) return;
  if (key === 'm') { state.muted = !state.muted; setMuted(state.muted); return; }
  if (key === 'h') { interruptInput(); state.help = !state.help; return; }
  if (key === 'p' || key === 'escape') {
    interruptInput();
    if (state.help) state.help = false;
    else if (state.phase === 'ledger') day.toggleLedger(state);
    else state.paused = !state.paused;
    return;
  }
  if (key === 'r') { restart(); return; }
  if (state.paused || state.help) return;
  if (key === 'tab' || key === 'l') { interruptInput(); day.toggleLedger(state); return; }
  if (key === 'enter') {
    startAudio();
    if (state.phase === 'menu') day.startDay(state);
    else if (state.phase === 'landed') day.keepCatch(state);
    else if (state.phase === 'summary') restart();
    else if (state.phase === 'ledger') {
      const item = SHOP_CHOICES[state.shopIndex || 0];
      day.buyItem(state, item.itemType, item.id);
    }
    return;
  }
  if (state.phase === 'ledger') {
    if (key === 'arrowup' || key === 'w') state.shopIndex = ((state.shopIndex || 0) + SHOP_CHOICES.length - 1) % SHOP_CHOICES.length;
    if (key === 'arrowdown' || key === 's') state.shopIndex = ((state.shopIndex || 0) + 1) % SHOP_CHOICES.length;
    return;
  }
  if (key === 'x' && state.phase === 'landed') { day.releaseCatch(state); return; }
  if (key === ' ') { beginAction(); return; }
  if (key === 'a' || key === 'arrowleft') day.moveSpot(state, -1);
  if (key === 'd' || key === 'arrowright') day.moveSpot(state, 1);
  if (key === 'w' || key === 'arrowup') day.changeDepth(state, -0.08);
  if (key === 's' || key === 'arrowdown') day.changeDepth(state, 0.08);
  if (/^[1-4]$/.test(key)) day.setSpot(state, Number(key) - 1);
});
window.addEventListener('keyup', event => { if (event.key === ' ') { event.preventDefault(); endAction(); } });
window.addEventListener('resize', fitCanvas);

// Readable inspection hooks also let the smoke test drive the real simulation without timing races.
window.__emberline = {
  ready: true,
  snapshot: () => JSON.parse(JSON.stringify(state, (key, value) => typeof value === 'function' ? undefined : value)),
  forceBite: () => { day.forceBite(state); drainEvents(); render(); },
  step: (seconds = 1 / 60, controls = {}) => {
    manual = true; Object.assign(input, controls);
    const steps = Math.max(1, Math.ceil(seconds / 0.02));
    for (let i = 0; i < steps; i++) tick(seconds / steps);
    render(); return state.phase;
  },
  press: () => { beginAction(); render(); },
  release: () => { endAction(); render(); },
  keep: () => { day.keepCatch(state); render(); },
  resume: () => { manual = false; },
};
fitCanvas(); requestAnimationFrame(frame);
