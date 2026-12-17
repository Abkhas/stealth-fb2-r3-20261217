// The sluice gate: the tide channel floods and drains on its own clock.
// Flooded channel = deep water (slow you down, loud). Drained = walkable mud
// with a short safe window. The gate's state is drawn on the floor, not just HUD.
import { GATE } from '../config.js';

// 0..1: 1 is fully flooded, 0 fully drained.
export function gateLevel(t, phase = 0) {
  const p = ((t + phase) % GATE.period) / GATE.period;
  return 0.5 - 0.5 * Math.cos(p * Math.PI * 2);
}

export function gateFlooded(t, phase = 0) {
  return gateLevel(t, phase) > 0.55;
}

// Seconds until the channel changes state (drains or floods).
export function gateNextChange(t, phase = 0) {
  const p = ((t + phase) % GATE.period) / GATE.period;
  const floodAt = 0.25; // cos crosses the flood threshold near a quarter turn
  const drainAt = 0.75;
  let next = p < floodAt ? floodAt - p : p < drainAt ? drainAt - p : 1 - p + floodAt;
  return next * GATE.period;
}
