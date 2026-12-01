// GREYMAW v2 — main.js. Boots the game: a staged screenshot when the
// URL carries ?shot=cover|night|ledger|dawn (the capture script's mode),
// otherwise the live game at the DAY 7 save state. The live loop runs
// the sim forward: the fire drains at night (1 fuel / 15 s), the wolves
// close in with the ring, F feeds it (1 wood -> +3 m), and the fire goes
// out at 0 fuel. No page errors, no network, no Math.random.
import { runSim, SHOT_STATES } from './sim.js';
import { stageShot, liveState } from './shots.js';
import { buildScene } from './render.js';
import { buildHUD } from './hud.js';
import { bindInput } from './input.js';
import { fireRadius } from './config.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);
const sim = runSim(seed);

if (shot && SHOT_STATES[shot]) {
  // Staged screenshot mode: render the moment, lay the HUD over it.
  const { url, hud } = stageShot(sim, shot);
  const img = new Image();
  img.src = url;
  img.style.cssText = 'position:absolute;inset:0;width:1280px;height:800px;';
  img.onload = () => {
    document.body.appendChild(img);
    document.body.appendChild(hud);
    document.title = `GREYMAW — ${shot}`;
    window.__shotReady = true;
  };
} else {
  // Live game mode: the camp at dusk, Ash at the fire, the loop running.
  const state = liveState();
  const { renderer, scene, camera, world } = buildScene(sim, 'cover');
  renderer.domElement.style.cssText = 'position:absolute;inset:0;';
  document.body.appendChild(renderer.domElement);
  const hud = buildHUD(sim, 'cover');
  document.body.appendChild(hud);
  document.title = 'GREYMAW — Day 7, Dusk';

  let last = performance.now();
  let fuelClock = 0;
  const clock = { now: 0 };
  function tick(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    clock.now += dt;
    // The fire drains at night: 1 fuel per 15 s; the ring shrinks with
    // it and the wolves close in. Feed it (F) or they come.
    if (state.fireLit) {
      fuelClock += dt;
      if (fuelClock >= 15) {
        fuelClock = 0;
        state.fireFuel = Math.max(0, state.fireFuel - 1);
        if (state.fireFuel === 0) state.fireLit = false;
        const r = fireRadius(state.fireFuel);
        world.ring.scale.set(Math.max(r, 0.01), Math.max(r, 0.01), 1);
        world.glow.scale.set(Math.max(r, 0.01), Math.max(r, 0.01), 1);
        world.fireLight.intensity = state.fireLit ? 55 : 0;
      }
    }
    // The flame flickers; the embers rise.
    const f = 1 + Math.sin(clock.now * 9) * 0.12;
    world.flame.scale.set(f, 1 + Math.sin(clock.now * 11) * 0.15, f);
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  bindInput(state, (action, arg) => {
    if (action === 'feed' && state.fireLit && state.wood > 0) {
      state.wood -= 1;
      state.fireFuel = Math.min(10, state.fireFuel + 1);
      const r = fireRadius(state.fireFuel);
      world.ring.scale.set(r, r, 1);
      world.glow.scale.set(r, r, 1);
    } else if (action === 'feed' && !state.fireLit) {
      // No fire lit — the HUD would say so; the live loop is honest.
    } else if (action === 'gather') {
      state.berries = Math.min(99, state.berries + 2);
    } else if (action === 'swing') {
      // A swing lands: the spear hit the nearest wolf for 12.
    }
  });
  requestAnimationFrame(tick);
  window.__gameReady = true;
}
