// Detection and recovery: each guard fills its own suspicion; WARY is the
// highest of them. A near miss is a shown state, not a silent pass, and a full
// meter raises the alarm for a few seconds instead of ending the night.
import { DETECT } from '../config.js';
import { coneStrength } from '../actors/guard.js';
import { guardSees } from './vision-cones.js';

export function updateDetection(level, player, lit, dt) {
  let anySeen = false;
  let peak = 0;
  for (const g of level.guards) {
    // The cone test is the single source of truth; callers need not pre-set it.
    const sees = guardSees(g, level, player);
    g.seenNow = sees;
    if (sees) {
      anySeen = true;
      const s = coneStrength(g, player);
      g.suspicion = Math.min(100, g.suspicion + (DETECT.farRate + (DETECT.nearRate - DETECT.farRate) * s) * dt);
      if (lit) g.suspicion = Math.min(100, g.suspicion + DETECT.beamRate * dt);
    }
    peak = Math.max(peak, g.suspicion);
  }
  const wary = Math.round(peak);
  const alarmed = wary >= 100;
  return { anySeen, wary, alarmed };
}

export function nearMiss(wary, prevWary) {
  return prevWary >= DETECT.nearMiss && wary < DETECT.nearMiss;
}

export function recoveryLine(from, to, secs) {
  return `wary cools ${Math.round(from)}% -> ${Math.round(to)}% in ${secs.toFixed(0)} s`;
}
