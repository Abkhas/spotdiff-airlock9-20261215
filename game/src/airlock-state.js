// Airlock state: the whole campaign economy in one place. Oxygen is the
// only currency. Every breach you find opens a priced fork; sealing is
// cheap but feeds the Drift, venting is dear but welds two breaches shut.
import { buildCampaign, breachAtCell } from './deck-data.js';

export const PRICES = { patch: 8, seal: 3, vent: 14, wrong: 6, scan: 10 };
export const QUOTA = 7;          // crates that must be saved on every deck
export const SEAL_LIMIT = 4;     // the fourth seal lets the Drift take Bay 9
export const DECK_REFILL = 96;   // scrubbers return this much O2 per deck cleared
export const VENT_AIR = 3;       // venting also blows 3 O2 out of the bay
export const LEAK_SECONDS = 20;  // one O2 sighs out of the hull every 20 s

export function newCampaign() {
  return {
    decks: buildCampaign(), deckIndex: 0, o2: 100, seals: 0,
    saved: 0, lost: 0, found: 0, wrong: 0, scans: 0, combo: 0, bestCombo: 0,
    pending: null, hintCell: -1, hintUntil: 0, flash: null, banner: '',
    bannerUntil: 0, screen: 'play', paused: false, muted: false,
    leakClock: 0, startedAt: Date.now(), deckResults: [],
    message: 'Click any difference between the manifest scan and the live camera.',
  };
}
export function currentDeck(state) { return state.decks[state.deckIndex]; }
export function remainCount(state) {
  return currentDeck(state).breaches.filter((b) => b.status === 'unfound').length;
}
export function quotaStillPossible(state) {
  return state.saved + remainCount(state) >= QUOTA;
}
function spend(state, amount, why) {
  state.o2 -= amount;
  if (state.o2 <= 0) {
    state.o2 = 0;
    state.screen = 'lose';
    state.banner = `O2 GONE — ${why}. THE DRIFT TAKES BAY 9.`;
  }
}
function resolveBreach(state, breach, status) {
  breach.status = status;
  state.found++;
  if (status === 'sealed') { state.lost++; state.seals++; }
  else state.saved++;
}

// A click on either panel. Returns an event name for sound and feedback.
export function clickCell(state, cell, now) {
  if (state.screen !== 'play' || state.paused || state.pending) return 'ignored';
  const deck = currentDeck(state);
  const breach = breachAtCell(deck, cell);
  if (breach && breach.status !== 'unfound') {
    state.message = 'That breach is already dealt with. Seven still hiss.';
    return 'already';
  }
  if (!breach) {
    state.wrong++; state.combo = 0;
    state.flash = { cell, until: now + 650 };
    state.message = `No breach there. Blind clicking burns ${PRICES.wrong} O2 — strictly losing.`;
    spend(state, PRICES.wrong, 'blind clicking emptied the tanks');
    return 'wrong';
  }
  state.pending = breach;
  state.combo++; state.bestCombo = Math.max(state.bestCombo, state.combo);
  state.message = 'Breach found. Choose how to close it — every way is priced in O2.';
  return 'found';
}

// The priced fork: 1 patch, 2 seal, 3 vent-and-weld.
export function chooseFork(state, choice, now) {
  const breach = state.pending;
  if (!breach || state.screen !== 'play') return 'ignored';
  state.pending = null;
  if (choice === 1) {
    spend(state, PRICES.patch, 'the last patch drank the tanks');
    resolveBreach(state, breach, 'patched');
    state.message = `Patched for ${PRICES.patch} O2. Crate saved, hull honest again.`;
    state.banner = 'PATCHED — CRATE SAVED'; state.bannerUntil = now + 1400;
  } else if (choice === 2) {
    spend(state, PRICES.seal, 'even a seal costs air');
    resolveBreach(state, breach, 'sealed');
    state.message = `Sealed for ${PRICES.seal} O2 — crate lost behind the seal. Drift ${state.seals}/${SEAL_LIMIT}.`;
    state.banner = 'SEALED — CRATE LOST'; state.bannerUntil = now + 1400;
    if (state.seals >= SEAL_LIMIT && state.screen === 'play') {
      state.screen = 'lose';
      state.banner = 'FOUR SEALS. THE DRIFT TAKES BAY 9.';
    }
  } else {
    spend(state, PRICES.vent + VENT_AIR, 'venting spent the last air');
    resolveBreach(state, breach, 'vented');
    const second = currentDeck(state).breaches.find((b) => b.status === 'unfound');
    if (second) {
      resolveBreach(state, second, 'vented');
      state.message = `Vent-and-weld ${PRICES.vent}+${VENT_AIR} vented air saved two crates at once.`;
      state.banner = 'VENT & WELD — TWO CRATES SAVED'; state.bannerUntil = now + 1600;
    } else {
      state.message = `Vent-and-weld for ${PRICES.vent} O2 — no second breach left to weld.`;
      state.banner = 'VENT & WELD — ONE CRATE SAVED'; state.bannerUntil = now + 1400;
    }
  }
  if (state.screen === 'play' && !quotaStillPossible(state)) {
    state.screen = 'lose';
    state.banner = `UNDER ${QUOTA} CRATES. BAY 9 IS LOST.`;
  }
  if (state.screen === 'play' && remainCount(state) === 0) clearDeck(state, now);
  return 'forked';
}

export function clearDeck(state, now) {
  state.deckResults.push({ deck: state.deckIndex, saved: state.saved, lost: state.lost });
  if (state.deckIndex >= 7) {
    state.screen = 'win';
    state.banner = 'ALL 8 DECKS HELD — BAY 9 BREATHES.';
    return;
  }
  state.deckIndex++;
  state.o2 = Math.min(100, state.o2 + DECK_REFILL);
  state.saved = 0; state.lost = 0; state.found = 0; state.combo = 0;
  state.banner = `DECK CLEAR — SCRUBBERS RETURN ${DECK_REFILL} O2`;
  state.bannerUntil = now + 2200;
  state.message = `${currentDeck(state).name}: 12 new breaches, same thin air.`;
}

export function useScan(state, now) {
  if (state.screen !== 'play' || state.paused || state.pending) return 'ignored';
  const open = currentDeck(state).breaches.filter((b) => b.status === 'unfound');
  if (!open.length) return 'ignored';
  spend(state, PRICES.scan, 'the scan drank the last air');
  state.scans++;
  state.hintCell = open[0].cell;
  state.hintUntil = now + 3000;
  state.message = `Scan for ${PRICES.scan} O2 rings one breach — it does not close it.`;
  return 'scan';
}

export function tickLeak(state, dtSeconds, now) {
  if (state.screen !== 'play' || state.paused) return;
  state.leakClock += dtSeconds;
  if (state.leakClock >= LEAK_SECONDS) {
    state.leakClock -= LEAK_SECONDS;
    spend(state, 1, 'the slow leak finished the tanks');
    if (state.screen === 'play') state.message = 'The hull sighs: leak −1 O2. Patch faster.';
  }
  if (state.hintUntil && now > state.hintUntil) state.hintCell = -1;
}
