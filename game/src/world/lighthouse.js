// The rotating lighthouse beam: one wedge, one clock. It exposes you on open
// dock and it also makes every guard more alert while it holds you.
import { BEAM } from '../config.js';
import { inBeam } from './raycast.js';

export function beamAngle(t, phase = 0) {
  return ((t + phase) / BEAM.period) * Math.PI * 2;
}

export function beamState(t, phase = 0) {
  const angle = beamAngle(t, phase);
  return { angle, half: BEAM.halfAngle, period: BEAM.period, phase };
}

// Seconds until the beam sweeps back onto this bearing.
export function secondsToSweep(angle, bearing) {
  let d = bearing - angle;
  while (d < 0) d += Math.PI * 2;
  while (d >= Math.PI * 2) d -= Math.PI * 2;
  return (d / (Math.PI * 2)) * BEAM.period;
}

export function playerLit(level, player, t) {
  if (player.cover) return false;
  const angle = beamAngle(t, level.beam.phase);
  return inBeam(level, player.x, player.y, angle);
}

export function nextSweepOn(level, player, t) {
  const angle = beamAngle(t, level.beam.phase);
  const bearing = Math.atan2(player.y - level.lighthouse.y, player.x - level.lighthouse.x);
  return secondsToSweep(angle, bearing);
}
