// The harbour bell: it clangs on a beat, and inside its ring your clatter is
// masked. Noise you make in the mask window is free; outside it, it draws guards.
import { BELL } from '../config.js';

export function bellPhase(t, phase = 0) {
  return ((t + phase) % BELL.period) / BELL.period;
}

// True during the few tenths after a clang, when clatter is masked.
export function bellMasking(t, phase = 0) {
  const p = bellPhase(t, phase);
  return p < BELL.mask / BELL.period;
}

export function bellNextClang(t, phase = 0) {
  const p = bellPhase(t, phase);
  return (1 - p) * BELL.period;
}

export function bellUntilMask(t, phase = 0) {
  const p = bellPhase(t, phase);
  const m = BELL.mask / BELL.period;
  return p < m ? (m - p) * BELL.period : (1 - p) * BELL.period;
}
