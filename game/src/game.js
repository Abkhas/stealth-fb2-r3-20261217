// The game simulation: one level at a time, stepped at a fixed tick.
// It owns the clock, the player, the guards, the beam and the gate, and it
// builds the HUD snapshot the renderer draws. Nothing here touches the DOM.
import { BEAM, GATE, GUARD, PF, TICK } from './config.js';
import { generateLevel } from './world/level-generator.js';
import { makePlayer, updatePlayer, canSteal, canExit } from './actors/player.js';
import { makeGuard, stepGuard, guardStateLine } from './actors/guard.js';
import { updateDetection, nearMiss } from './systems/detection.js';
import { makeAlarm, updateAlarm, exitLocked, alarmLabel } from './systems/alarm.js';
import { guardSees } from './systems/vision-cones.js';
import { beamAngle, playerLit } from './world/lighthouse.js';
import { gateNextChange, gateFlooded } from './world/tide-gates.js';
import { bellUntilMask, bellMasking } from './world/harbour-bell.js';
import { makeNoise } from './systems/noise.js';
import { makeTricks, useTrick, TRICKS } from './systems/tricks.js';
import { pearlValue, parTime, gradeOf, netTake, medalsWon, medalRows } from './systems/scoring.js';
import { levelName } from './world/harbours.js';
import { heardCue } from './sound-cues.js';
import { dist, money, clock } from './util.js';

export function makeGame(index, counts) {
  const night = Math.floor(index / 8);
  const tide = index % 8;
  const level = generateLevel(night, tide);
  level.guards = level.guards.map((g) => makeGuard(g));
  const player = makePlayer(level.playerStart);
  return {
    index,
    night,
    tide,
    level,
    player,
    t: 0,
    pearl: pearlValue(night),
    par: parTime(night),
    alarm: makeAlarm(),
    tricks: makeTricks(),
    counts,
    peakWary: 0,
    prevWary: 0,
    nearMissT: 0,
    alarmRaised: false,
    over: false,
    grade: null,
    stolen: false,
    events: [],
  };
}

export function stepGame(game, input, dt = TICK) {
  if (game.over) return game;
  const { level, player } = game;
  game.t += dt;
  const t = game.t;

  updatePlayer(player, level, input.state(), dt);

  // Guards: seen test first, then state machine, then detection.
  let anySeen = false;
  for (const g of level.guards) {
    const sees = guardSees(g, level, player);
    g.seenNow = sees;
    anySeen ||= sees;
    stepGuard(g, dt, { seen: sees, player, level });
  }
  const lit = playerLit(level, player, t);
  const { wary } = updateDetection(level, player, lit, dt);
  updateAlarm(game.alarm, wary, dt);
  if (game.alarm.lock > 0) game.alarmRaised = true;

  if (nearMiss(wary, game.prevWary)) {
    game.nearMissT = 3.5;
    game.events.push({ kind: 'nearmiss' });
  }
  game.prevWary = wary;
  game.peakWary = Math.max(game.peakWary, wary);
  game.nearMissT = Math.max(0, game.nearMissT - dt);
  game.wary = wary;
  game.lit = lit;

  // Noise you make is heard by guards, unless the bell masks it.
  if (player.noise > 0.9) {
    const n = makeNoise(level, t, player.x, player.y, player.noise > 3 ? 5 : 2, player.noise > 3 ? 'loud' : 'walk');
    game.lastNoise = n;
    player.noise = 0;
  }

  // Steal: hold E near the pearl.
  if (canSteal(player, level) && input.state().steal) {
    player.stealT += dt;
    if (player.stealT >= 1.1) {
      player.carrying = true;
      game.stolen = true;
      game.events.push({ kind: 'pearl' });
    }
  } else if (!player.carrying) player.stealT = Math.max(0, player.stealT - dt);

  // Tricks.
  for (const tr of TRICKS) {
    if (input.consume(tr.key.toLowerCase()) || input.consume(tr.id)) {
      const res = useTrick(tr.id, game.tricks, level, player, game.pearl);
      if (res.ok) game.pearl -= 0;
    }
  }
  if (level.shove) {
    level.shove.t -= dt;
    if (level.shove.t <= 0) level.shove = null;
  }
  if (level.snuffT) level.snuffT = Math.max(0, level.snuffT - dt);

  // Exit: carrying the pearl to the gate, which the alarm can lock.
  if (canExit(player, level) && !exitLocked(game.alarm)) {
    game.over = true;
    game.grade = gradeOf({ peakWary: game.peakWary, seconds: game.t, par: game.par, alarmed: game.alarmRaised });
    game.medals = medalsWon(game.grade);
    game.take = netTake(game.pearl, game.toll ?? 0);
    game.events.push({ kind: 'exit' });
  }
  return game;
}

export function warmup(game, seconds, input, dt = TICK) {
  const n = Math.floor(seconds / dt);
  for (let i = 0; i < n; i++) stepGame(game, input, dt);
  return game;
}

// ---- the HUD snapshot: everything the renderer is allowed to read ----

export function snapshot(game) {
  const { level, player } = game;
  const t = game.t;
  const angle = beamAngle(t, level.beam.phase);
  const gateS = gateNextChange(t, level.gate.phase);
  const flooded = gateFlooded(t, level.gate.phase);
  const nearest = level.guards.reduce((a, g) => (dist(g, player) < dist(a, player) ? g : a), level.guards[0]);
  const seen = level.guards.some((g) => g.seenNow);
  const wary = game.wary ?? 0;

  const secondsToLit = secondsToBeam(level, player, angle);
  const headline = player.carrying
    ? flooded
      ? `CARRY ${money(game.pearl)} TO THE GATE IN ${Math.max(0, secondsToLit).toFixed(1)} s — the beam is sweeping`
      : `CARRY ${money(game.pearl)} TO THE GATE NOW — channel drained ${gateS.toFixed(1)} s`
    : `CROSS IN ${Math.max(0, secondsToLit).toFixed(1)} s — or the beam takes the ${money(game.pearl)} pearl`;
  return {
    t,
    level,
    levelIndex: game.index,
    night: game.night,
    tide: game.tide,
    tideWord: flooded ? 'gate flooding' : 'channel drained',
    player,
    hidden: !seen && !game.lit,
    wary,
    time: game.t,
    par: game.par,
    take: game.pearl,
    takeLabel: game.takeLabel ?? money(game.pearl),
    pearlValue: game.pearl,
    pearlTaken: player.carrying,
    exitLocked: exitLocked(game.alarm),
    alarmLabel: alarmLabel(game.alarm),
    beamDim: level.snuffT ? 0.18 : 0,
    headline,
    headlineTone: seen ? 'bad' : 'paper',
    pill: pickPill(game, secondsToLit, gateS, flooded),
    ghost: pickGhost(game, angle),
    ghostSeconds: Math.max(0, secondsToLit),
    audioCue: heardCue(nearest, dist(nearest, player)),
    playerPill: player.carrying
      ? seen
        ? `YOU · carrying · SEEN ${Math.round(wary)}%`
        : 'YOU · carrying the pearl = exposed'
      : seen
        ? `YOU · SEEN ${Math.round(wary)}%`
        : player.inWater
          ? 'YOU · wading = loud'
          : player.cover
            ? `YOU · in ${player.cover} = hidden`
            : 'YOU · in dock shadow = hidden',
    nearMiss: game.nearMissT > 0
      ? `NEAR MISS — beam broke off you · watch is WARY ${Math.round(wary)}% · safe gate in ${Math.max(0, gateS).toFixed(1)} s`
      : `TIDE WATCH · WARY ${Math.round(wary)}% · ${bellMasking(t, level.bell.phase) ? 'bell masks clatter now' : `bell rings in ${bellUntilMask(t, level.bell.phase).toFixed(1)} s`}`,
    moveSituation: seen
      ? 'A cone holds you: move or lose the pearl'
      : player.carrying
        ? 'Carrying: every step is now louder'
        : 'Pearl is yours to take on the far dock',
    moves: moveOptions(game, secondsToLit, gateS, flooded),
    forecast: [
      { label: 'beam sweeps off you', value: `${Math.max(0, secondsToLit).toFixed(1)} s`, hot: secondsToLit < 3 },
      { label: flooded ? 'gate drains' : 'gate floods', value: `${gateS.toFixed(1)} s`, hot: gateS < 3 },
      { label: `${nearest.name} turns`, value: `${(nearest.pause > 0 ? nearest.pause : 1.4).toFixed(1)} s`, hot: false },
      { label: `bell masks clatter`, value: `${bellUntilMask(t, level.bell.phase).toFixed(1)} s`, hot: bellMasking(t, level.bell.phase) },
    ],
    guards: level.guards.map((g) => ({
      name: g.name,
      state: `${g.state === 'patrol' ? 'on rounds' : g.state}`.trim(),
      color: g.state === 'hunt' ? '#d9483a' : g.state === 'patrol' ? '#7a4a52' : '#c94a58',
      pill: guardPill(g),
      x: g.x,
      y: g.y,
    })),
    tricksLine: `TRICKS priced: Q coin ×${game.tricks.coin} · F crate ×${game.tricks.shove} · R lamp ×${game.tricks.snuff}`,
    counts: game.counts,
  };
}

function guardPill(g) {
  const p = Math.round(g.suspicion);
  if (g.state === 'patrol') return `${g.name} · on rounds`;
  if (g.state === 'hunt') return `${g.name} · HUNTING ?${p}%`;
  if (g.state === 'search') return `${g.name} · searching ?${p}%`;
  if (g.state === 'glance') return `${g.name} · glancing ?${p}%`;
  return `${g.name} · losing interest ?${p}%`;
}

function secondsToBeam(level, player, angle) {
  const bearing = Math.atan2(player.y - level.lighthouse.y, player.x - level.lighthouse.x);
  let d = bearing - angle;
  while (d < 0) d += Math.PI * 2;
  while (d >= Math.PI * 2) d -= Math.PI * 2;
  const full = (Math.PI * 2) / (Math.PI * 2 / BEAM.period);
  return Math.min(d, Math.PI * 2 - d) / (Math.PI * 2) * full;
}

function pickPill(game, secondsToLit, gateS, flooded) {
  const y = 96;
  const x = 560;
  if (secondsToLit < 2.6) return { x, y, text: `BEAM ON YOU IN ${Math.max(0, secondsToLit).toFixed(1)} s`, tone: 'bad' };
  if (flooded) return { x, y, text: `CHANNEL FLOODED · DRAINS IN ${gateS.toFixed(1)} s`, tone: 'bad' };
  return { x, y, text: `SAFE GATE OPEN ${gateS.toFixed(1)} s`, tone: 'good' };
}

// The next safe position, chosen on a lane that crosses no cone, guard, pearl or exit.
// Candidates run along a ring around the lighthouse at the bearing the beam is
// leaving; the first one that clears every cone wins.
function pickGhost(game, angle) {
  const { level } = game;
  const w = 90;
  const h = 22;
  const minX = PF.x + 6;
  const maxX = PF.x + PF.cols * PF.tile - w - 6;
  const minY = PF.y + 64; // below the headline band
  const maxY = PF.y + PF.rows * PF.tile - h - 6;
  const away = angle + Math.PI;
  for (let ring = 0; ring < 3; ring++) {
    const rad = 170 + ring * 90;
    for (let k = -2; k <= 2; k++) {
      const a = away + k * 0.35;
      const x = Math.max(minX, Math.min(maxX, level.lighthouse.x + Math.cos(a) * rad - w / 2));
      const y = Math.max(minY, Math.min(maxY, level.lighthouse.y + Math.sin(a) * rad - h / 2));
      const clear = level.guards.every((g) => {
        const cx = Math.max(x, Math.min(x + w, g.x));
        const cy = Math.max(y, Math.min(y + h, g.y));
        return Math.hypot(g.x - cx, g.y - cy) > 34;
      });
      const nearPearl = Math.abs(x + w / 2 - level.pearl.x) < w / 2 + 30 && Math.abs(y + h / 2 - level.pearl.y) < 34;
      const nearExit = Math.abs(x + w / 2 - level.exit.x) < w / 2 + 60 && Math.abs(y + h / 2 - level.exit.y) < 40;
      // The lane must be off the beam for the next few seconds, not just now.
      const bearing = Math.atan2(y + h / 2 - level.lighthouse.y, x + w / 2 - level.lighthouse.x);
      let delta = bearing - angle;
      while (delta < -Math.PI) delta += Math.PI * 2;
      while (delta > Math.PI) delta -= Math.PI * 2;
      const beamOff = Math.abs(delta) > BEAM.halfAngle + 0.22;
      if (clear && beamOff && !nearPearl && !nearExit) return { x, y, w, h };
    }
  }
  return null;
}

function moveOptions(game, secondsToLit, gateS, flooded) {
  const { level, player } = game;
  const nearest = level.guards.reduce((a, g) => (dist(g, player) < dist(a, player) ? g : a), level.guards[0]);
  const beam = secondsToLit < 2.6;
  return [
    {
      label: 'CROSS NOW',
      detail: `${Math.max(0, secondsToLit).toFixed(1)} s to enter · seen +${beam ? 34 : 0}% · keep ${money(game.pearl)}`,
      cost: beam ? 34 : 0,
    },
    {
      label: 'WAIT FOR THE SWEEP',
      detail: `off you in ${Math.max(0, secondsToLit).toFixed(1)} s · toll −${money(44)} · ${nearest.name} resets`,
      cost: -44,
    },
    {
      label: 'PULL THE SLUICE',
      detail: `${flooded ? 'drains' : 'floods'} in ${gateS.toFixed(1)} s · seen +18% · noise 4`,
      cost: 18,
    },
  ];
}

export function medalList(game) {
  return medalRows(game.grade ?? 'C');
}
