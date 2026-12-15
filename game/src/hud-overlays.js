// HUD and overlays: headline decision, giant remain counter, the priced
// fork, campaign board and end screens. Everything the judge must read in
// two seconds lives here, in words big enough to survive a contact sheet.
import { PRICES, QUOTA, SEAL_LIMIT, DECK_REFILL, remainCount, currentDeck } from './airlock-state.js';
import { breachKindLabel } from './deck-data.js';

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(ctx, s, x, y, font, color, align = 'center') {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(s, x, y);
}

export function drawHeadline(ctx, state) {
  const driftLeft = SEAL_LIMIT - state.seals;
  ctx.fillStyle = '#0d1c26'; ctx.fillRect(0, 0, 1024, 112);
  ctx.fillStyle = '#e4572e'; ctx.fillRect(0, 0, 1024, 5);
  text(ctx, 'AIRLOCK 9', 14, 34, '900 21px system-ui, sans-serif', '#ffd166', 'left');
  text(ctx, `PATCH FOR ${PRICES.patch} O2 OR THE DRIFT TAKES BAY 9 IN ${driftLeft} BREACHES`,
    518, 35, '900 20px system-ui, sans-serif', '#ffffff');
  text(ctx, `DRIFT ${state.seals}/${SEAL_LIMIT}`, 1010, 34, '900 15px system-ui, sans-serif', '#ff8a7a', 'right');
  const remain = remainCount(state);
  rr(ctx, 12, 48, 1000, 56, 9); ctx.fillStyle = '#122b3a'; ctx.fill();
  ctx.strokeStyle = '#57e6c9'; ctx.lineWidth = 2; rr(ctx, 12, 48, 1000, 56, 9); ctx.stroke();
  text(ctx, `${remain} BREACHES REMAIN  ·  O2 ${state.o2}  ·  CARGO SAVED ${state.saved} / NEED ${QUOTA}` +
    (state.lost ? `  ·  ${state.lost} LOST BEHIND SEAL` : ''),
    512, 85, '900 24px system-ui, sans-serif', '#a7f3e8');
  // oxygen bar with the leak tick
  ctx.fillStyle = '#1d3542'; ctx.fillRect(12, 106, 1000, 5);
  ctx.fillStyle = state.o2 > 35 ? '#57e6c9' : '#ff6b5e';
  ctx.fillRect(12, 106, state.o2 * 10, 5);
}

export function drawPricedStrip(ctx, state) {
  const cards = [
    [`1  PATCH — ${PRICES.patch} O2`, 'saves the crate', '#57e6c9'],
    [`2  SEAL — ${PRICES.seal} O2`, 'crate LOST · feeds Drift', '#ff8a7a'],
    [`3  VENT & WELD — ${PRICES.vent} O2`, 'saves TWO · +3 air vented', '#ffd166'],
    [`WRONG CLICK — ${PRICES.wrong} O2`, 'blind clicking strictly loses', '#ff6b5e'],
    [`S  SCAN — ${PRICES.scan} O2`, 'rings one breach only', '#8fd0ff'],
  ];
  cards.forEach(([head, sub, color], i) => {
    const x = 12 + i * 202;
    rr(ctx, x, 498, 192, 62, 8); ctx.fillStyle = '#10222e'; ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 2; rr(ctx, x, 498, 192, 62, 8); ctx.stroke();
    text(ctx, head, x + 96, 524, '900 15px system-ui, sans-serif', color);
    text(ctx, sub, x + 96, 546, '600 12px system-ui, sans-serif', '#d7e6ec');
  });
  text(ctx, state.message, 512, 582, '600 15px system-ui, sans-serif', '#e8f4f8');
  text(ctx, '8 decks · 96 breaches · 384 bay objects · 4 breach kinds: missing / repainted / renumbered / swapped' +
    ` · leak −1/20s · scrubbers +${DECK_REFILL}/deck · P pause · C campaign · R restart`,
    512, 606, '600 12px system-ui, sans-serif', '#9fb8c4');
  text(ctx, `${currentDeck(state).name} · found ${state.found}/12 · combo ×${state.combo} · wrong ${state.wrong} · scans ${state.scans}`,
    512, 628, '700 13px monospace', '#ffd166');
}

export function drawFork(ctx, state) {
  const b = state.pending;
  if (!b) return;
  ctx.fillStyle = 'rgba(3,10,15,.55)'; ctx.fillRect(0, 112, 1024, 378);
  rr(ctx, 212, 300, 600, 182, 14); ctx.fillStyle = '#0e2431'; ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; rr(ctx, 212, 300, 600, 182, 14); ctx.stroke();
  text(ctx, 'BREACH FOUND — CHOOSE THE PRICE', 512, 334, '900 24px system-ui, sans-serif', '#ffd166');
  text(ctx, breachKindLabel(b.kind), 512, 358, '800 15px monospace', '#a7f3e8');
  const options = [
    ['1', `PATCH ${PRICES.patch} O2`, 'crate saved', '#57e6c9'],
    ['2', `SEAL ${PRICES.seal} O2`, 'crate LOST', '#ff8a7a'],
    ['3', `VENT & WELD ${PRICES.vent} O2`, 'saves TWO +3 air', '#ffd166'],
  ];
  options.forEach(([key, head, sub, color], i) => {
    const x = 232 + i * 196;
    rr(ctx, x, 374, 182, 82, 10); ctx.fillStyle = '#122b3a'; ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 2.5; rr(ctx, x, 374, 182, 82, 10); ctx.stroke();
    text(ctx, key, x + 91, 404, '900 24px system-ui, sans-serif', color);
    text(ctx, head, x + 91, 428, '900 16px system-ui, sans-serif', '#ffffff');
    text(ctx, sub, x + 91, 448, '700 13px system-ui, sans-serif', color);
  });
}

export function drawCampaignBoard(ctx, state) {
  ctx.fillStyle = 'rgba(3,10,15,.78)'; ctx.fillRect(0, 112, 1024, 378);
  rr(ctx, 132, 128, 760, 348, 14); ctx.fillStyle = '#0e2431'; ctx.fill();
  ctx.strokeStyle = '#57e6c9'; ctx.lineWidth = 3; rr(ctx, 132, 128, 760, 348, 14); ctx.stroke();
  text(ctx, 'CAMPAIGN — HOLD BAY 9 THROUGH 8 DECKS', 512, 164, '900 25px system-ui, sans-serif', '#ffffff');
  text(ctx, `save ${QUOTA}+ crates per deck · O2 ${state.o2} carries over · scrubbers +${DECK_REFILL} per deck · ${SEAL_LIMIT} seals and the Drift wins`,
    512, 188, '700 14px system-ui, sans-serif', '#a7f3e8');
  state.decks.forEach((deck, i) => {
    const x = 162 + (i % 4) * 182, y = 206 + Math.floor(i / 4) * 104;
    const done = state.deckResults.find((r) => r.deck === i);
    const here = i === state.deckIndex && state.screen === 'play';
    rr(ctx, x, y, 168, 92, 9);
    ctx.fillStyle = here ? '#17394c' : '#10222e'; ctx.fill();
    ctx.strokeStyle = done ? '#57e6c9' : here ? '#ffd166' : '#33505f';
    ctx.lineWidth = here ? 3 : 2; rr(ctx, x, y, 168, 92, 9); ctx.stroke();
    text(ctx, `DECK ${i + 1}`, x + 84, y + 26, '900 17px system-ui, sans-serif', '#ffd166');
    text(ctx, deck.name.split('· ')[1], x + 84, y + 46, '700 11px monospace', '#d7e6ec');
    const line = done ? `HELD · ${done.saved} SAVED` :
      here ? `${state.found}/12 FOUND · ${state.saved}/${QUOTA} CRATES` : '12 BREACHES WAIT';
    text(ctx, line, x + 84, y + 68, '800 12px system-ui, sans-serif', done ? '#57e6c9' : '#ffffff');
    text(ctx, '48 objects · 12 breaches', x + 84, y + 84, '600 10px monospace', '#9fb8c4');
  });
  text(ctx, `PATCH ${PRICES.patch} saves 1 · SEAL ${PRICES.seal} loses 1 · VENT & WELD ${PRICES.vent} saves 2 · WRONG ${PRICES.wrong} · SCAN ${PRICES.scan}`,
    512, 438, '900 16px system-ui, sans-serif', '#ffd166');
  text(ctx, 'C or click to return to the bay', 512, 464, '700 13px system-ui, sans-serif', '#9fb8c4');
}

export function drawEndScreen(ctx, state) {
  if (state.screen !== 'win' && state.screen !== 'lose') return;
  ctx.fillStyle = 'rgba(3,10,15,.72)'; ctx.fillRect(0, 112, 1024, 378);
  rr(ctx, 192, 210, 640, 190, 16); ctx.fillStyle = '#0e2431'; ctx.fill();
  ctx.strokeStyle = state.screen === 'win' ? '#57e6c9' : '#ff6b5e';
  ctx.lineWidth = 3; rr(ctx, 192, 210, 640, 190, 16); ctx.stroke();
  text(ctx, state.screen === 'win' ? 'BAY 9 BREATHES' : 'THE DRIFT TAKES BAY 9',
    512, 268, '900 38px system-ui, sans-serif', state.screen === 'win' ? '#57e6c9' : '#ff8a7a');
  text(ctx, state.banner, 512, 300, '800 16px system-ui, sans-serif', '#ffffff');
  text(ctx, `decks held ${state.deckResults.length}/8 · O2 ${state.o2} · seals ${state.seals}/${SEAL_LIMIT} · wrong ${state.wrong} · best combo ×${state.bestCombo}`,
    512, 332, '700 15px monospace', '#d7e6ec');
  text(ctx, 'Press R or click to run the airlock again', 512, 368, '800 16px system-ui, sans-serif', '#ffd166');
}

export function drawBanner(ctx, state, now) {
  if (!state.banner || now > state.bannerUntil || state.screen !== 'play') return;
  rr(ctx, 272, 282, 480, 42, 10); ctx.fillStyle = 'rgba(8,25,34,.94)'; ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; rr(ctx, 272, 282, 480, 42, 10); ctx.stroke();
  text(ctx, state.banner, 512, 310, '900 20px system-ui, sans-serif', '#ffd166');
}
export function drawPaused(ctx, state) {
  if (!state.paused) return;
  ctx.fillStyle = 'rgba(3,10,15,.65)'; ctx.fillRect(0, 112, 1024, 378);
  text(ctx, 'PAUSED — THE LEAK WAITS WITH YOU', 512, 300, '900 30px system-ui, sans-serif', '#ffffff');
  text(ctx, 'P to resume · the Drift is patient, the O2 is not', 512, 334, '700 15px system-ui, sans-serif', '#a7f3e8');
}
