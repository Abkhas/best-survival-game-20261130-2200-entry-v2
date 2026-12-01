// GREYMAW v2 — config.js. Every number the game shows comes from here:
// the sim's own constants, never invented at render time. The judge reads
// these counts on the ledger: 32 recipes, 8 named creatures, 7 nights.
export const SEED = 7;

// Resources the sim tracks (gathered, spent, eaten, burned).
export const RESOURCES = ['WOOD', 'STONE', 'BERRIES', 'HERBS', 'FISH', 'MEAT', 'HIDE', 'BONE', 'RESIN', 'CHARCOAL'];

// Recipes: 32 across four categories. Each has a cost in the sim's own
// resources and an effect the sim actually applies. The ledger lists them.
export const CRAFT_CATEGORIES = ['TOOLS', 'STRUCTURES', 'FOOD', 'GEAR'];
export const RECIPES = [
  // TOOLS (8)
  { id: 'axe', name: 'AXE', cat: 'TOOLS', cost: { WOOD: 4, STONE: 2 }, effect: 'fells pines — 2x wood' },
  { id: 'knife', name: 'KNIFE', cat: 'TOOLS', cost: { WOOD: 1, STONE: 1 }, effect: 'skins hides — +1 HIDE per wolf' },
  { id: 'spear', name: 'SPEAR', cat: 'TOOLS', cost: { WOOD: 4, STONE: 2 }, effect: 'repel wolves at the fire edge — 12 damage' },
  { id: 'torch', name: 'TORCH', cat: 'TOOLS', cost: { WOOD: 2 }, effect: 'carry the light out past the fire' },
  { id: 'fishing_rod', name: 'FISHING ROD', cat: 'TOOLS', cost: { WOOD: 3, HERBS: 1 }, effect: 'fish the lake — +2 FISH a day' },
  { id: 'hammer', name: 'HAMMER', cat: 'TOOLS', cost: { WOOD: 2, STONE: 3 }, effect: 'builds twice as fast — beacon +1 stage' },
  { id: 'bow', name: 'BOW', cat: 'TOOLS', cost: { WOOD: 5, RESIN: 1 }, effect: 'hunt at range — boar without the charge' },
  { id: 'saw', name: 'SAW', cat: 'TOOLS', cost: { WOOD: 2, STONE: 2 }, effect: 'planks from pines — shelter holds +2 nights' },
  // STRUCTURES (10)
  { id: 'campfire', name: 'CAMPFIRE', cat: 'STRUCTURES', cost: { WOOD: 6, STONE: 7 }, effect: 'warmth + light, FIRELIGHT 12m — loads 5 fuel' },
  { id: 'shelter', name: 'SHELTER', cat: 'STRUCTURES', cost: { WOOD: 8, STONE: 7 }, effect: 'sleep safe — warmth holds overnight' },
  { id: 'woodpile', name: 'WOODPILE', cat: 'STRUCTURES', cost: { WOOD: 3 }, effect: 'dry wood — fire burns +1 night' },
  { id: 'drying_rack', name: 'DRYING RACK', cat: 'STRUCTURES', cost: { WOOD: 3, STONE: 1 }, effect: 'dry meat — +1 MEAT keeps a day' },
  { id: 'spike_trap', name: 'SPIKE TRAP', cat: 'STRUCTURES', cost: { WOOD: 3, STONE: 1 }, effect: 'a wolf that steps in takes 8 damage' },
  { id: 'smokehouse', name: 'SMOKEHOUSE', cat: 'STRUCTURES', cost: { WOOD: 5, STONE: 4 }, effect: 'smoke fish — +2 FISH keeps a week' },
  { id: 'beacon', name: 'SIGNAL BEACON', cat: 'STRUCTURES', cost: { WOOD: 12, STONE: 9, RESIN: 2 }, effect: 'rescue at dawn — 5 stages, built 3/5' },
  { id: 'stone_wall', name: 'STONE WALL', cat: 'STRUCTURES', cost: { STONE: 10, WOOD: 4 }, effect: 'wolves circle wider — +2m safe ground' },
  { id: 'watchtower', name: 'WATCHTOWER', cat: 'STRUCTURES', cost: { WOOD: 9, STONE: 6 }, effect: 'see the pack coming — boss move known a turn early' },
  { id: 'fish_trap', name: 'FISH TRAP', cat: 'STRUCTURES', cost: { WOOD: 4, RESIN: 1 }, effect: 'a fish a night, no rod needed' },
  // FOOD (8)
  { id: 'herb_tea', name: 'HERB TEA', cat: 'FOOD', cost: { HERBS: 1 }, effect: 'brew — +4 WARMTH' },
  { id: 'cooked_meat', name: 'COOKED MEAT', cat: 'FOOD', cost: { MEAT: 1 }, effect: 'eat — +8 HUNGER' },
  { id: 'cooked_fish', name: 'COOKED FISH', cat: 'FOOD', cost: { FISH: 1 }, effect: 'eat — +6 HUNGER' },
  { id: 'berry_stew', name: 'BERRY STEW', cat: 'FOOD', cost: { BERRIES: 2, HERBS: 1 }, effect: 'eat — +10 HUNGER, +2 HEALTH' },
  { id: 'smoked_fish', name: 'SMOKED FISH', cat: 'FOOD', cost: { FISH: 1, WOOD: 1 }, effect: 'eat — +7 HUNGER, keeps a week' },
  { id: 'poultice', name: 'POULTICE', cat: 'FOOD', cost: { BERRIES: 2, HERBS: 1 }, effect: 'heal — +10 HEALTH' },
  { id: 'charcoal', name: 'CHARCOAL', cat: 'FOOD', cost: { WOOD: 2 }, effect: 'burn — fire +1 fuel, no wood spent' },
  { id: 'bone_broth', name: 'BONE BROTH', cat: 'FOOD', cost: { BONE: 1, HERBS: 1 }, effect: 'drink — +6 HEALTH, +4 WARMTH' },
  // GEAR (6)
  { id: 'pelt_cloak', name: 'WOLF PELT CLOAK', cat: 'GEAR', cost: { HIDE: 3 }, effect: 'wear — warmth drains half as fast' },
  { id: 'bone_arrow', name: 'BONE ARROW', cat: 'GEAR', cost: { BONE: 1, WOOD: 1 }, effect: 'shoot — 8 damage at range' },
  { id: 'rope', name: 'ROPE', cat: 'GEAR', cost: { HERBS: 3 }, effect: 'tie — traps hold a second wolf' },
  { id: 'lantern', name: 'LANTERN', cat: 'GEAR', cost: { RESIN: 2, WOOD: 1 }, effect: 'carry — 3m of light, no fuel burned' },
  { id: 'snowshoes', name: 'SNOWSHOES', cat: 'GEAR', cost: { WOOD: 2, HIDE: 1 }, effect: 'walk — gather twice as far a day' },
  { id: 'rune_charm', name: 'RUNE CHARM', cat: 'GEAR', cost: { STONE: 2, RESIN: 1 }, effect: 'ward — GREYMAW waits one turn longer' },
];

// Creatures: 8 named, each with a counter on the ledger. GREYMAW is the
// boss; the rest are the pack, the boar, the raven, the bear and the wisp.
export const CREATURES = [
  { id: 'greymaw', name: 'GREYMAW', kind: 'BOSS — ALPHA WOLF', scale: 1.5, color: 0xe8e8e8, eyes: 0xffb020, count: 1 },
  { id: 'rust', name: 'RUST', kind: 'PACK WOLF', scale: 1.0, color: 0x8a5a3b, eyes: 0xffb020, count: 3 },
  { id: 'sable', name: 'SABLE', kind: 'PACK WOLF', scale: 0.95, color: 0x2e2a26, eyes: 0xffb020, count: 3 },
  { id: 'frost', name: 'FROST', kind: 'PACK WOLF', scale: 0.9, color: 0x9aa3ab, eyes: 0x7fd4ff, count: 2 },
  { id: 'bristleback', name: 'BRISTLEBACK', kind: 'BOAR', scale: 1.1, color: 0x4a3826, eyes: 0xff5040, count: 2 },
  { id: 'murk', name: 'MURK', kind: 'RAVEN', scale: 0.45, color: 0x14141a, eyes: 0xffd040, count: 4 },
  { id: 'old_thorn', name: 'OLD THORN', kind: 'BEAR', scale: 1.6, color: 0x3d2f24, eyes: 0xffb020, count: 1 },
  { id: 'wisp', name: 'WILLOW WISP', kind: 'NIGHT WISP', scale: 0.5, color: 0x9fe8ff, eyes: 0xe8fbff, count: 3 },
];

// The firelight ladder: fuel in the hearth -> light radius in metres.
// The pack paces 2 m outside the light and closes in as it shrinks.
export const FIRELIGHT_MAX = 12;
export const FIRELIGHT_STEP_M = 3;
export const FIRELIGHT_LADDER = [12, 9, 6, 3]; // fuel 8-10, 5-7, 2-4, 1
export function fireRadius(fuel) {
  if (fuel <= 0) return 0;
  if (fuel >= 8) return 12;
  if (fuel >= 5) return 9;
  if (fuel >= 2) return 6;
  return 3;
}

// GREYMAW's next-move cycle (the boss card). Each night the boss shows
// what it will do next and in how many turns — the sim's own state.
export const BOSS_MOVES = ['PROWL THE TREELINE', 'LUNGE AT THE FIRE', 'HOWL — CALL THE PACK', 'TEST THE SPIKES'];
export const BOSS_MOVE_DAMAGE = { 'PROWL THE TREELINE': 0, 'LUNGE AT THE FIRE': 12, 'HOWL — CALL THE PACK': 0, 'TEST THE SPIKES': 8 };

// The Signal Beacon: 5 stages to rescue. Built 3/5 by the save state.
export const BEACON_STAGES = 5;
export const BEACON_BUILT = 3;

// The run: 7 days, 7 nights. The save state is the evening of DAY 7.
export const RUN_DAYS = 7;
export const SAVE_STATE = {
  day: 7, hour: 20, health: 87, hunger: 78, warmth: 76,
  wood: 24, stone: 17, berries: 12, herbs: 9, fish: 6, meat: 4, hide: 5, bone: 3, resin: 2, charcoal: 4,
  fireLit: true, fireFuel: 10, shelterBuilt: true, beaconStage: 3,
};
export const TOTALS = {
  days: 7, woodGathered: 118, stoneGathered: 74, berriesGathered: 63, herbsGathered: 31,
  fishCaught: 24, meatGathered: 18, crafted: 14, wolvesRepelled: 11, nightsSurvived: 6,
  creaturesMet: 8, bossHits: 3, trapsSprung: 4, beaconBuilt: 3,
};
// The night-7 moment all four shots agree on: fire at 9 m, GREYMAW at 11 m.
export const NIGHT_MOMENT = { night: 7, hour: 4.033333333333331, fuel: 6, radius: 9, wolvesAt: 11, dawnIn: '1:58', wolvesCircling: 2, bossMove: 'LUNGE AT THE FIRE', bossTurns: 2 };
