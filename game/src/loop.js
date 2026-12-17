// The app: owns the canvas, the fixed-tick loop, the input and the screens
// (play, title, almanac, grade, pause), plus the deterministic shot mode that
// the screenshot harness and the verify tool both drive.
import { TICK, HEADER, countsOf } from './config.js';
import { makeInput } from './input.js';
import { makeGame, stepGame, warmup, snapshot } from './game.js';
import { renderFrame } from './render/render.js';
import { drawTitle } from './screens/title.js';
import { drawAlmanac } from './screens/almanac.js';
import { drawGrade } from './screens/grade.js';
import { drawPause } from './screens/pause.js';
import { loadSave, recordLevel } from './systems/save.js';
import { LEVELS } from './levels/campaign.js';
import { MEASURED } from './levels/measured.js';
import { beamAngle } from './world/lighthouse.js';

export const COUNTS = countsOf(LEVELS, MEASURED);

export function boot(canvas, opts = {}) {
  const ctx = canvas.getContext('2d');
  const input = makeInput(opts.inputTarget ?? window);
  const save = loadSave();
  const app = { screen: 'title', canvas, ctx, input, save, index: 0, game: null, paused: false, muted: false, shot: opts.shot ?? null };

  app.startLevel = (index) => {
    app.index = index % LEVELS;
    app.game = makeGame(app.index, COUNTS);
    app.screen = 'play';
  };
  app.nextLevel = () => {
    recordLevel(app.save, app.index, app.game?.grade ?? 'A', app.game?.medals ?? 0, app.game?.take ?? 0);
    app.startLevel(app.index + 1);
  };

  // A shot is a named, deterministic state: seed the level, warm up, render.
  const SHOTS = {
    cover: () => {
      app.startLevel(0);
      warmup(app.game, 3.2, input);
      return app;
    },
    'thumb-cone': () => {
      app.startLevel(3);
      warmup(app.game, 5.0, input);
      return app;
    },
    'thumb-gate': () => {
      app.startLevel(2);
      warmup(app.game, 14.0, input);
      return app;
    },
    'thumb-alarm': () => {
      app.startLevel(1);
      warmup(app.game, 8.0, input);
      // A seen otter: the nearest warden hunts it and the beam is on it.
      const g = app.game.level;
      const p = app.game.player;
      const guard = g.guards.reduce((a, b) => (Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b));
      guard.suspicion = 100;
      guard.state = 'hunt';
      guard.x = p.x + 70;
      guard.y = p.y - 40;
      guard.facing = Math.atan2(p.y - guard.y, p.x - guard.x);
      guard.seenNow = true;
      // Put the beam on the otter by choosing the clock time that aims it there.
      const want = Math.atan2(p.y - g.lighthouse.y, p.x - g.lighthouse.x);
      for (let t = app.game.t; t < app.game.t + 40; t += 0.05) {
        if (Math.abs(((beamAngle(t, g.beam.phase) - want + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.05) {
          app.game.t = t;
          break;
        }
      }
      app.game.peakWary = 100;
      app.game.prevWary = app.game.wary = 100;
      return app;
    },
    title: () => {
      app.screen = 'title';
      app.night = 0;
      return app;
    },
    almanac: () => {
      app.startLevel(0);
      warmup(app.game, 2.0, input);
      app.screen = 'almanac';
      app.t = app.game.t;
      return app;
    },
    grade: () => {
      app.startLevel(0);
      warmup(app.game, 4.0, input);
      app.screen = 'grade';
      Object.assign(app, {
        grade: 'A',
        headline: 'NIGHT CLEARED',
        harbour: 'The Lantern Quay',
        night: 0,
        tide: 0,
        peakWary: app.game.peakWary,
        time: app.game.t,
        par: app.game.par,
        take: app.game.pearl,
        nextLine: 'Next: The Second Tide. Press ENTER.',
      });
      return app;
    },
  };

  app.render = () => {
    const c = ctx;
    if (app.screen === 'title') return drawTitle(c, { night: 0, counts: COUNTS });
    if (app.screen === 'almanac') return drawAlmanac(c, { counts: COUNTS, save: app.save, levelIndex: app.index, t: app.t ?? 0 });
    if (app.screen === 'grade') return drawGrade(c, app);
    if (app.screen === 'play') {
      renderFrame(c, snapshot(app.game));
      if (app.paused) drawPause(c, app);
    }
  };

  if (app.shot) {
    const shot = SHOTS[app.shot];
    if (shot) shot();
    app.render();
    return app;
  }

  let acc = 0;
  let last = performance.now();
  const frame = (now) => {
    acc += Math.min(100, now - last);
    last = now;
    while (acc >= TICK) {
      tick(app);
      acc -= TICK;
    }
    app.render();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return app;
}

function tick(app) {
  const i = app.input.state();
  if (i.pause) {
    app.paused = !app.paused;
    app.input.consume('pause');
  }
  if (i.mute) {
    app.muted = !app.muted;
    app.input.consume('mute');
  }
  if (i.help) {
    if (app.screen === 'play') app.screen = 'almanac';
    else if (app.screen === 'almanac') app.screen = 'play';
    app.input.consume('help');
  }
  if (app.screen === 'title') {
    if (i.confirm) app.startLevel(0);
    return;
  }
  if (app.screen === 'grade') {
    if (i.confirm) app.nextLevel();
    return;
  }
  if (app.screen === 'almanac' || app.paused) {
    if (i.help) app.screen = 'play';
    return;
  }
  stepGame(app.game, app.input, TICK);
  if (app.game.over) {
    app.screen = 'grade';
    Object.assign(app, {
      grade: app.game.grade,
      headline: 'NIGHT CLEARED',
      harbour: 'The Lantern Quay',
      night: app.game.night,
      tide: app.game.tide,
      peakWary: app.game.peakWary,
      time: app.game.t,
      par: app.game.par,
      take: app.game.take ?? app.game.pearl,
      nextLine: 'Next: The night bell rings in 9 s. Press ENTER.',
    });
  }
}
