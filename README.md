# LAMPWICK — a one-room point-and-click

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/mannamemmna/makefun-pnc-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/mannamemmna/makefun-pnc-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An entry in [make.fun's point-and-click bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

The lamp room of a lighthouse at dusk, seen from inside. The light is out, the fog is coming in,
and there is a keeper who has three minutes of oil and no patience. Take the watch off the
windowsill, use it on the gull outside the glass, take the key the bird was sitting on, open the
sea chest, and turn the brass valve with the oil flask in hand. The bay lights up and a ship
answers.

One room. Five objects. One screen. No network, no libraries, no assets: every wall, stone, wave
and wrinkle is a canvas path or a gradient in `game/src/art.js`.

## Run it

```sh
node serve.ts          # serves game/ and opens http://localhost:8080
```

Any static file server works — `game/` is plain files and `game/index.html` is the entry point:

```sh
python3 -m http.server 8080 --directory game
```

## Play

- **click** a hotspot to use it; the cursor turns into a hand and the verb shows in the status bar
- **click an inventory object** to pick it up (it glows), then click a hotspot to use it on that
- **1**–**5** select an inventory slot, **Space** advances dialogue, **R** restarts, **H** toggles a hint
- wrong uses get a wry line, never a dead end

## Screenshots

`screenshots/01-cover.png` (the cover), `02-action.png`, `03-end.png`. Each is a deterministic state
of the same page, driven by `?shot=cover|action|end&seed=1` — see `shots.json`.

## Layout

```
game/index.html          the canvas, styles and nothing else
game/src/main.js         state machine, hotspots, dialogue, inventory, input, shot states
game/src/art.js          the painter: room, keeper, lamp, gull, chest, items, icons
main.ts                  the hand-in program: copies game/ and screenshots/, writes dossier.json
vendor/makefun-game.ts   make.fun's dossier builder (vendored, unmodified)
serve.ts                 a two-line static server for local play
shots.json               which query produced which screenshot
```

## Making the screenshots

```sh
node serve.ts &
CH=$(ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome | head -1)
for s in cover action end; do
  "$CH" --headless=new --window-size=1280,800 --screenshot=shot-$s.png \
    --virtual-time-budget=4000 "http://127.0.0.1:8080/index.html?shot=$s&seed=1"
done
```

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`. The game is hand-written vanilla JavaScript on a 2D canvas; the only vendored
file is make.fun's dossier builder.
