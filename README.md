# tideglass-tactics

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/libarry2290-droid/tideglass-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/libarry2290-droid/tideglass-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

An offline naval tactics game. Shift currents, mark targets and drag rival ships into locked barrages across three sea charts.

## Play offline

Press H to restart on Storm difficulty. Every enemy gains two hull points, an extra Kraken joins the battle and only one manual rotation is available. Press H again for Calm.

Open game/index.html in Chrome or Edge. Press ? for the field guide. Cycle charts with N and restart with R. No dependencies, account or network needed.

Press B to brace instead of firing. A braced ship holds its position against currents and absorbs two damage per incoming shot. The fleet panel predicts the net hull change after all orders. Press Z to undo before ending a turn with Space.

Move each ship at most once before firing. Drift resolves against the positions at turn end. Then surviving enemies fire at the tiles they locked, including any other enemies standing there. Ports heal survivors before the next wave of orders. Win by sinking the hostile fleet in nine turns.

To build the local competition dossier, set MAKEFUN_OUTPUT_DIR to a fresh directory and run node main.ts with Node 22.18 or later.

## Gameplay

![A marked Fang caught in a finishing ram](screenshots/2-flare.jpg)
