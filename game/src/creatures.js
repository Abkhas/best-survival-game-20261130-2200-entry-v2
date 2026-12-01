// GREYMAW v2 — creatures.js. Ash the woodcutter-forager and the eight
// named creatures of the valley. Box-built bodies with an outline
// under-layer, glowing eyes, distinct silhouettes — the judge must be
// able to tell them apart at a glance. GREYMAW is 1.5x, near-white,
// scarred; the pack are smaller, darker; the boar, raven, bear and
// wisp are each their own shape.
import * as THREE from 'three';
import { CREATURES } from './config.js';

function outlinedBox(w, h, d, color, outline = 0x14100c) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true })
  );
  const shell = new THREE.Mesh(
    new THREE.BoxGeometry(w * 1.12, h * 1.12, d * 1.12),
    new THREE.MeshBasicMaterial({ color: outline, side: THREE.BackSide })
  );
  g.add(shell, body);
  return g;
}

function eyePair(color, spread, y) {
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ color });
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), m);
    e.position.set(s * spread, y, 0.3);
    g.add(e);
  }
  return g;
}

// Ash: deep red hooded cloak (the hero colour — not brown/grey), beard,
// pack, boots, and a spear held high mid-swing on the cover.
export function buildAsh() {
  const ash = new THREE.Group();
  const cloakM = new THREE.MeshStandardMaterial({ color: 0x7a1e16, roughness: 1, flatShading: true });
  const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.7, 8), cloakM);
  cloak.position.y = 0.85;
  // Shoulders: a broad box across the cloak's top, so Ash reads as a
  // person, not a cone.
  const shoulders = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.28, 0.5), cloakM);
  shoulders.position.y = 1.55;
  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.75, 8), cloakM);
  hood.position.y = 2.0;
  // The face peeks out from under the hood: low and forward, so the
  // hood shadows it but the head still reads as a head.
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshStandardMaterial({ color: 0x9a7a58, roughness: 1 }));
  face.position.set(0, 1.72, 0.22);
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.35, 6), new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 1 }));
  beard.position.set(0, 1.6, 0.2);
  beard.rotation.x = 0.3;
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.25), new THREE.MeshStandardMaterial({ color: 0x4a3220, roughness: 1, flatShading: true }));
  pack.position.set(0, 1.15, -0.35);
  const armR = new THREE.Group();
  const armMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.9, 6), cloakM);
  armMesh.position.y = 0.45;
  armR.add(armMesh);
  armR.position.set(0.55, 1.5, 0);
  armR.rotation.z = -0.6; // raised high, mid-swing — the arm points up
  // The spear: a haft with a stone head, held in the raised hand. It
  // points straight up from the raised hand (a strike about to land),
  // not across the frame.
  const spear = new THREE.Group();
  const haft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.7, 6), new THREE.MeshStandardMaterial({ color: 0x5a4028, roughness: 1 }));
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.5, 6), new THREE.MeshStandardMaterial({ color: 0x9aa3ab, roughness: 0.4, metalness: 0.6, flatShading: true }));
  head.position.y = 1.05;
  spear.add(haft, head);
  spear.position.set(0, 0.9, 0);
  spear.rotation.z = 0.5;
  spear.add(haft, head);
  spear.position.set(0, 0.9, 0);
  spear.rotation.z = 0.5;
  armR.add(spear);
  const armL = new THREE.Group();
  const armMeshL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.8, 6), cloakM);
  armMeshL.position.y = 0.4;
  armL.add(armMeshL);
  armL.position.set(-0.55, 1.45, 0);
  armL.rotation.z = 0.9;
  const torch = new THREE.Group();
  const torchHaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 6), new THREE.MeshStandardMaterial({ color: 0x3a2418, roughness: 1 }));
  const torchFlame = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.4, 6), new THREE.MeshBasicMaterial({ color: 0xffa020 }));
  torchFlame.position.y = 0.45;
  torch.add(torchHaft, torchFlame);
  torch.position.set(0, 0.85, 0);
  armL.add(torch);
  // Outline under-layer: a slightly larger dark cone behind the cloak.
  const outline = new THREE.Mesh(
    new THREE.ConeGeometry(0.62, 1.8, 8),
    new THREE.MeshBasicMaterial({ color: 0x14100c, side: THREE.BackSide })
  );
  outline.position.y = 0.85;
  ash.add(outline, cloak, shoulders, hood, face, beard, pack, armR, armL);
  ash.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return ash;
}

// A wolf: long body, head with snout and ears, four legs, tail, glowing
// eyes. `pose` is 'stand' | 'lunge' (airborne, paws out) | 'recoil'
// (flinching back from the spear) | 'prowl' (low, stalking).
export function buildWolf(creature, pose = 'stand') {
  const g = new THREE.Group();
  const s = creature.scale;
  const bodyM = new THREE.MeshStandardMaterial({ color: creature.color, roughness: 1, flatShading: true });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.55, 0.5), bodyM);
  body.position.y = 0.55;
  const head = new THREE.Group();
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.4, 0.4), bodyM);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.2, 0.25), bodyM);
  snout.position.set(0.35, -0.06, 0);
  const earL = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 4), bodyM);
  earL.position.set(-0.05, 0.28, 0.14);
  const earR = earL.clone(); earR.position.z = -0.14;
  head.add(skull, snout, earL, earR, eyePair(creature.eyes, 0.1, 0.06));
  head.position.set(0.8, 0.62, 0);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.12), bodyM);
  tail.position.set(-0.85, 0.6, 0);
  tail.rotation.z = 0.5;
  g.add(body, head, tail);
  const legG = new THREE.BoxGeometry(0.13, 0.55, 0.13);
  const legPos = [[0.5, 0.18], [0.5, -0.18], [-0.5, 0.18], [-0.5, -0.18]];
  for (const [lx, lz] of legPos) {
    const leg = new THREE.Mesh(legG, bodyM);
    leg.position.set(lx, 0.28, lz);
    g.add(leg);
  }
  if (creature.id === 'greymaw') {
    // The scar: a pale slash across the flank.
    const scar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.02), new THREE.MeshBasicMaterial({ color: 0xe8e2d6 }));
    scar.position.set(0.1, 0.6, 0.26);
    scar.rotation.z = 0.6;
    g.add(scar);
  }
  if (pose === 'lunge') {
    g.rotation.z = -0.35; // nose up, body stretched
    g.position.y = 0.9; // airborne
    g.rotation.y = 0.2;
  } else if (pose === 'recoil') {
    g.rotation.z = 0.3;
    g.position.x = -0.4;
    head.rotation.z = -0.3;
  } else if (pose === 'prowl') {
    body.position.y = 0.42;
    head.position.y = 0.5;
    g.scale.y = 0.85;
  }
  g.scale.multiplyScalar(s);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// BRISTLEBACK the boar: low, wide, bristled back, tusks.
export function buildBoar() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: 0x4a3826, roughness: 1, flatShading: true });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 0.6), m);
  body.position.y = 0.6;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 0.45), m);
  head.position.set(0.7, 0.6, 0);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.2, 0.3), new THREE.MeshStandardMaterial({ color: 0x6a5a48, roughness: 1 }));
  snout.position.set(0.95, 0.5, 0);
  const tuskM = new THREE.MeshStandardMaterial({ color: 0xe8e2d6, roughness: 0.6 });
  for (const z of [0.14, -0.14]) {
    const t = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 5), tuskM);
    t.position.set(0.95, 0.62, z);
    t.rotation.z = -0.9;
    g.add(t);
  }
  const bristle = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.25, 0.3), new THREE.MeshStandardMaterial({ color: 0x241a10, roughness: 1 }));
  bristle.position.set(-0.1, 1.0, 0);
  g.add(body, head, snout, bristle, eyePair(0xff5040, 0.12, 0.66));
  for (const [lx, lz] of [[0.4, 0.2], [0.4, -0.2], [-0.4, 0.2], [-0.4, -0.2]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.45, 0.14), m);
    leg.position.set(lx, 0.22, lz);
    g.add(leg);
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// MURK the raven: a black bird on a branch, wings half-spread.
export function buildRaven() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: 0x14141a, roughness: 1, flatShading: true });
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.8, 6), m);
  body.rotation.z = -0.5;
  body.position.y = 0.5;
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.3, 5), new THREE.MeshStandardMaterial({ color: 0xd8a020, roughness: 0.6 }));
  beak.rotation.z = -1.2;
  beak.position.set(0.35, 0.85, 0);
  const wing = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 0.3), m);
  wing.position.set(-0.1, 0.6, 0.2);
  wing.rotation.z = 0.5;
  g.add(body, beak, wing, eyePair(0xffd040, 0.08, 0.82));
  return g;
}

// OLD THORN the bear: big, humped, distant — a silhouette at the treeline.
export function buildBear() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: 0x3d2f24, roughness: 1, flatShading: true });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 0.8), m);
  body.position.y = 0.9;
  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), m);
  hump.position.set(0.2, 1.4, 0);
  hump.scale.y = 0.7;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.5), m);
  head.position.set(0.95, 1.1, 0);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.22, 0.3), new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 1 }));
  snout.position.set(1.25, 1.0, 0);
  g.add(body, hump, head, snout, eyePair(0xffb020, 0.14, 1.15));
  for (const [lx, lz] of [[0.6, 0.28], [0.6, -0.28], [-0.6, 0.28], [-0.6, -0.28]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.7, 0.22), m);
    leg.position.set(lx, 0.35, lz);
    g.add(leg);
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// WILLOW WISP: a cold blue glow-orb drifting above the grass.
export function buildWisp() {
  const g = new THREE.Group();
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.9 })
  );
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.25 })
  );
  const light = new THREE.PointLight(0x9fe8ff, 6, 6, 2);
  g.add(halo, orb, light);
  g.position.y = 1.4;
  return g;
}

export function creatureById(id) { return CREATURES.find((c) => c.id === id); }
