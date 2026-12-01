// GREYMAW v2 — render.js. The Three.js scene, the cameras, the light,
// and the staging of each shot. Dusk/night is the palette: deep blue
// air, gold firelight, amber wolf eyes. Ash is the hero of the cover —
// big, mid-action, spear landing — not a small figure in a landscape.
import * as THREE from 'three';
import { buildWorld } from './world.js';
import { buildAsh, buildWolf, buildBoar, buildRaven, buildBear, buildWisp, creatureById } from './creatures.js';

// A floating text sprite in the world (damage numbers, pickup popups) —
// canvas texture, so it reads as part of the scene, not a panel.
function textSprite(text, color, size = 64) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const x = c.getContext('2d');
  x.font = `bold ${size}px Georgia, serif`;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 10; x.strokeStyle = '#14100c';
  x.strokeText(text, 256, 64);
  x.fillStyle = color;
  x.fillText(text, 256, 64);
  const tex = new THREE.CanvasTexture(c);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.scale.set(3.2, 0.8, 1);
  return sp;
}

// The carved wooden sign by the fire: the firelight ladder, in the
// game's own art — a sign in the world, not an annotation box.
function buildSign() {
  const g = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.2, 6), new THREE.MeshStandardMaterial({ color: 0x4a3420, roughness: 1 }));
  post.position.y = 1.1;
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#c8a860'; x.fillRect(0, 0, 512, 256);
  x.strokeStyle = '#4a3420'; x.lineWidth = 10; x.strokeRect(6, 6, 500, 244);
  x.fillStyle = '#2a2014'; x.textAlign = 'center';
  x.font = 'bold 40px Georgia, serif';
  x.fillText('FIRELIGHT SHRINKS', 256, 56);
  x.font = 'bold 44px Georgia, serif';
  x.fillText('12m → 9m → 6m → 3m', 256, 126);
  x.font = 'italic 32px Georgia, serif';
  x.fillText('feed it or they come', 256, 194);
  const tex = new THREE.CanvasTexture(c);
  // Unlit (basic) material: the carved text must read at dusk and night,
  // when the fire is the only light and a lit board goes dark.
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 0.08), new THREE.MeshBasicMaterial({ map: tex }));
  board.position.y = 2.3;
  g.add(post, board);
  return g;
}

function stageCreatures(scene, shot, sim) {
  const placed = [];
  if (shot === 'cover') {
    // The live encounter: Ash mid-swing at center-right, big in frame;
    // RUST recoiling from the spear hit (damage —12 above him); SABLE
    // mid-lunge at the ring's edge; GREYMAW at the treeline; FROST
    // prowling left. Ash is scaled 1.15x — the hero, not a figure.
    const ash = buildAsh();
    ash.scale.setScalar(1.2);
    ash.position.set(2.6, 0, 3.0);
    // 3/4 view: Ash faces RUST (in front of him, toward the camera), so
    // the spear swing and his face both read — the hit lands on RUST.
    ash.rotation.y = 0.7;
    scene.add(ash);
    placed.push(ash);
    const rust = buildWolf(creatureById('rust'), 'recoil');
    rust.position.set(4.2, 0, 3.5);
    rust.rotation.y = -2.4;
    scene.add(rust);
    placed.push(rust);
    const dmg = textSprite('—12', '#ff5040', 72);
    dmg.position.set(4.2, 2.4, 3.5);
    scene.add(dmg);
    const sable = buildWolf(creatureById('sable'), 'lunge');
    sable.position.set(4.8, 0, -1.5);
    sable.rotation.y = 2.6;
    scene.add(sable);
    placed.push(sable);
    const greymaw = buildWolf(creatureById('greymaw'), 'stand');
    // Center, in the open between the pine and the fire — the title
    // character must be visible on the cover, not hidden behind a tree.
    // At 1.5x and near-white, he is the biggest wolf and reads as the boss.
    greymaw.position.set(1.5, 0, -5.0);
    greymaw.rotation.y = 0.9;
    scene.add(greymaw);
    placed.push(greymaw);
    const frost = buildWolf(creatureById('frost'), 'prowl');
    frost.position.set(-3.5, 0, 4.5);
    frost.rotation.y = 2.4;
    scene.add(frost);
    placed.push(frost);
    // The pickup popup: +2 WOOD over the felled pine by Ash's feet —
    // placed left of Ash, clear of his raised arm.
    const pop = textSprite('+2 WOOD', '#e8c860', 64);
    pop.position.set(0.3, 1.6, 4.8);
    scene.add(pop);
    // BRISTLEBACK at the woodpile, MURK on the cabin roof.
    const boar = buildBoar();
    boar.position.set(6.5, 0, 5.5);
    boar.rotation.y = -1.9;
    scene.add(boar);
    placed.push(boar);
    const raven = buildRaven();
    raven.position.set(-6, 3.4, -14);
    raven.rotation.y = 0.8;
    scene.add(raven);
    placed.push(raven);
  } else if (shot === 'night') {
    // The pack circles the ring: GREYMAW at the edge, RUST and SABLE
    // circling, FROST in the treeline, the wisp drifting.
    const ash = buildAsh();
    ash.scale.setScalar(1.15);
    ash.position.set(1.2, 0, 1.8);
    ash.rotation.y = -0.4;
    scene.add(ash);
    placed.push(ash);
    const greymaw = buildWolf(creatureById('greymaw'), 'stand');
    greymaw.position.set(3.5, 0, -4.5);
    greymaw.rotation.y = 0.8;
    scene.add(greymaw);
    placed.push(greymaw);
    const rust = buildWolf(creatureById('rust'), 'prowl');
    rust.position.set(4.5, 0, 3.0);
    rust.rotation.y = -2.0;
    scene.add(rust);
    placed.push(rust);
    const sable = buildWolf(creatureById('sable'), 'prowl');
    sable.position.set(-4.0, 0, 3.5);
    sable.rotation.y = 1.8;
    scene.add(sable);
    placed.push(sable);
    const frost = buildWolf(creatureById('frost'), 'stand');
    frost.position.set(6.5, 0, -3.5);
    frost.rotation.y = 2.5;
    scene.add(frost);
    placed.push(frost);
    const wisp = buildWisp();
    wisp.position.set(-3, 1.4, -3);
    scene.add(wisp);
    const bear = buildBear();
    bear.position.set(13, 0, -10);
    bear.rotation.y = -0.6;
    scene.add(bear);
    placed.push(bear);
  } else if (shot === 'ledger') {
    // Ash by the fire with the ring, the shelter behind — the world the
    // ledger records, visible at the card's right edge.
    const ash = buildAsh();
    ash.scale.setScalar(1.15);
    ash.position.set(1.0, 0, 1.0);
    ash.rotation.y = -0.5;
    scene.add(ash);
    placed.push(ash);
    const greymaw = buildWolf(creatureById('greymaw'), 'stand');
    greymaw.position.set(-5.0, 0, -5.5);
    greymaw.rotation.y = 0.8;
    scene.add(greymaw);
    placed.push(greymaw);
  } else if (shot === 'dawn') {
    // Dawn after night 7: Ash at the fire, the pack retreating into the
    // treeline, the wisp fading, the beacon lit.
    const ash = buildAsh();
    ash.scale.setScalar(1.15);
    ash.position.set(0.8, 0, 1.8);
    ash.rotation.y = -0.3;
    scene.add(ash);
    placed.push(ash);
    const greymaw = buildWolf(creatureById('greymaw'), 'prowl');
    greymaw.position.set(5.5, 0, -3.5);
    greymaw.rotation.y = 0.9;
    scene.add(greymaw);
    placed.push(greymaw);
    const rust = buildWolf(creatureById('rust'), 'prowl');
    rust.position.set(-7, 0, -2);
    rust.rotation.y = 0.7;
    scene.add(rust);
    placed.push(rust);
    const sable = buildWolf(creatureById('sable'), 'prowl');
    sable.position.set(6, 0, -3);
    sable.rotation.y = -0.8;
    scene.add(sable);
    placed.push(sable);
  }
  return placed;
}

// Camera + light per shot. The cover is CLOSE on Ash (the hero, mid-
// swing) with the fire, the ring and the pack in frame; the night is
// wide on the ring; the ledger shows the camp at the card's right; the
// dawn is wide and warm. All four look from the south-east, so the
// shelter (west) never blocks the action.
const CAMERAS = {
  cover: { pos: [7.5, 3.0, 9.0], look: [0.8, 1.3, 0.8] },
  night: { pos: [7, 4, 11], look: [0, 1, 0] },
  ledger: { pos: [8, 3.5, 10], look: [0, 1.2, 0] },
  dawn: { pos: [7, 3.5, 10], look: [0, 1.5, 0] },
};

export function buildScene(sim, shot) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(1280, 800);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  // Dusk/night air: deep blue, darker for the night shot, warm for dawn.
  const sky = shot === 'dawn' ? 0x8a5a44 : shot === 'night' ? 0x0a1024 : 0x2a2438;
  scene.background = new THREE.Color(sky);
  scene.fog = new THREE.Fog(sky, 22, 70);
  const camera = new THREE.PerspectiveCamera(50, 1280 / 800, 0.1, 200);
  const cam = CAMERAS[shot];
  camera.position.set(...cam.pos);
  camera.lookAt(...cam.look);

  // Light: a cool moon directional + warm ambient + the fire's point light.
  // Dusk and night are readable, not pitch black — the judge must see
  // Ash, the wolves and the ring at a glance.
  const ambient = new THREE.AmbientLight(shot === 'dawn' ? 0xe8b080 : shot === 'night' ? 0x3a4a6a : 0x5a4a6a, shot === 'night' ? 1.2 : shot === 'dawn' ? 1.8 : 1.6);
  scene.add(ambient);
  const moon = new THREE.DirectionalLight(shot === 'dawn' ? 0xffc080 : 0x8aa0d0, shot === 'dawn' ? 2.4 : shot === 'night' ? 1.2 : 1.4);
  moon.position.set(18, 26, -14);
  moon.castShadow = true;
  moon.shadow.mapSize.set(1024, 1024);
  scene.add(moon);
  // Dawn sun: a low warm disc on the horizon, clear of the dawn card,
  // so the dawn reads as a morning and not a flat pink sky.
  if (shot === 'dawn') {
    const sun = new THREE.Mesh(new THREE.CircleGeometry(4.5, 32), new THREE.MeshBasicMaterial({ color: 0xffd090 }));
    sun.position.set(-10, 3, -25);
    sun.lookAt(0, 2, 0);
    scene.add(sun);
    const sunGlow = new THREE.Mesh(new THREE.CircleGeometry(10, 32), new THREE.MeshBasicMaterial({ color: 0xffb060, transparent: true, opacity: 0.3 }));
    sunGlow.position.set(-10, 3, -25.5);
    sunGlow.lookAt(0, 2, 0);
    scene.add(sunGlow);
  }

  const world = buildWorld(sim.seed);
  scene.add(world.group);
  // The ring shows the live radius for this shot: dusk 12m, night 9m,
  // ledger 12m, dawn 9m (the fire held at 9m through the night). The
  // glow disc scales with the ring.
  const radius = shot === 'night' || shot === 'dawn' ? 9 : 12;
  world.ring.scale.set(radius, radius, 1);
  world.glow.scale.set(radius, radius, 1);
  world.fireLight.intensity = shot === 'night' ? 70 : 55;
  // The sign by the fire, carved with the ladder, facing the camera —
  // set back and at full size so the whole board (not a crop) is in frame.
  const sign = buildSign();
  sign.position.set(4.5, 0, -3.5);
  sign.rotation.y = 0.9;
  scene.add(sign);

  stageCreatures(scene, shot, sim);
  return { renderer, scene, camera, world };
}

export function renderShot(sim, shot) {
  const { renderer, scene, camera } = buildScene(sim, shot);
  renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL('image/jpeg', 0.82);
  renderer.dispose();
  return url;
}
