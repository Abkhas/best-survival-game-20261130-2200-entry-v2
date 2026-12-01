// GREYMAW v2 — shots.js. Staging: which moment of the one run each
// screenshot shows, and the live-play state (the game also runs
// interactively — WASD to move, E to gather, F to feed the fire, 1-9 to
// craft — the staged shots are the same sim, frozen at its moments).
import { runSim, SHOT_STATES } from './sim.js';
import { renderShot } from './render.js';
import { buildHUD } from './hud.js';

export const SHOTS = [
  { name: '01-cover.jpg', shot: 'cover' },
  { name: '02-night.jpg', shot: 'night' },
  { name: '03-ledger.jpg', shot: 'ledger' },
  { name: '04-dawn.jpg', shot: 'dawn' },
];

export function shotState(shot) {
  return SHOT_STATES[shot] || SHOT_STATES.cover;
}

// Render one shot into the page: the 3D canvas + the DOM HUD on top.
// Returns the data URL (the capture script saves it as a JPEG).
export function stageShot(sim, shot) {
  const url = renderShot(sim, shot);
  const hud = buildHUD(sim, shot);
  return { url, hud };
}

export function liveState() {
  // The live game starts at the save state: DAY 7, 20:00, at the fire.
  const sim = runSim(7);
  return { sim, day: 7, hour: 20, health: sim.final.health, hunger: sim.final.hunger, warmth: sim.final.warmth, wood: sim.final.wood, stone: sim.final.stone, berries: sim.final.berries, fireFuel: sim.final.fireFuel, fireLit: true };
}
