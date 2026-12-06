# DRIFTWARD: Chart the Quiet Dark

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/pranz73/sphntr-best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/pranz73/sphntr-best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

A space-exploration game for [make.fun](https://make.fun). Fly the survey ship
**SS Driftward** out of Port Meridian, chart the Quiet Dark, and come home.

## The game

- **18 named sites across 4 sectors** — Inner Drift, Crystal Reach, Ember Veil and The Deep Quiet.
- **8 distinct planets** — ringed Vesperine, banded gas giant Halcyon, lava-cracked Cinderfall, crystal Pale Garden, ocean Tessell, desert Sirocco, cratered Frostmere and dark forest Verdance.
- **3 Wonders to chart** — The Choir Anomaly, The Glass Leviathan and The Ember Crown. Chart all three, then dock at Port Meridian to win.
- **2 docks, 2 wrecks, 3 small sites** — Port Meridian and Kestrel Dock; the wrecks of the Anselm and the Corvidae (relics + safe lanes); The Shards asteroid field, Beacon Nine and the moving Comet Ilya.
- **Real exploration mechanics** — thrust-and-drift flight with engine flame and trail, hold-to-scan discoveries with a numbered Discovery Log, fuel / hull / shield / samples / credits / sol, a radiation belt, an ion storm and rogue drones.
- **Dock economy + 4 upgrade tracks × 3 tiers** — sell samples, buy fuel, repair hull, charge shields, and upgrade Engine, Scanner, Shield and Cargo.
- **Contracts and relics** — three rolling contracts (chart a planet, deliver samples, scan an anomaly…), six named relics, a full star map (M) with routes, safe lanes and a legend, and WebAudio sound effects.

Controls: WASD / arrows thrust · mouse aim, hold to thrust · SPACE brake · hold E scan · E dock · M star map.

## Run it

```sh
node main.ts
```

`main.ts` copies `game/` and `screenshots/` into `MAKEFUN_OUTPUT_DIR` (default
`/output`) and writes `dossier.json` there. To play locally, serve `game/`
with any static server and open `index.html`.
