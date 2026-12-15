// Deck data: eight deterministic docking bays. Each of the 48 scene slots
// holds the kind of object that belongs there (lamps hang, tanks stand,
// crates stack), and exactly 12 hull breaches per deck in four kinds
// disagree between the manifest scan and the live camera. Same seed, same
// bay, every run — so the two pictures can honestly be compared.
import { SLOTS, SLOT_KINDS } from './bay-scene.js';

export const DECK_NAMES = [
  'BAY 9 · CARGO SPINE', 'BAY 9 · O2 FARM', 'BAY 9 · FUEL BLADDER',
  'BAY 9 · COIL VAULT', 'BAY 9 · MED LOCKER', 'BAY 9 · SEED ARK',
  'BAY 9 · REACTOR LOFT', 'BAY 9 · LAST AIRLOCK',
];
export const OBJECT_KINDS = ['crate', 'tank', 'pipe', 'valve', 'lamp', 'panel', 'coil', 'sign'];
export const BREACH_KINDS = ['missing', 'recolored', 'renumbered', 'swapped'];
const PALETTE = ['#d98a2b', '#2e9db8', '#c94f4f', '#7fb069', '#e6c34a', '#8e7cc3', '#4f86c6', '#d16ba5'];
const PREFIX = { crate: 'CR', tank: 'TK', pipe: 'PP', valve: 'VV', lamp: 'LM', panel: 'PN', coil: 'CL', sign: 'SG' };

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function shuffled(list, rnd) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function depthBand(cell) {
  const y = SLOTS[cell].y;
  return y < 140 ? 0 : y < 215 ? 1 : y < 290 ? 2 : 3;
}

// Build one deck: a manifest list of 48 placed objects and the live list,
// which is the manifest with 12 breaches applied. A swapped breach
// exchanges two nearby objects in the live bay, so either spot can be
// clicked to claim it. Only breach spots and swap partners carry a
// printed tag; the rest of the bay is clean kit.
export function buildDeck(deckIndex) {
  const rnd = seededRandom(9100 + deckIndex * 733);
  const cells = shuffled(Array.from({ length: 48 }, (_, i) => i), rnd);
  const manifest = SLOT_KINDS.map((kind, i) => ({
    cell: i, kind,
    color: PALETTE[Math.floor(rnd() * PALETTE.length)],
    label: `${PREFIX[kind]}-${10 + Math.floor(rnd() * 89)}`,
    variant: Math.floor(rnd() * 3),
    labelled: false,
  }));
  // Spread breaches across depth bands so no shelf or row hides them all,
  // and no band carries more than four of the twelve.
  const breachCells = [];
  const usedBands = new Map();
  for (const cell of cells) {
    const band = depthBand(cell);
    if ((usedBands.get(band) || 0) >= 4) continue;
    breachCells.push(cell);
    usedBands.set(band, (usedBands.get(band) || 0) + 1);
    if (breachCells.length === 12) break;
  }
  const live = manifest.map((o) => ({ ...o }));
  const usedPartners = new Set();
  const breaches = breachCells.map((cell, i) => {
    const kind = BREACH_KINDS[i % 4];
    const breach = { id: i, cell, kind, partner: -1, status: 'unfound' };
    if (kind === 'missing') live[cell] = { ...live[cell], missing: true };
    if (kind === 'recolored') {
      const others = PALETTE.filter((c) => c !== live[cell].color);
      live[cell] = { ...live[cell], color: others[Math.floor(rnd() * others.length)] };
    }
    if (kind === 'renumbered') {
      const n = Number(live[cell].label.slice(3));
      live[cell] = { ...live[cell], label: `${live[cell].label.slice(0, 3)}${((n + 37) % 90) + 10}` };
    }
    if (kind === 'swapped') {
      // Nearest different-kind neighbour in a similar depth band, so the
      // swap reads as two objects traded places, not teleporting kit.
      const here = SLOTS[cell];
      const partner = cells
        .filter((c) => c !== cell && !breachCells.includes(c) &&
          !usedPartners.has(c) && manifest[c].kind !== manifest[cell].kind &&
          Math.abs(SLOTS[c].y - here.y) <= 95)
        .sort((a, b) => Math.hypot(SLOTS[a].x - here.x, SLOTS[a].y - here.y) -
          Math.hypot(SLOTS[b].x - here.x, SLOTS[b].y - here.y))[0];
      usedPartners.add(partner);
      breach.partner = partner;
      const a = live[cell], b = live[partner];
      live[cell] = { ...b, cell };
      live[partner] = { ...a, cell: partner };
    }
    return breach;
  });
  // Tags print only where a breach lives, in both pictures alike.
  for (const b of breaches) {
    for (const cell of [b.cell, b.partner]) {
      if (cell < 0) continue;
      manifest[cell].labelled = true;
      live[cell].labelled = true;
    }
  }
  return { index: deckIndex, name: DECK_NAMES[deckIndex], manifest, live, breaches };
}
export function buildCampaign() {
  return DECK_NAMES.map((_, i) => buildDeck(i));
}
export function breachAtCell(deck, cell) {
  return deck.breaches.find((b) => b.cell === cell || b.partner === cell) || null;
}
export function breachKindLabel(kind) {
  return { missing: 'MISSING FROM LIVE CAMERA', recolored: 'REPAINTED HULL PLATE',
    renumbered: 'RENUMBERED MANIFEST TAG', swapped: 'SWAPPED WITH ITS NEIGHBOUR' }[kind];
}
