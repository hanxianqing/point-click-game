// The Last Light of Gull Rock — sound: small WebAudio chimes, synthesized on the
// spot, no audio files. The context is created on the first user gesture, as the
// browser requires, and M mutes everything.
let context = null;
let muted = false;

function ac() {
  if (!context) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

function tone(freq, at, dur, type = 'sine', vol = 0.12) {
  const ctx = ac();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ctx.currentTime + at);
  gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + at + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + at);
  osc.stop(ctx.currentTime + at + dur + 0.05);
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

/** Prime the context from a gesture, so the first real sound is not late. */
export function primeAudio() {
  ac();
}

export const sfx = {
  click() {
    tone(660, 0, 0.07, 'triangle', 0.08);
  },
  pickup() {
    tone(523, 0, 0.1, 'sine', 0.12);
    tone(784, 0.07, 0.14, 'sine', 0.12);
  },
  talk() {
    tone(392, 0, 0.09, 'sine', 0.07);
    tone(330, 0.08, 0.09, 'sine', 0.07);
  },
  fail() {
    tone(220, 0, 0.15, 'sawtooth', 0.05);
  },
  success() {
    tone(523, 0, 0.12, 'sine', 0.12);
    tone(659, 0.1, 0.12, 'sine', 0.12);
    tone(784, 0.2, 0.2, 'sine', 0.12);
  },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.3, 'sine', 0.12));
  },
};
