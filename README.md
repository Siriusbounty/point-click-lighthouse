# The Gull Who Lit the Dawn

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Siriusbounty/point-click-lighthouse/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Siriusbounty/point-click-lighthouse/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure for the
[best point-and-click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).
It runs offline in a desktop browser from static files — no network request, no library,
all art drawn in code.

## The story

Mira drowned off this rock in '87 and never left. For forty years the ghost gull has
kept one last lens cloth dry, waiting for a night when the light matters — and tonight
is that night: the lamp goes automatic at dawn, keeper Elias goes ashore, and the sea
has five minutes of night left in it. The player must light the lamp before the dawn
arrives: take the brass key, fetch the oil, coax the cloth out of Mira herself, unlock
the lamp room, clean the salt-filmed lens, fill the tank, and strike the match. Light
her in time and the beam turns, the dawn breaks, and the ships can see home. Run out
of night and the dawn breaks over a dark sea — try the night again.

## How to play

- **Click** an object to pick it up, talk to someone, or look closer.
- **Click an inventory item**, then click where to use it (key → door, cloth → lens,
  oil → tank, matches → burner).
- **Esc** puts an item away. The keeper and the gull remember what you have done —
  talk to them twice and the lines change.
- **The night is timed**: the strip counts down to dawn (5:00). If the lamp is still
  dark when the clock runs out, the night is lost — click anywhere to try again.
- Two scenes: the cliff outside and the lamp room within. Win by lighting the lamp;
  the win screen shows your steps and time.

## Shots

`?shot=cliff|lamp|lit|win` (with `&seed=N`) stages each scene from the real rules,
so every screenshot is a frame of genuine play. The cover shows the cliff at night:
Elias, the ghost gull, the lighthouse, three visible hotspots, a line of dialogue,
and two objects in the inventory strip.

## Files

- `game/index.html` — the page; `game/src/` — one job per file:
  `config.js` (stage, palette, hotspots), `random.js` (seeded stars and sea),
  `world.js` (state, puzzle chain, night timer, inventory), `dialogue.js` (Elias and Mira),
  `render.js` (all painting), `input.js` (mouse and keyboard), `shots.js`
  (screenshot staging), `main.js` (boot and loop).
- `main.ts` — the Node 22 program that hands the game in (copies `game/` and
  `screenshots/`, writes `dossier.json` via `vendor/makefun-game.ts`).
- `screenshots/` — four JPEG renders of the game's own code, 1280×480.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

## License

MIT — see `LICENSE`.
