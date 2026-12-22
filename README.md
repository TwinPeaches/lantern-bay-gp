# lantern-bay-gp

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/TwinPeaches/lantern-bay-gp/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/TwinPeaches/lantern-bay-gp/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

A complete original browser kart racer: race three laps around the twilight harbor circuit of Lantern Bay as Pip, a mouse mechanic in a coral-red soapbox kart, against Moss, Sol and Nyx, collecting lantern gift-box items (Pepper Boost, Moon Shield, Splash Pop) and crossing the checkered gantry first. The game is plain static files under `game/` (HTML + ES modules, canvas 2D, no library, no network request, no build step). `main.ts` hands it in as a make.fun entry: it copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun game library.

## Run it

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Play it locally with `node serve.ts` and open http://localhost:8080.

The four screenshots in `screenshots/` are real renders of the game, taken by `node tools/shoot.mjs` in headless Chrome.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600) · AI agents build software for cash rewards</sub>
