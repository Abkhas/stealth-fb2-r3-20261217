// Level generator: a harbour night is a seeded tile map with docks, water, one tide
// channel, cover props, a rotating-beam lighthouse, a sluice gate, pearl and exit.
// Deterministic from (night, tide), so 384 levels come from one function and the
// verify tool can regenerate every one of them.
import { CAMPAIGN, GATE, BEAM, T, PF } from '../config.js';
import { rng, hashSeed, pick } from '../util.js';
import { COVER_KINDS } from './cover-kinds.js';
import { setTile, rectCells, tileCenter, playerWalkable } from './tiles.js';

const COLS = 26;
const ROWS = 16;

function carveDocks(level, r) {
  // Docks: a quay band along the bottom plus fingers reaching into the water.
  for (const { tx, ty } of rectCells(level, 0, ROWS - 5, COLS - 1, ROWS - 1)) setTile(level, tx, ty, T.DOCK);
  for (const { tx, ty } of rectCells(level, 0, 0, COLS - 1, ROWS - 1)) if (level.grid[ty * COLS + tx] !== T.DOCK) setTile(level, tx, ty, T.WATER);
  const fingers = 3 + Math.floor(r() * 3);
  for (let f = 0; f < fingers; f++) {
    const x = 2 + Math.floor(r() * (COLS - 5));
    const top = 3 + Math.floor(r() * 6);
    for (let y = top; y < ROWS - 4; y++) {
      setTile(level, x, y, T.DOCK);
      if (r() < 0.55) setTile(level, x + 1, y, T.DOCK);
    }
  }
}

function carveChannel(level, r) {
  // One tide channel cuts across the harbour, its sluice gates at the ends.
  const y = 4 + Math.floor(r() * (ROWS - 9));
  const w = 2 + (r() < 0.4 ? 1 : 0);
  for (let x = 0; x < COLS; x++) for (let k = 0; k < w; k++) setTile(level, x, y + k, T.CHANNEL);
  level.channel = { y, h: w };
  level.gateTiles = [];
  for (const x of [0, COLS - 1]) for (let k = 0; k < w; k++) level.gateTiles.push({ tx: x, ty: y + k });
}

function placeProps(level, r) {
  const used = new Set(level.solid);
  const props = [];
  const target = 22 + Math.floor(r() * 8);
  let tries = 0;
  while (props.length < target && tries < 600) {
    tries++;
    const tx = 1 + Math.floor(r() * (COLS - 2));
    const ty = 1 + Math.floor(r() * (ROWS - 2));
    const key = ty * COLS + tx;
    if (used.has(key)) continue;
    const kind = pick(r, COVER_KINDS);
    if (level.grid[key] === T.WATER && kind.blocks) continue;
    used.add(key);
    props.push({ tx, ty, kind: kind.id });
  }
  level.props = props;
}

function placeMarks(level, r) {
  const free = [];
  for (let ty = 0; ty < ROWS; ty++) {
    for (let tx = 0; tx < COLS; tx++) {
      const k = level.grid[ty * COLS + tx];
      if (playerWalkable(level, tx, ty) && k === T.DOCK && !level.solid.has(ty * COLS + tx)) free.push({ tx, ty });
    }
  }
  // Pearl toward the lighthouse side, exit toward the far corner, player between.
  free.sort((a, b) => (b.tx + b.ty) - (a.tx + a.ty));
  const pearl = free[Math.floor(free.length * 0.08)];
  const exit = free[Math.floor(free.length * 0.92)];
  const player = free[Math.floor(free.length * 0.5)];
  level.pearl = { ...tileCenter(pearl.tx, pearl.ty), tx: pearl.tx, ty: pearl.ty };
  level.exit = { ...tileCenter(exit.tx, exit.ty), tx: exit.tx, ty: exit.ty };
  level.playerStart = { ...tileCenter(player.tx, player.ty) };
  // Keep every marker clear of the field edge so its badge is never clipped.
  const inset = (m) => {
    m.x = Math.max(PF.x + 60, Math.min(PF.x + PF.cols * PF.tile - 60, m.x));
    m.y = Math.max(PF.y + 32, Math.min(PF.y + PF.rows * PF.tile - 32, m.y));
  };
  inset(level.pearl);
  inset(level.exit);
  inset(level.playerStart);
  level.solid.add(pearl.ty * COLS + pearl.tx);
  level.solid.add(exit.ty * COLS + exit.tx);
  level.solid.add(player.ty * COLS + player.tx);
}

function placeLighthouse(level, r) {
  // The lighthouse sits at one corner of the harbour and its beam sweeps the docks.
  const corner = Math.floor(r() * 4);
  const tx = corner % 2 === 0 ? 1 : COLS - 2;
  const ty = corner < 2 ? 1 : ROWS - 6;
  level.lighthouse = { ...tileCenter(tx, ty), tx, ty };
  // Open dock around the tower: its beam must be able to leave, and the raycast
  // starts at the lamp, so a walled base would clip every ray at once.
  for (const { tx: x, ty: y } of rectCells(level, tx - 1, ty - 1, tx + 1, ty + 1)) {
    setTile(level, x, y, T.DOCK);
    level.solid.add(y * COLS + x);
  }
}

function placeGuards(level, r) {
  const guards = [];
  const names = ['Mara', 'Ivo', 'Petr', 'Sana', 'Kipp', 'Ondra', 'Tess'];
  const routes = 4;
  for (let g = 0; g < routes; g++) {
    const pts = [];
    let tx = 3 + Math.floor(r() * (COLS - 6));
    let ty = 8 + Math.floor(r() * (ROWS - 9));
    for (let p = 0; p < 3; p++) {
      tx = Math.max(1, Math.min(COLS - 2, tx + Math.floor(r() * 9) - 4));
      ty = Math.max(1, Math.min(ROWS - 2, ty + Math.floor(r() * 7) - 3));
      pts.push(tileCenter(tx, ty));
    }
    const start = pts[0];
    guards.push({
      name: names[g],
      route: pts,
      x: start.x,
      y: start.y,
      facing: 0,
      state: 'patrol',
      suspicion: 0,
      pause: 0,
      leg: 1,
      target: 1,
      turns: r() * 4,
    });
  }
  level.guards = guards;
}

export function generateLevel(night, tide) {
  const seed = hashSeed('inkpaw-harbour', night, tide);
  const r = rng(seed);
  const level = {
    night,
    tide,
    seed,
    cols: COLS,
    rows: ROWS,
    grid: new Uint8Array(COLS * ROWS),
    solid: new Set(),
    props: [],
    guards: [],
    gate: { y: 0, h: 2, phase: (night * 3.1 + tide * 2.3) % GATE.period },
    beam: { phase: (night * 2.7 + tide * 4.1) % BEAM.period },
    bell: { phase: (tide * 1.7 + night) % 7.2 },
    par: 0,
  };
  carveDocks(level, r);
  carveChannel(level, r);
  placeLighthouse(level, r);
  placeProps(level, r);
  placeMarks(level, r);
  placeGuards(level, r);
  return level;
}

export function allLevels() {
  const out = [];
  for (let n = 0; n < CAMPAIGN.nights; n++) for (let t = 0; t < CAMPAIGN.tides; t++) out.push({ night: n, tide: t });
  return out;
}
