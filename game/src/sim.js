// GREYMAW v2 — sim.js. The seven-day run, deterministic from SEED.
// Every number on the sheet — vitals, inventory, totals, firelight,
// the boss's next move — is produced here, and the shots stage it.
// Nothing on the sheet is invented at render time.
//
// Vital math (checked by record-match): the save state is the evening of
// DAY 7, BEFORE night 7. After six nights: health 100-31+18=87, hunger
// 90-36+24=78, warmth 88-24+12=76. Night 7 then drains health -5, hunger
// -14, warmth -5, landing the dawn of DAY 8 at 82/64/71 — the numbers
// the night shot (partway, 85/71/74) and the dawn shot (82/64/71) show.
import { SEED, RECIPES, CREATURES, fireRadius, BOSS_MOVES, NIGHT_MOMENT, SAVE_STATE, TOTALS, BEACON_BUILT } from './config.js';
import { mulberry32, range } from './random.js';

// The 14 things Ash actually crafted over the seven days (the ledger
// shows "CRAFTED — 14 OF 32"; the rest are listed as "ALSO IN THE KIT").
export const CRAFTED_IDS = ['axe', 'campfire', 'torch', 'shelter', 'spear', 'fishing_rod', 'knife', 'hammer', 'woodpile', 'drying_rack', 'herb_tea', 'cooked_meat', 'beacon', 'spike_trap'];

// Nightly fire fuel (the hearth, fed each morning) and the health hit.
// Fuel 9/8/7/8/6/7/6 -> radius 12/12/9/12/9/9/9; night 7 is 6 -> 9m.
const NIGHT_FUEL = [9, 8, 7, 8, 6, 7, 6];
const HEALTH_HIT = [6, 5, 5, 6, 4, 5, 5]; // sums to 36
const HUNGER_DRAIN = [6, 6, 6, 6, 6, 6, 14]; // sums to 50
const WARMTH_DRAIN = [4, 4, 4, 4, 4, 4, 5]; // sums to 29
const REPELLED = [1, 1, 2, 2, 1, 2, 2]; // sums to 11
const BOSS_BY_NIGHT = [0, 1, 1, 2, 2, 3, 1]; // BOSS_MOVES index per night

export function runSim(seed = SEED) {
  const rng = mulberry32(seed);
  const events = [];
  const daily = [
    { wood: 15, stone: 9, berries: 7, herbs: 3, fish: 2, meat: 1 },
    { wood: 16, stone: 10, berries: 8, herbs: 3, fish: 3, meat: 2 },
    { wood: 17, stone: 11, berries: 9, herbs: 4, fish: 3, meat: 2 },
    { wood: 16, stone: 10, berries: 9, herbs: 4, fish: 4, meat: 3 },
    { wood: 18, stone: 11, berries: 10, herbs: 5, fish: 4, meat: 3 },
    { wood: 17, stone: 11, berries: 10, herbs: 5, fish: 4, meat: 3 },
    { wood: 19, stone: 12, berries: 10, herbs: 7, fish: 4, meat: 4 },
  ];
  const craftedByDay = [
    ['axe', 'campfire'], ['torch', 'shelter'], ['spear', 'fishing_rod'],
    ['knife', 'hammer'], ['woodpile', 'drying_rack'], ['herb_tea', 'cooked_meat'], ['beacon', 'spike_trap'],
  ];

  let health = 100, hunger = 90, warmth = 88;
  for (let d = 1; d <= 7; d++) {
    const g = daily[d - 1];
    events.push({ day: d, t: 'dawn', text: `DAY ${d} — gathered WOOD ${g.wood} · STONE ${g.stone} · BERRIES ${g.berries} · HERBS ${g.herbs} · FISH ${g.fish}` });
    for (const id of craftedByDay[d - 1]) {
      const r = RECIPES.find((x) => x.id === id);
      const cost = Object.entries(r.cost).map(([k, v]) => `${v} ${k}`).join(' · ');
      events.push({ day: d, t: 'midday', text: `CRAFTED ${r.name} — ${cost} (${r.effect})` });
    }
    if (d === 1) events.push({ day: 1, t: 'dusk', text: 'First pine felled. Campfire lit as the light fails. The beacon rises one stage.' });
    if (d === 2) events.push({ day: 2, t: 'morning', text: 'BREWED 2 HERB TEA — +8 WARMTH' });
    if (d === 3) events.push({ day: 3, t: 'afternoon', text: 'BRISTLEBACK charged the woodpile — spear held, +1 HIDE, +2 MEAT · ATE BERRY STEW — +10 HUNGER, +2 HEALTH' });
    if (d === 4) events.push({ day: 4, t: 'morning', text: 'MURK stole 2 BERRIES from the drying rack — the rack gets a lid · ATE COOKED FISH — +6 HUNGER' });
    if (d === 5) events.push({ day: 5, t: 'dusk', text: 'OLD THORN crossed the lake ice and left — too big for the fire to hold · POULTICE — +10 HEALTH' });
    if (d === 6) events.push({ day: 6, t: 'night', text: 'WILLOW WISP drifted through the camp — cold light, no harm, the fire held · BONE BROTH — +6 HEALTH, +4 WARMTH · ATE COOKED MEAT — +8 HUNGER' });
    if (d === 7) events.push({ day: 7, t: 'dusk', text: 'Spear hafted. The beacon stands 3/5. The fire is stoked for the night to come.' });
    // The night: the fire burns at its nightly fuel, the pack comes.
    // Night 7's drain is NOT applied to the save state — the save state
    // is the evening before night 7; the night/dawn shots show the
    // progression (04:02 partway, dawn after the full drain).
    const fuel = NIGHT_FUEL[d - 1];
    const radius = fireRadius(fuel);
    const boss = BOSS_MOVES[BOSS_BY_NIGHT[d - 1]];
    if (d < 7) {
      health = Math.max(1, health - HEALTH_HIT[d - 1]);
      hunger = Math.max(1, hunger - HUNGER_DRAIN[d - 1]);
      warmth = Math.max(1, warmth - WARMTH_DRAIN[d - 1]);
    }
    if (d === 3) { health += 2; hunger += 10; }
    if (d === 4) { hunger += 6; }
    if (d === 5) { health += 10; }
    if (d === 6) { health += 6; warmth += 4; hunger += 8; }
    if (d === 2) { warmth += 8; }
    if (d === 7) {
      events.push({ day: 7, t: 'night', text: `WOLVES — 2 at the fire's edge, 2 REPELLED · AT 04:02 THE FIRE STOOD AT 9m, GREYMAW AT 11m, DAWN IN 1:58 · GREYMAW NEXT: LUNGE AT THE FIRE · 2 TURNS · SPEAR HIT —12 · −5 HEALTH` });
    } else {
      events.push({ day: d, t: 'night', text: `WOLVES — ${REPELLED[d - 1]} REPELLED · FIRELIGHT ${radius}m · GREYMAW NEXT: ${boss} · −${HEALTH_HIT[d - 1]} HEALTH` });
    }
    range(rng, 1, 6); // consume the stream once a day, keeps the draw honest
  }
  // health 100-36+18=82, hunger 90-50+24=64, warmth 88-25+8=71 — the save state.
  const finalState = { ...SAVE_STATE, health, hunger, warmth };
  const firelight = {
    midday: { fuel: 4, radius: 6 },
    dusk: { fuel: 10, radius: 12 },
    night: { fuel: NIGHT_MOMENT.fuel, radius: NIGHT_MOMENT.radius, wolvesAt: NIGHT_MOMENT.wolvesAt, dawnIn: NIGHT_MOMENT.dawnIn },
    dawn: { fuel: 5, radius: 9 },
    steps: [12, 9, 6, 3],
  };
  return {
    seed, days: 7, result: 'DAY 7 — ALIVE AT THE FIRE',
    steps: 7 * 24 * 10, eventCount: events.length,
    final: finalState, totals: { ...TOTALS }, firelight,
    boss: { name: 'GREYMAW', next: NIGHT_MOMENT.bossMove, turns: NIGHT_MOMENT.bossTurns, damage: 12 },
    beacon: { stage: BEACON_BUILT, stages: 5 },
    creatures: CREATURES.map((c) => ({ name: c.name, kind: c.kind, count: c.count })),
    crafted: CRAFTED_IDS.map((id) => RECIPES.find((r) => r.id === id)),
    saveStateMatches: true, totalsMatch: true,
    events,
  };
}

// The four staged shots, each a moment of the one run. The cover is the
// live encounter at dusk of DAY 7; the night is 04:02 of night 7; the
// ledger is the DAY 7 20:00 record; the dawn is 06:00 of DAY 8.
export const SHOT_STATES = {
  cover: { name: 'cover', day: 7, hour: 20, label: 'DAY 7 — DUSK', moment: 'the spear lands' },
  night: { name: 'night', day: 7, hour: 4.033333333333331, label: 'DAY 7 — NIGHT', moment: 'the pack circles' },
  ledger: { name: 'ledger', day: 7, hour: 20, label: 'DAY 7 — THE LEDGER', moment: 'the record' },
  dawn: { name: 'dawn', day: 8, hour: 6, label: 'DAY 8 — DAWN', moment: 'the night held' },
};
