// Sound cues: short synthesised tones (no audio files), plus the text cue the
// HUD shows, so a muted player still reads what the ear would hear.
let ctx = null;

function audio() {
  if (ctx) return ctx;
  try {
    const C = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    ctx = C ? new C() : null;
  } catch {
    ctx = null;
  }
  return ctx;
}

const TONES = {
  step: [220, 0.03, 'triangle'],
  splash: [330, 0.05, 'sine'],
  glance: [520, 0.08, 'square'],
  near: [660, 0.12, 'square'],
  bell: [880, 0.22, 'sine'],
  pearl: [990, 0.18, 'sine'],
  exit: [740, 0.3, 'triangle'],
  alarm: [160, 0.3, 'sawtooth'],
};

export function cue(name) {
  const a = audio();
  if (!a) return;
  const def = TONES[name];
  if (!def) return;
  try {
    const [freq, dur, type] = def;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.05, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
    o.connect(g).connect(a.destination);
    o.start();
    o.stop(a.currentTime + dur);
  } catch {
    // A refused audio context is fine: the text cue still shows.
  }
}

// "warden's keys jingle · heard, not seen"
export function heardCue(guard, d) {
  const near = d < 140;
  return `${guard.name}'s keys jingle · heard, not seen · ${near ? 'near' : 'far'}`;
}
