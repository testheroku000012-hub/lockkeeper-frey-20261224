// Generated sound only: lock bells, water, quest chimes. No audio files.

let ctx = null;
export function unlockAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + dur);
}

export function sfx(name) {
  if (!ctx) return;
  if (name === 'wheel') { tone(196, 0.5, 'triangle', 0.16); tone(294, 0.7, 'sine', 0.1, 0.08); }
  if (name === 'gate') { tone(392, 0.6, 'triangle', 0.14); tone(523, 0.8, 'sine', 0.12, 0.12); }
  if (name === 'bell') { tone(880, 0.9, 'sine', 0.12); tone(1318, 0.7, 'sine', 0.06, 0.05); }
  if (name === 'quest') { [523, 659, 784].forEach((f, i) => tone(f, 0.55, 'triangle', 0.13, i * 0.11)); }
  if (name === 'bump') tone(110, 0.25, 'square', 0.06);
  if (name === 'win') [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, 0.8, 'triangle', 0.14, i * 0.16));
}
