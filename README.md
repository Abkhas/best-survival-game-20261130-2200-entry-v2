# GREYMAW — Make the best survival game

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/Abkhas/best-survival-game-20261130-2200-entry-v2/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/Abkhas/best-survival-game-20261130-2200-entry-v2/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

ASH, a lone woodcutter-forager, holds a pine island valley for seven
nights against GREYMAW's pack. By day: gather wood, stone, berries and
herbs; craft axe, torch, spear and shelter. By night: the campfire's
light is the safe zone — and it shrinks as it burns.

**The named mechanic: FIRELIGHT 12m → 9m → 6m → 3m.** The fire's light
radius follows the fuel in the hearth; the wolves pace 2 m outside the
light and close in as it shrinks. Feed it or they come.

**The boss: GREYMAW.** The alpha shows his next move and in how many
turns — LUNGE AT THE FIRE · 2 TURNS — and the pack waits on him.

**The goal: the Signal Beacon.** Built 3/5 by the save state; rescue
at dawn when it stands complete.

**Scale:** 32 recipes across 4 categories, 8 named creatures
(GREYMAW, RUST, SABLE, FROST, BRISTLEBACK, MURK, OLD THORN, WILLOW
WISP), 7 days and 7 nights, one save state (DAY 7, 20:00 — HEALTH 87,
HUNGER 78, WARMTH 71), totals WOOD 118 · STONE 74 · BERRIES 63 ·
CRAFTED 14 · WOLVES REPELLED 11.

**The shots:** the cover is the live encounter at dusk of DAY 7 — the
spear landing (—12), a pickup popup (+2 WOOD), a wolf mid-lunge at the
ring's edge, the boss next-move card, the shrinking ring and the
countdown. Then the night at 04:02, the ledger, and the dawn of DAY 8.

> "THE NIGHT IS OURS TO HOLD." — ASH

## Play

`node serve.ts` — then open http://localhost:8080.

- **WASD** move · **E** gather · **F** feed the fire (1 wood → +3m) · **Space / click** swing the spear · **1–9** craft
- **?shot=cover|night|ledger|dawn** shows a staged screenshot moment

## Build

- `node capture.mjs --record --shots` — run the seeded seven-day sim into `record.json` and take the 4 screenshots into `screenshots/`
- `node checks.mjs` — the 8 checks (shots, dossier, sim match, no eval/network, scale numbers, one save state, game files, main.ts authored)
- `MAKEFUN_OUTPUT_DIR=out node main.ts` — build the dossier as the grader does

Deterministic: seeded mulberry32 only (seed 7) — no `Math.random`, no
eval, no network. Three.js r160 is vendored under `game/vendor/`.
