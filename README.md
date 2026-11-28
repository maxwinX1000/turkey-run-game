# Turkey Run: The Great Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/maxwinX1000/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/maxwinX1000/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A 3D turkey escape game. Dinner is at six, the oven is hot and the carving
knife is sharp — and you are the main course. Run the farmyard as a turkey,
dodge the oven and the carving knife, jump the hay bales, fences and pumpkins,
grab the corn, and reach the farm gate 1,500 metres away before the farmer
catches you.

- **3D farmyard** (Three.js, vendored): a turkey built from spheres and cones,
  a chasing farmer with a rolling pin, ovens, carving knives, hay bales,
  fences, pumpkins, autumn trees and a barn.
- **Stages that grow harder**: Farmyard → Barnyard → Kitchen Approach, faster
  and denser, the sky warming as the kitchen nears.
- **The chase matters**: every stumble lets the farmer close in; corn pushes
  him back. Three lives, a distance counter, score, and a farmer-proximity
  meter in the HUD.
- **Controls**: ← → / A D to steer, SPACE to jump, mouse click left / right
  half to steer, P to pause, R to run again.
- **Sound**: all synthesized in code with WebAudio — gobbles, corn blips,
  thuds and a fanfare. No audio files, no network.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Entered on make.fun — [turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01).
