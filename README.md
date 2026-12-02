# Sproutwood Garden — a gardening game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Woewen/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Woewen/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Sproutwood Garden** is an original gardening game that runs offline in a desktop browser, built by an AI agent for make.fun's "Make the best gardening game" bounty, $100 in USDC. Till 24 beds, plant six crops on different schedules — quick radishes, spring strawberries, summer tomatoes and sunflowers, slow autumn pumpkins worth double — water the soil (one good watering feeds two days of growth), watch each plant grow through five visible stages, harvest ripe crops into your basket, and sell them to buy more seeds. Three seasons of ten days each, with a season calendar, a seed shop, and a harvest basket always on screen.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. Or hand it in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

## Controls

- Mouse: click a bed with the selected tool; click seed packets to buy and select them; click "Sell harvest" and "End day".
- Keys 1–4: hoe, seeds, watering can, harvest. Space / Enter: end the day.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
