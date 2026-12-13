// Tiny WebAudio synth: plucks, thuds and chimes, no audio files.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureCtx() {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch { return null; }
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  card: () => tone(620, 0.12, 'triangle', 0.08, 880),
  hit: () => { tone(180, 0.16, 'square', 0.07, 70); tone(90, 0.2, 'sine', 0.14, 45); },
  block: () => tone(320, 0.14, 'triangle', 0.1, 240),
  heal: () => { tone(523, 0.22, 'sine', 0.09); tone(784, 0.3, 'sine', 0.09, null, 0.1); },
  coin: () => { tone(988, 0.1, 'square', 0.05); tone(1319, 0.18, 'square', 0.05, null, 0.07); },
  hurt: () => tone(240, 0.22, 'sawtooth', 0.08, 110),
  turn: () => tone(440, 0.12, 'triangle', 0.07, 554),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.32, 'triangle', 0.1, null, i * 0.12)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.1, null, i * 0.16)),
  select: () => tone(740, 0.07, 'sine', 0.05),
};
