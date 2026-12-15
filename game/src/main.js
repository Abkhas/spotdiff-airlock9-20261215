// Main: wires the bay scene, HUD, priced fork and input together, runs the
// leak clock, and mirrors every marker on both panels so a find reads at a
// glance from across the room — or shrunk onto a judge's contact sheet.
import { newCampaign, currentDeck, clickCell, chooseFork, useScan, tickLeak } from './airlock-state.js';
import { PANEL, cellAtPoint, cellCenter, cellScale, drawBayPanel, drawMarkerRing } from './bay-scene.js';
import { drawHeadline, drawPricedStrip, drawFork, drawCampaignBoard, drawEndScreen, drawBanner, drawPaused } from './hud-overlays.js';
import { unlockSound, playEvent } from './sound-tones.js';

const canvas = document.getElementById('bay');
const ctx = canvas.getContext('2d');
let state = newCampaign();
state.showCampaign = false;

// Deterministic mid-game states for screenshots: the same economy a player
// reaches by patching four breaches, sealing one and leaking 3 O2.
function presetCover() {
  const deck = currentDeck(state);
  deck.breaches.slice(0, 4).forEach((b) => { b.status = 'patched'; });
  deck.breaches[4].status = 'sealed';
  state.saved = 4; state.lost = 1; state.seals = 1; state.found = 5;
  state.o2 = 62; state.combo = 3; state.bestCombo = 3;
  state.message = 'Four patched, one sealed behind red — 7 breaches still hiss. Patch, seal, or vent two at once?';
}
const shot = new URLSearchParams(location.search).get('shot') || location.hash.slice(1);
if (shot === 'cover' || shot === 'fork' || shot === 'vent' || shot === 'campaign') presetCover();
if (shot === 'fork') {
  state.pending = currentDeck(state).breaches[5];
  state.message = 'Breach found. Patch for 8, seal for 3 and lose it, or vent-and-weld for 14 and save two.';
}
if (shot === 'vent') {
  const deck = currentDeck(state);
  deck.breaches[5].status = 'vented'; deck.breaches[6].status = 'vented';
  state.saved = 6; state.found = 7; state.o2 = 45; state.combo = 4; state.bestCombo = 4;
  state.banner = 'VENT & WELD — TWO CRATES SAVED'; state.bannerUntil = Infinity;
  state.message = 'One vent welded two shut: 14+3 vented air — dearer than two patches, but the second find was free.';
}
if (shot === 'campaign') state.showCampaign = true;

function drawMarkers(now) {
  const deck = currentDeck(state);
  const pulse = Math.sin(now / 180) * 2.5;
  for (const b of deck.breaches) {
    const cells = b.partner >= 0 ? [b.cell, b.partner] : [b.cell];
    for (const panelX of [PANEL.leftX, PANEL.rightX]) {
      for (const cell of cells) {
        if (b.status === 'patched' || b.status === 'vented') {
          drawMarkerRing(ctx, panelX, cell, '#3ddc84', '✓', 0);
        } else if (b.status === 'sealed') {
          drawMarkerRing(ctx, panelX, cell, '#ff5147', '✕', 0);
          const { x, y } = cellCenter(panelX, cell);
          ctx.fillStyle = '#ff5147'; ctx.font = '900 10px system-ui, sans-serif';
          ctx.textAlign = 'center';
          const below = y + 29 * cellScale(cell) + 13;
          ctx.fillText('SEALED', x, below > 486 ? y - 29 * cellScale(cell) - 6 : below);
        } else if (state.pending === b) {
          drawMarkerRing(ctx, panelX, cell, '#ffd166', '?', pulse);
        }
      }
    }
  }
  if (state.hintCell >= 0) {
    for (const panelX of [PANEL.leftX, PANEL.rightX]) {
      drawMarkerRing(ctx, panelX, state.hintCell, '#57c8ff', '◎', pulse);
    }
  }
  if (state.flash && now < state.flash.until) {
    for (const panelX of [PANEL.leftX, PANEL.rightX]) {
      const { x, y } = cellCenter(panelX, state.flash.cell);
      ctx.strokeStyle = '#ff5147'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 16, y - 16); ctx.lineTo(x + 16, y + 16);
      ctx.moveTo(x + 16, y - 16); ctx.lineTo(x - 16, y + 16);
      ctx.stroke();
    }
  }
}

function render(now) {
  ctx.fillStyle = '#08131a'; ctx.fillRect(0, 0, 1024, 640);
  drawHeadline(ctx, state);
  const deck = currentDeck(state);
  drawBayPanel(ctx, PANEL.leftX, 'MANIFEST SCAN — BAY 9', deck.manifest, state.deckIndex, false);
  drawBayPanel(ctx, PANEL.rightX, 'LIVE CAMERA — BAY 9', deck.live, state.deckIndex, true);
  drawMarkers(now);
  drawPricedStrip(ctx, state);
  drawBanner(ctx, state, now);
  if (state.showCampaign) drawCampaignBoard(ctx, state);
  drawFork(ctx, state);
  drawPaused(ctx, state);
  drawEndScreen(ctx, state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!shot) tickLeak(state, dt, now);
  render(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function restart() {
  const muted = state.muted;
  state = newCampaign();
  state.showCampaign = false;
  state.muted = muted;
}
function forkChoice(choice) {
  const before = state.screen;
  if (chooseFork(state, choice, performance.now()) === 'forked') {
    playEvent(choice === 1 ? 'patch' : choice === 2 ? 'seal' : 'vent', state.muted);
    if (state.screen === 'win') playEvent('win', state.muted);
    if (state.screen === 'lose' && before === 'play') playEvent('lose', state.muted);
  }
}
canvas.addEventListener('pointerdown', (event) => {
  unlockSound();
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (1024 / rect.width);
  const y = (event.clientY - rect.top) * (640 / rect.height);
  if (state.screen === 'win' || state.screen === 'lose') { restart(); return; }
  if (state.showCampaign) { state.showCampaign = false; return; }
  if (state.pending) {
    for (let i = 0; i < 3; i++) {
      const bx = 232 + i * 196;
      if (x >= bx && x <= bx + 182 && y >= 374 && y <= 456) forkChoice(i + 1);
    }
    return;
  }
  if (y >= 498 && y <= 560 && x >= 820 && x <= 1012) {
    if (useScan(state, performance.now()) === 'scan') playEvent('scan', state.muted);
    return;
  }
  const cell = cellAtPoint(x, y);
  if (cell >= 0) {
    const result = clickCell(state, cell, performance.now());
    if (result === 'found' || result === 'wrong') playEvent(result, state.muted);
    if (state.screen === 'lose') playEvent('lose', state.muted);
  }
});
window.addEventListener('keydown', (event) => {
  unlockSound();
  const key = event.key.toLowerCase();
  if (key === 'r') restart();
  else if (key === 'p' && state.screen === 'play') state.paused = !state.paused;
  else if (key === 'm') state.muted = !state.muted;
  else if (key === 'c') state.showCampaign = !state.showCampaign;
  else if (key === 's') { if (useScan(state, performance.now()) === 'scan') playEvent('scan', state.muted); }
  else if (['1', '2', '3'].includes(key)) forkChoice(Number(key));
  else if (key === 'enter' && (state.screen === 'win' || state.screen === 'lose')) restart();
});
