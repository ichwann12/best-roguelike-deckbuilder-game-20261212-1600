# 🌿 Brass Bloom — The Clockwork Conservatory

[![Competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![Rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ichwann12/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![Reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ichwann12/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder in the browser. The Clockwork Conservatory has
grown teeth: draft living cards, gather brass relics, read every clockwork
weed's intent, and prune your way up twelve branching floors to face
**The Verdigris Heart**.

## Play

Serve the `game/` folder with any static server and open it in a desktop browser:

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

No build step, no network requests, no dependencies — every script, style and
piece of art ships inside `game/`. Art is procedural SVG; sound is a tiny
WebAudio synth.

## The game

- **Turn-based card combat** — 3 Energy, draw 5, Block, and a hand you can
  play by mouse or keyboard (`1–9` select, `←→` target, `Enter` play, `E` end turn).
- **Enemies with readable intents** — attack, defend, buff, debuff and heal
  badges show the next move before it lands, so every turn is a plan.
- **Statuses that combine** — Blight ticks, Vulnerable amplifies, Weak dulls,
  Strength/Dexterity/Thorns/Regen powers stack into builds.
- **A branching map** — 11 floors of battles, elites, shops, rest sites,
  strange-grove events and seed caches, ending at the boss.
- **Drafting** — 34 cards across common/uncommon/rare, upgrades at rest sites,
  card removal at the shop, 12 relics, and tonics.
- **Meta-progression** — finished runs compost into a permanent starting relic.

## Layout

- `game/index.html` — the page; `game/styles.css` — verdigris & brass theme
- `game/src/cards.js` — card, relic and tonic libraries (pure data)
- `game/src/enemies.js` — clockwork weeds and their intent cycles
- `game/src/engine.js` — run state, map generation, combat, rewards
- `game/src/art.js` — procedural SVG gardener, enemies and card scenes
- `game/src/render.js` — every screen as markup
- `game/src/audio.js` — WebAudio plucks, thuds and chimes
- `game/src/main.js` — boot, input, screen flow (plus seeded `?scene=` demos)
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` via `vendor/makefun-game.ts`

## License

MIT — see `LICENSE`.
