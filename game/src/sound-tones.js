// Sound tones: tiny WebAudio bleeps, no files, no network. A satisfying
// clunk for a find, a hiss for a seal, a deep vent roar for two saves.
let audio = null;
function tone(freq, dur, type, gain, slideTo) {
  if (!audio) return;
  const t = audio.currentTime;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(audio.destination);
  osc.start(t); osc.stop(t + dur);
}
export function unlockSound() {
  if (!audio) {
    try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { audio = null; }
  }
  if (audio && audio.state === 'suspended') audio.resume();
}
export function playEvent(name, muted) {
  if (muted || !audio) return;
  if (name === 'found') { tone(660, 0.12, 'sine', 0.16); tone(990, 0.18, 'sine', 0.12); }
  else if (name === 'wrong') tone(160, 0.25, 'sawtooth', 0.10, 90);
  else if (name === 'patch') { tone(420, 0.14, 'triangle', 0.16); tone(840, 0.2, 'triangle', 0.12); }
  else if (name === 'seal') tone(1200, 0.4, 'sawtooth', 0.05, 300);
  else if (name === 'vent') { tone(220, 0.5, 'sawtooth', 0.08, 60); tone(880, 0.3, 'sine', 0.12); }
  else if (name === 'scan') tone(1320, 0.22, 'sine', 0.10, 1760);
  else if (name === 'win') [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.14), i * 130));
  else if (name === 'lose') tone(300, 0.9, 'sawtooth', 0.10, 70);
}
