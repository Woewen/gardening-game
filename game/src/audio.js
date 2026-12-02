// audio.js — tiny WebAudio synth for Sproutwood Garden.
// No sound files: every effect is a short oscillator blip, made on demand
// after the player's first click (browsers need a user gesture first).
let ctx = null;

function audioCtx() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

const SOUNDS = {
  till: [[160, 0.09, 'triangle']],
  plant: [[520, 0.08, 'sine'], [660, 0.1, 'sine']],
  water: [[880, 0.07, 'sine'], [740, 0.07, 'sine'], [620, 0.09, 'sine']],
  harvest: [[523, 0.08, 'sine'], [659, 0.08, 'sine'], [784, 0.14, 'sine']],
  buy: [[440, 0.07, 'square'], [587, 0.09, 'square']],
  sell: [[784, 0.08, 'sine'], [988, 0.12, 'sine']],
  day: [[330, 0.12, 'triangle'], [262, 0.18, 'triangle']],
  click: [[700, 0.05, 'sine']],
};

export function playTone(name) {
  const ac = audioCtx();
  const notes = SOUNDS[name];
  if (!ac || !notes) return;
  let t = ac.currentTime;
  for (const [freq, dur, type] of notes) {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
    t += dur;
  }
}
