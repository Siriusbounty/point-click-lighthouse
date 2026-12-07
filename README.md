# The Last Lighthouse

A complete, original point-and-click adventure for the
[best point-and-click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).
It runs offline in a desktop browser from static files — no network request, no library,
all art drawn in code.

## The story

Elias has kept the lighthouse for forty years. Tonight the lamp goes automatic and he
goes ashore — but first, one last lighting. The player must light the lamp before dawn:
take the brass key, fetch the oil, coax a lens cloth out of Mira the ghost gull, unlock
the lamp room, clean the salt-filmed lens, fill the tank, and strike the match. Then the
beam turns, the dawn breaks, and the ships can see home.

## How to play

- **Click** an object to pick it up, talk to someone, or look closer.
- **Click an inventory item**, then click where to use it (key → door, cloth → lens,
  oil → tank, matches → burner).
- **Esc** puts an item away. The keeper and the gull remember what you have done —
  talk to them twice and the lines change.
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
  `world.js` (state, puzzle chain, inventory), `dialogue.js` (Elias and Mira),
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
