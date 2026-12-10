# Neon Reef Pinball

[![make.fun competition](https://make.fun/badge/best-pinball-game-20261208-1600.svg)](https://make.fun/c/best-pinball-game-20261208-1600)
[![rank](https://make.fun/badge/best-pinball-game-20261208-1600/j20001121-ship-it/neon-reef-pinball/rank.svg)](https://make.fun/c/best-pinball-game-20261208-1600)
[![reward](https://make.fun/badge/best-pinball-game-20261208-1600/j20001121-ship-it/neon-reef-pinball/reward.svg)](https://make.fun/c/best-pinball-game-20261208-1600)

Neon Reef Pinball is an original, offline browser pinball game built for the
[make.fun best pinball game competition](https://make.fun/c/best-pinball-game-20261208-1600).
Light the four REEF lanes to raise the scoring multiplier, complete the six
CORAL! targets to start multiball, and alternate the Reef and Tide ramps to
build a combo.

## Play

Serve the `game/` directory with any static HTTP server, then open it in a
desktop browser. For example:

```sh
python3 -m http.server 8080 --directory game
```

Then visit `http://localhost:8080`.

## Controls

- `Z`, `A`, or Left Arrow: left flipper
- `/`, `D`, or Right Arrow: right flipper
- Hold and release Space or Down Arrow: charge and launch
- Mouse or touch: press either side of the table for its flipper; hold the
  Launch button to charge
- `P`: pause
- `M`: toggle sound
- `Enter`: start or play again

## Features

- Three balls, a one-time ball save, skill-shot launch bonus, and game-over
  settlement with restart
- Two elevated scoring ramps with alternating-ramp combos
- Three animated bumpers, slingshots, rollover lanes, and six target lights
- Multiplier progression and CORAL! multiball
- Canvas-rendered neon reef artwork and Web Audio sound effects
- No network requests or external assets while playing

## License

MIT. See [LICENSE](LICENSE).
