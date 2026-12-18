# Lantern Tide Duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/doilpok/lantern-tide-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/doilpok/lantern-tide-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

An original browser card game built for the make.fun bounty
[best-card-game-20261218-0000](https://make.fun/bounty/best-card-game-20261218-0000).

You are the Lantern Keeper of a moonlit harbour. Across three lanes of dark
water sits the Storm Keeper. Both keepers start at **20 life**. Every round
the tide rises — your energy grows from 2 toward 7 — and you spend it on
creatures and tide-spells from your hand. When you end your turn, every ready
creature surges down its lane: it fights the creature opposite, or strikes
the rival keeper if the lane is open. Sink the Storm Keeper to 0 before your
own lamp goes dark.

## How to play

- **Mouse:** click a card, then click a glowing lane. Click a lane-free spell
  twice to cast it. **End Turn** sends your lanes into battle.
- **Keyboard:** `1`–`7` select a card, `←`/`→` (or `A`/`D`) choose a lane,
  `Enter` plays the selected card (or ends the turn), `Space` ends the turn,
  `R` restarts, `M` mutes.
- The rival Storm Keeper plays by the same rules and hunts favourable trades:
  it will snipe a wounded creature with Moonfall and freeze your biggest
  attacker with an Ebbing Curse.

## The cards

Four suits, told apart by colour and glyph: **Moon ☾**, **Tide ≋**,
**Lantern ✦** and **Storm ϟ**. Eighteen original cards — Harbour Gulls,
Lantern Crabs, Moon Whales, a Dawn Lantern Bird, a Tide Leviathan and more —
with keywords that combine: **Swift** strikes at once, **Ward** shrugs off the
first hit, **Splash** pings the enemy keeper, **Pierce** spills excess damage
through, and **Mend / Surge / Draw** reward clever sequencing. Lanes matter
too: Moon cards hit harder in the Moonlit Channel, Lantern cards heal at
Lantern Reef, and Storm cards arrive tougher at the Storm Gate.

## Running it

The game is plain static files — no build step, no network requests, all art
drawn as inline SVG and all sound synthesized with WebAudio:

```sh
# any static server works, for example:
npx serve game        # then open the printed URL in desktop Chrome
```

Screenshot modes render deterministic boards: `?shot=title|play|win|lose&seed=N`.

`main.ts` (Node 22) is the make.fun hand-in program: it copies `game/` and
`screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes
`dossier.json` with the vendored `vendor/makefun-game.ts`.

## Layout

- `game/index.html` — the page shell
- `game/styles.css` — the night-harbour table and glowing cards
- `game/src/cards.js` — suits, lanes and the 18-card pool
- `game/src/engine.js` — rules, combat steps and the Storm Keeper AI
- `game/src/art.js` — original SVG card art, keepers and lighthouse
- `game/src/render.js` — board, hand, title and end screens
- `game/src/audio.js` — WebAudio bells, snaps and tide washes
- `game/src/main.js` — input, turn choreography, screenshot modes

MIT licensed. All names, creatures, art and sounds are original to this game.
