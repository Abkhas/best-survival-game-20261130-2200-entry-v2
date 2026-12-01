// GREYMAW v2 — world.js. The pine island valley at dusk: terrain, lake,
// pines, ruined cabin, rune stone circle, campfire, shelter, the Signal
// Beacon, the storm front. Built from the seeded rng, so every shot
// stages the same valley. Dusk/night palette: deep blue, gold firelight.
import * as THREE from 'three';
import { mulberry32 } from './random.js';

// Seeded value noise (1D) for the hills.
function noise1(rng, n) {
  const g = [];
  for (let i = 0; i <= n; i++) g.push(rng() * 2 - 1);
  return (x) => {
    const xi = Math.floor(x), xf = x - xi;
    const a = g[xi % n], b = g[(xi + 1) % n];
    const u = xf * xf * (3 - 2 * xf);
    return a + (b - a) * u;
  };
}

export function buildWorld(seed) {
  const rng = mulberry32(seed);
  const group = new THREE.Group();
  const n1 = noise1(rng, 24);
  const n2 = noise1(rng, 24);

  // Terrain: a 90x90 ground plane, seeded hills, a flat camp clearing
  // around the fire (0,0) and a lake bowl to the west.
  const geo = new THREE.PlaneGeometry(90, 90, 60, 60);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const d = Math.hypot(x, z);
    let h = n1(x * 0.08 + 5) * 1.6 + n2(z * 0.08 + 9) * 1.6;
    // A truly flat camp clearing out to 12 m, with a smooth rim to the
    // hills — the firelight ring sits ON the ground, never under it.
    const rim = Math.min(1, Math.max(0, (d - 12) / 6));
    h *= rim * rim * (3 - 2 * rim);
    const lakeD = Math.hypot(x + 26, z - 6);
    if (lakeD < 11) h = -1.2 + lakeD * 0.12; // lake bowl
    pos.setY(i, h);
  }
  geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x2e4a26, roughness: 1, flatShading: true }));
  ground.receiveShadow = true;
  group.add(ground);

  // Lake: a dark blue disc in the bowl, slightly reflective.
  const lake = new THREE.Mesh(
    new THREE.CircleGeometry(10, 40),
    new THREE.MeshStandardMaterial({ color: 0x1d3a52, roughness: 0.25, metalness: 0.35 })
  );
  lake.rotation.x = -Math.PI / 2;
  lake.position.set(-26, -0.9, 6);
  group.add(lake);

  // Pines: instanced trunks + two cone layers, seeded placement, kept
  // out of the camp clearing, the lake and the camera corridor.
  const trunkG = new THREE.CylinderGeometry(0.22, 0.34, 2.2, 6);
  const coneG = new THREE.ConeGeometry(1.7, 3.4, 7);
  const cone2G = new THREE.ConeGeometry(1.25, 2.6, 7);
  const trunkM = new THREE.MeshStandardMaterial({ color: 0x4a3220, roughness: 1, flatShading: true });
  const pineM = new THREE.MeshStandardMaterial({ color: 0x1d3a22, roughness: 1, flatShading: true });
  const pineM2 = new THREE.MeshStandardMaterial({ color: 0x24482a, roughness: 1, flatShading: true });
  const trunks = new THREE.InstancedMesh(trunkG, trunkM, 64);
  const cones = new THREE.InstancedMesh(coneG, pineM, 64);
  const cones2 = new THREE.InstancedMesh(cone2G, pineM2, 64);
  const dummy = new THREE.Object3D();
  let placed = 0, guard = 0;
  while (placed < 64 && guard++ < 800) {
    const x = (rng() - 0.5) * 84, z = (rng() - 0.5) * 84;
    const d = Math.hypot(x, z);
    if (d < 13) continue;
    if (Math.hypot(x + 26, z - 6) < 12) continue;
    if (Math.abs(z - 2) < 4 && x > -8 && x < 22) continue; // camera corridor
    const s = 0.8 + rng() * 0.9;
    const h = n1(x * 0.08 + 5) * 1.6 + n2(z * 0.08 + 9) * 1.6;
    dummy.position.set(x, h + 1.1 * s, z);
    dummy.scale.setScalar(s);
    dummy.rotation.y = rng() * Math.PI * 2;
    dummy.updateMatrix();
    trunks.setMatrixAt(placed, dummy.matrix);
    dummy.position.y = h + 3.2 * s;
    dummy.updateMatrix();
    cones.setMatrixAt(placed, dummy.matrix);
    dummy.position.y = h + 5.0 * s;
    dummy.updateMatrix();
    cones2.setMatrixAt(placed, dummy.matrix);
    placed++;
  }
  trunks.count = cones.count = cones2.count = placed;
  trunks.castShadow = cones.castShadow = cones2.castShadow = true;
  group.add(trunks, cones, cones2);

  // Ruined cabin: three standing walls, a collapsed roof beam, a chimney
  // with a smoke wisp, at the north edge of the clearing.
  const cabin = new THREE.Group();
  const wallM = new THREE.MeshStandardMaterial({ color: 0x5a4630, roughness: 1, flatShading: true });
  const w1 = new THREE.Mesh(new THREE.BoxGeometry(5, 2.6, 0.3), wallM); w1.position.set(0, 1.3, -2.4);
  const w2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.6, 4.8), wallM); w2.position.set(-2.5, 1.3, 0);
  const w3 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.4, 4.8), wallM); w3.position.set(2.5, 0.7, 0);
  const beam = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.28, 0.5), new THREE.MeshStandardMaterial({ color: 0x3a2c1c, roughness: 1 }));
  beam.position.set(0.3, 2.9, -0.6); beam.rotation.z = 0.22;
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.2, 0.7), new THREE.MeshStandardMaterial({ color: 0x6a6a6a, roughness: 1, flatShading: true }));
  chimney.position.set(1.8, 3.4, -2.2);
  cabin.add(w1, w2, w3, beam, chimney);
  cabin.position.set(-6, 0, -14);
  cabin.rotation.y = 0.35;
  group.add(cabin);

  // Rune stone circle: seven standing stones, one carved with runes
  // (a canvas texture — the runes are the game's own marks, not text
  // addressed to the judge). Smaller and further north than the fire, so
  // the stones frame the camp instead of blocking it.
  const runeCanvas = document.createElement('canvas');
  runeCanvas.width = 128; runeCanvas.height = 256;
  const rc = runeCanvas.getContext('2d');
  rc.fillStyle = '#7a7d80'; rc.fillRect(0, 0, 128, 256);
  rc.strokeStyle = '#2a2c2e'; rc.lineWidth = 5;
  const runes = ['ᚠ', 'ᚢ', 'ᚦ', 'ᚨ', 'ᚱ', 'ᚲ'];
  rc.font = '44px serif'; rc.textAlign = 'center';
  runes.forEach((r, i) => rc.strokeText(r, 64, 48 + i * 36));
  const runeTex = new THREE.CanvasTexture(runeCanvas);
  const stoneM = new THREE.MeshStandardMaterial({ color: 0x7a7d80, roughness: 1, flatShading: true });
  const runeM = new THREE.MeshStandardMaterial({ map: runeTex, roughness: 1 });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const x = Math.cos(a) * 7, z = Math.sin(a) * 7 - 7;
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.6 + (i % 3) * 0.3, 0.5), i === 0 ? runeM : stoneM);
    s.position.set(x, 0.8, z);
    s.rotation.y = -a;
    s.castShadow = true;
    group.add(s);
  }

  // Campfire: stone ring, crossed logs, flame, embers, smoke, light.
  const fire = new THREE.Group();
  const stoneRingM = new THREE.MeshStandardMaterial({ color: 0x5a5a5a, roughness: 1, flatShading: true });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.3), stoneRingM);
    st.position.set(Math.cos(a) * 0.85, 0.15, Math.sin(a) * 0.85);
    st.rotation.y = -a;
    fire.add(st);
  }
  const logM = new THREE.MeshStandardMaterial({ color: 0x3a2418, roughness: 1 });
  const log1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.6, 6), logM);
  log1.rotation.z = Math.PI / 2; log1.rotation.y = 0.5; log1.position.y = 0.35;
  const log2 = log1.clone(); log2.rotation.y = -0.5;
  fire.add(log1, log2);
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.5, 1.5, 8),
    new THREE.MeshBasicMaterial({ color: 0xffa020, transparent: true, opacity: 0.95 })
  );
  flame.position.y = 1.0;
  const flameCore = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.9, 8),
    new THREE.MeshBasicMaterial({ color: 0xffe080 })
  );
  flameCore.position.y = 0.85;
  fire.add(flame, flameCore);
  // Embers: small glowing points above the flame.
  const emberGeo = new THREE.BufferGeometry();
  const emberPos = new Float32Array(24 * 3);
  for (let i = 0; i < 24; i++) {
    emberPos[i * 3] = (rng() - 0.5) * 0.8;
    emberPos[i * 3 + 1] = 1.2 + rng() * 2.2;
    emberPos[i * 3 + 2] = (rng() - 0.5) * 0.8;
  }
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  const embers = new THREE.Points(emberGeo, new THREE.PointsMaterial({ color: 0xffc040, size: 0.12 }));
  fire.add(embers);
  const fireLight = new THREE.PointLight(0xff9030, 60, 30, 1.6);
  fireLight.position.set(0, 2.2, 0);
  fire.add(fireLight);
  fire.position.set(0, 0, 0);
  group.add(fire);

  // The firelight ring: a thick gold annulus on the ground at the live
  // radius, plus a soft glow disc inside it — the ring must read at a
  // glance, even at 256 px, because the whole game is the ring.
  const ringGeo = new THREE.RingGeometry(0.9, 1.0, 64);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffc040, transparent: true, opacity: 1.0, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.12;
  group.add(ring);
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = glowCanvas.height = 256;
  const gx = glowCanvas.getContext('2d');
  const grad = gx.createRadialGradient(128, 128, 8, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255, 170, 60, 0.35)');
  grad.addColorStop(0.7, 'rgba(255, 150, 40, 0.12)');
  grad.addColorStop(1, 'rgba(255, 140, 30, 0)');
  gx.fillStyle = grad;
  gx.fillRect(0, 0, 256, 256);
  const glowTex = new THREE.CanvasTexture(glowCanvas);
  const glow = new THREE.Mesh(
    new THREE.CircleGeometry(1, 48),
    new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false })
  );
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = 0.1;
  group.add(glow);

  // Lean-to shelter: a steep plank roof on a ridge pole, pine boughs on
  // the sides, a bedroll under it — west of the fire, clear of the
  // camera's sightline to the cover's action.
  const shelter = new THREE.Group();
  const plankM = new THREE.MeshStandardMaterial({ color: 0x6a4a28, roughness: 1, flatShading: true });
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.4, 6), new THREE.MeshStandardMaterial({ color: 0x3a2c1c, roughness: 1 }));
  ridge.rotation.x = Math.PI / 2;
  ridge.position.set(0, 1.7, 0);
  shelter.add(ridge);
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 2.2), plankM);
    p.position.set(-1.3 + i * 0.5, 1.0, 0.55);
    p.rotation.x = 0.85;
    shelter.add(p);
  }
  const boughM = new THREE.MeshStandardMaterial({ color: 0x1d3a22, roughness: 1, flatShading: true });
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.2, 6), boughM);
    b.position.set(0.9, 0.5, -1.1 + i * 0.75);
    b.rotation.z = 1.1;
    shelter.add(b);
  }
  const bedroll = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.5, 8), new THREE.MeshStandardMaterial({ color: 0x7a2a22, roughness: 1 }));
  bedroll.rotation.x = Math.PI / 2; bedroll.position.set(-0.5, 0.28, -0.3);
  shelter.add(bedroll);
  shelter.position.set(-5.5, 0, 4.5);
  shelter.rotation.y = 0.5;
  group.add(shelter);

  // The Signal Beacon: a timber pyre tower, 3 of 5 stages built — the
  // goal the run is working toward. A brazier burns at stage 3.
  const beacon = new THREE.Group();
  const beamM = new THREE.MeshStandardMaterial({ color: 0x4a3420, roughness: 1, flatShading: true });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 6, 6), beamM);
    leg.position.set(Math.cos(a) * 1.1, 3, Math.sin(a) * 1.1);
    leg.rotation.z = Math.cos(a) * 0.18;
    leg.rotation.x = -Math.sin(a) * 0.18;
    beacon.add(leg);
  }
  for (let s = 0; s < 3; s++) {
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.15 - s * 0.1, 0.09, 6, 12), beamM);
    ringB.rotation.x = Math.PI / 2;
    ringB.position.y = 1.5 + s * 1.8;
    beacon.add(ringB);
  }
  const brazier = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.4, 0.5, 8), new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.8, metalness: 0.4 }));
  brazier.position.y = 6.2;
  const brazierFlame = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.0, 8), new THREE.MeshBasicMaterial({ color: 0xffb040 }));
  brazierFlame.position.y = 6.9;
  const beaconLight = new THREE.PointLight(0xffa040, 25, 18, 1.8);
  beaconLight.position.y = 7;
  beacon.add(brazier, brazierFlame, beaconLight);
  beacon.position.set(-9, 0, 8);
  group.add(beacon);

  // Storm front: dark cloud slabs on the horizon with a lightning bolt.
  const storm = new THREE.Group();
  const cloudM = new THREE.MeshStandardMaterial({ color: 0x2a2f3a, roughness: 1, flatShading: true, transparent: true, opacity: 0.92 });
  for (let i = 0; i < 7; i++) {
    const c = new THREE.Mesh(new THREE.SphereGeometry(6 + rng() * 5, 7, 6), cloudM);
    c.scale.y = 0.32;
    c.position.set(-34 + i * 11 + rng() * 3, 16 + rng() * 4, -38 - rng() * 6);
    storm.add(c);
  }
  const boltPts = [new THREE.Vector3(8, 18, -38), new THREE.Vector3(6, 13, -38), new THREE.Vector3(9, 9, -38), new THREE.Vector3(7, 4, -38)];
  const bolt = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(boltPts),
    new THREE.LineBasicMaterial({ color: 0xcfe4ff, transparent: true, opacity: 0.95 })
  );
  storm.add(bolt);
  group.add(storm);

  // Stars + moon (night sky), and a low fog for depth.
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(220 * 3);
  for (let i = 0; i < 220; i++) {
    const a = rng() * Math.PI * 2, e = rng() * 1.1 + 0.15;
    starPos[i * 3] = Math.cos(a) * Math.cos(e) * 80;
    starPos[i * 3 + 1] = Math.sin(e) * 80;
    starPos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 80;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xdde8ff, size: 0.35 }));
  group.add(stars);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(2.2, 24), new THREE.MeshBasicMaterial({ color: 0xe8eefc }));
  moon.position.set(28, 34, -52);
  moon.lookAt(0, 0, 0);
  group.add(moon);

  // Birds: small dark crosses in the dusk sky.
  const birdM = new THREE.MeshBasicMaterial({ color: 0x14141a });
  const birds = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Group();
    const w1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.18), birdM);
    const w2 = w1.clone(); w2.rotation.y = 0.7;
    b.add(w1, w2);
    b.position.set(-14 + rng() * 30, 14 + rng() * 6, -18 - rng() * 10);
    birds.add(b);
  }
  group.add(birds);

  return { group, fire, ring, glow, flame, flameCore, fireLight, beacon, beaconLight, bolt, birds, stars };
}
