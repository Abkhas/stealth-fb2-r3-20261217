# TIDELIGHT THIEF

A stealth game for [best-stealth-game-20261216-1200](https://make.fun): you are an otter thief working a harbour
under a sweeping lighthouse beam. Steal the pearl, slip past four wardens and their vision cones, use the cover, the
tide gate and the sluice, and leave unseen.

[![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-fb2-r3-20261217/rank.svg)](https://make.fun)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-fb2-r3-20261217/reward.svg)](https://make.fun)

384 levels (48 nights x 8 tides), 20 cover kinds, 3 medals a level. No libraries: a hand-rolled canvas renderer.

## Play

```
node serve.ts        # serves game/ at http://localhost:8080
```

WASD move, Shift dash (it costs noise), E steal or lift, Q coin lure, F crate shove, R lamp snuff, P pause, H help.

## Hand in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Checks

```
node tools/verify-counts.mjs   # recomputes every count the game prints
node bot/solver.mjs            # plays all 384 levels with the game's own simulation
```

Bot: 383/384 levels solved unseen, worst peak WARY among them 89.0%. Night 39, tide 2 gets the bot hunted.

## Layout

- `game/` the game: plain static files, ES modules, no build step
- `screenshots/` four real renders, the first is the cover
- `bot/solver.mjs` the bot, `tools/verify-counts.mjs` the count check
