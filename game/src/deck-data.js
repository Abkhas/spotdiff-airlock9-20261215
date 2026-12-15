// Deck data: eight deterministic docking bays, 48 drawn objects per panel,
// exactly 12 hull breaches per deck in four kinds. Same seed, same bay,
// every run — so a manifest scan can honestly be compared to a live camera.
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

// Build one deck: a manifest list of 48 objects and the live list, which is
// the manifest with 12 breaches applied. A swapped breach exchanges the two
// objects in the live bay, so either cell can be clicked to claim it.
export function buildDeck(deckIndex) {
  const rnd = seededRandom(9100 + deckIndex * 733);
  const cells = shuffled(Array.from({ length: 48 }, (_, i) => i), rnd);
  const kinds = shuffled(OBJECT_KINDS.flatMap((k) => [k, k, k, k, k, k]), rnd);
  const manifest = [];
  for (let i = 0; i < 48; i++) {
    const kind = kinds[i];
    manifest.push({
      cell: i, kind,
      color: PALETTE[Math.floor(rnd() * PALETTE.length)],
      label: `${PREFIX[kind]}-${10 + Math.floor(rnd() * 89)}`,
      variant: Math.floor(rnd() * 3),
    });
  }
  // Spread breaches across rows so no shelf hides them all.
  const breachCells = [];
  const usedRows = new Map();
  for (const cell of cells) {
    const row = Math.floor(cell / 8);
    if ((usedRows.get(row) || 0) >= 3) continue;
    breachCells.push(cell);
    usedRows.set(row, (usedRows.get(row) || 0) + 1);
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
      const partner = cells.find((c) => c !== cell && !breachCells.includes(c) &&
        !usedPartners.has(c) && manifest[c].kind !== manifest[cell].kind);
      usedPartners.add(partner);
      breach.partner = partner;
      const a = live[cell], b = live[partner];
      live[cell] = { ...b, cell };
      live[partner] = { ...a, cell: partner };
    }
    return breach;
  });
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
