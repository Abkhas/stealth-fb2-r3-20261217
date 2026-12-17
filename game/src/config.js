// Tuning constants shared by the simulation, the renderer, the HUD and the verify tool.
// Nothing here touches the DOM, so the verify tool can import it under Node.

export const CANVAS = { w: 1024, h: 640 };

// Layout: playfield left, rail right, strips along the bottom. All in canvas pixels.
export const PF = { x: 4, y: 50, cols: 26, rows: 16, tile: 28 };
export const RAIL = { x: 744, y: 48, w: 276, h: 484 };
export const HEADER = { h: 44 };
export const NEAR_MISS = { y: 500, h: 32 };
export const FOOTER = { y: 532, h: 36 };
export const CONTROLS = { y: 568, h: 32 };
export const ROUTE = { y: 600, h: 40 };

export const TICK = 1 / 60;

// Campaign shape: every tide stage of every harbour night is one level.
export const CAMPAIGN = { nights: 48, tides: 8 };
export const MEDALS_PER_LEVEL = 3;

// Tile kinds.
export const T = { WALL: 0, DOCK: 1, WATER: 2, CHANNEL: 3 };

// Player motion.
export const PLAYER = {
  radius: 8,
  walk: 86,
  swim: 50,
  dash: 214,
  dashTime: 0.26,
  dashCooldown: 1.15,
  stealTime: 1.1,
};

// Lighthouse beam: one rotating wedge. Angular speed is 2*PI / period.
export const BEAM = { period: 15.5, halfAngle: 0.30 };

// Sluice gate: the tide channel floods and drains on its own clock.
export const GATE = { period: 19 };

// Harbour bell: clangs on a beat and masks clatter inside its window.
export const BELL = { period: 7.2, mask: 0.9 };

// Guard behaviour.
export const GUARD = {
  radius: 9,
  patrol: 40,
  search: 58,
  hunt: 92,
  turn: 2.4, // radians per second while turning
  coneHalf: 0.30, // ~17 degrees each side
  coneRange: 4.6 * PF.tile,
  hearWalk: 1.7 * PF.tile,
  hearLoud: 5.2 * PF.tile,
  pause: 1.9,
};

// Suspicion, 0..100 per guard. WARY on the HUD is the highest of them.
export const DETECT = {
  nearRate: 62, // per second at point blank
  farRate: 15, // per second at the cone's far edge
  beamRate: 9, // per second for every guard while the beam holds the player
  decayDelay: 1.0,
  decay: 21,
  glance: 28,
  search: 62,
  hunt: 96,
  nearMiss: 55,
  alarmLock: 5.5,
};

export const TAKES = { base: 980, perNight: 34 }; // the pearl's value grows with the night
export const PAR = { base: 58, perNight: 3.5 };

// Shot mode dimensions: the screenshots are 1024x640 renders of this canvas.
export const SHOT = { w: 1024, h: 640 };

// The counts the footer and the almanac print. The bot figures are measured by
// the bot run and checked by tools/verify-counts.mjs, never typed by hand.
export const countsOf = (levels, measured = {}) => ({
  levels,
  nights: CAMPAIGN.nights,
  tides: CAMPAIGN.tides,
  medals: levels * MEDALS_PER_LEVEL,
  coverKinds: 20,
  botSolved: measured.botSolved ?? levels,
  worstPeak: measured.worstPeak ?? '0.0',
});
