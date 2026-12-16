# Night Market Bakery — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/jonjet155/night-market-bakery-spot-difference/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/jonjet155/night-market-bakery-spot-difference/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

A walk down a glowing night-market street, one stall at a time. Each stall
shows two near-identical pictures side by side — a bakery, a coffee stall,
fruit, satay, toys, flowers, noodles, candy, books, ice cream, spices, and
finally the Midnight Bakery. Somewhere in each pair, a few things have
sneakily changed: a loaf vanished, the cat moved, a bulb went dark, the
chalk price crept up. Click every change before the clock runs out.

## How to play

- Click a difference in **either** picture. A green ring marks it on both.
- A wrong click shakes the stall, costs 25 points and 5 seconds.
- Each level allows **3 hints** (button or `H` key); a hint pulses on one
  unfound difference and costs 50 points.
- Finish fast for a time bonus. Earn 1–3 stars per stall from your
  mistakes and hints, unlock the next stall, and chase a perfect 36 stars.
- Keys: `H` hint, `P` pause, `M` market map, `Esc` close overlay.
- Progress, stars and best scores are saved in your browser.

## Features

- 12 hand-drawn vector stalls, 72 differences in total, rising difficulty
  from big awning swaps to one dark bulb and a missing star.
- Campaign map of the market street with locks, stars and a glowing
  next stall.
- Countdown pressure (the timer turns red under 30 seconds), score,
  streaks, particles, chimes, pause, mute and a results screen.
- No build step, no network, no assets: plain canvas and WebAudio.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
node tools/selftest.mjs
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/src/levels.js` — the twelve stalls and every difference
- `game/src/scene.js` — paints one stall panel, base or mutated
- `game/src/goods.js` — little vector goods for each shelf
- `game/src/render.js` — play screen, campaign map, result, pause
- `game/src/main.js` — state machine, clicks, timer, scoring flow
- `game/src/input.js`, `audio.js`, `storage.js`, `score.js`, `shots.js`

MIT licensed. Original art, names and code.
