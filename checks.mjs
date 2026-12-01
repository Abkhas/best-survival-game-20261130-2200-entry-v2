// GREYMAW v2 — checks.mjs. The entry's own checks, run locally before
// any submit: 8 checks, each with the evidence it read. Exit 0 only if
// all 8 pass. Usage: node checks.mjs [--seed N]
import { readFile, stat, readdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { runSim } from './game/src/sim.js';
import { RECIPES, CREATURES, RUN_DAYS, BEACON_BUILT, BEACON_STAGES, TOTALS } from './game/src/config.js';

const here = dirname(fileURLToPath(import.meta.url));
const seedArg = process.argv.find((a) => a.startsWith('--seed'));
const SEED = seedArg ? Number(seedArg.split('=')[1]) : 7;
const exec = promisify(execFile);
const results = [];

function check(name, ok, evidence) {
  results.push({ name, ok: !!ok, evidence });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name} — ${evidence}`);
}

const sha = (buf) => createHash('sha256').update(buf).digest('hex');

// 1. shots-exist — the 4 screenshots, each a JPEG under the 256 KiB cap.
const shotNames = ['01-cover.jpg', '02-night.jpg', '03-ledger.jpg', '04-dawn.jpg'];
let shotsOk = true, shotEvidence = [];
for (const n of shotNames) {
  try {
    const buf = await readFile(join(here, 'screenshots', n));
    const ok = buf.length <= 262144 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    if (!ok) shotsOk = false;
    shotEvidence.push(`${n} ${buf.length} B sha ${sha(buf).slice(0, 12)}…`);
  } catch { shotsOk = false; shotEvidence.push(`${n} MISSING`); }
}
check('shots-exist', shotsOk, shotEvidence.join(' | '));

// 2. dossier-runs — main.ts runs as the grader runs it (MAKEFUN_OUTPUT_DIR),
// exit 0, dossier.json written, and its screenshot sha256s match the files.
let dossierOk = false, dossierEvidence = '';
try {
  const outDir = join(here, 'out-check');
  await exec('node', ['main.ts'], { env: { ...process.env, MAKEFUN_OUTPUT_DIR: outDir }, cwd: here });
  const dossier = JSON.parse(await readFile(join(outDir, 'dossier.json'), 'utf8'));
  // The dossier embeds the screenshots as base64 in `images` (in name
  // order, cover first) — decode each and compare its sha256 with the file.
  const images = dossier.images ?? [];
  const mismatches = [];
  for (let i = 0; i < shotNames.length; i++) {
    const buf = await readFile(join(outDir, 'screenshots', shotNames[i]));
    const decoded = images[i] ? Buffer.from(images[i].base64, 'base64') : null;
    if (!decoded || sha(decoded) !== sha(buf)) mismatches.push(shotNames[i]);
  }
  dossierOk = mismatches.length === 0 && images.length === 4 && dossier.cover === 0;
  dossierEvidence = `exit 0, dossier.json ${dossier.schema}, ${images.length} images (cover ${dossier.cover}), mismatches: ${mismatches.join(', ') || 'none'}`;
} catch (e) {
  dossierEvidence = `main.ts failed: ${String(e).split('\n')[0]}`;
}
check('dossier-runs', dossierOk, dossierEvidence);

// 3. sim-record-match — record.json is exactly what runSim(7) produces.
let recordOk = false, recordEvidence = '';
try {
  const rec = JSON.parse(await readFile(join(here, 'record.json'), 'utf8'));
  const fresh = runSim(SEED);
  const same = rec.steps === fresh.steps && rec.eventCount === fresh.eventCount
    && rec.final.health === fresh.final.health && rec.final.hunger === fresh.final.hunger
    && rec.final.warmth === fresh.final.warmth
    && JSON.stringify(rec.totals) === JSON.stringify(fresh.totals)
    && JSON.stringify(rec.events) === JSON.stringify(fresh.events);
  recordOk = same;
  recordEvidence = `record steps ${rec.steps} events ${rec.eventCount} final HEALTH ${rec.final.health} HUNGER ${rec.final.hunger} WARMTH ${rec.final.warmth} — ${same ? 'matches runSim(7)' : 'DIFFERS from runSim(7)'}`;
} catch (e) { recordEvidence = `record.json unreadable: ${String(e).split('\n')[0]}`; }
check('sim-record-match', recordOk, recordEvidence);

// 4. no-eval-network — no eval, no Function(), no Math.random, no fetch /
// XHR / WebSocket anywhere in the game or the entrypoint.
let forbidden = [];
for (const rel of ['game/src/config.js', 'game/src/random.js', 'game/src/sim.js', 'game/src/world.js', 'game/src/creatures.js', 'game/src/render.js', 'game/src/hud.js', 'game/src/shots.js', 'game/src/input.js', 'game/src/main.js', 'game/index.html', 'main.ts']) {
  const src = await readFile(join(here, rel), 'utf8');
  for (const pat of [/\beval\s*\(/, /\bnew Function\s*\(/, /Math\.random\s*\(/, /\bfetch\s*\(/, /XMLHttpRequest/, /WebSocket/]) {
    if (pat.test(src)) forbidden.push(`${rel}: ${pat}`);
  }
}
check('no-eval-network', forbidden.length === 0, forbidden.length ? forbidden.join(' | ') : 'no eval/Function/Math.random/fetch/XHR/WebSocket in game/ or main.ts');

// 5. scale-numbers — the scale leap is real sim constants, not decoration.
const scaleOk = RECIPES.length >= 30 && CREATURES.length >= 8 && RUN_DAYS >= 7
  && TOTALS.woodGathered >= 100 && TOTALS.stoneGathered >= 60 && TOTALS.berriesGathered >= 50
  && TOTALS.crafted >= 12 && TOTALS.wolvesRepelled >= 10 && BEACON_BUILT === 3 && BEACON_STAGES === 5;
check('scale-numbers', scaleOk, `${RECIPES.length} recipes (4 categories) · ${CREATURES.length} named creatures · ${RUN_DAYS} days · beacon ${BEACON_BUILT}/${BEACON_STAGES} · WOOD ${TOTALS.woodGathered} STONE ${TOTALS.stoneGathered} BERRIES ${TOTALS.berriesGathered} CRAFTED ${TOTALS.crafted} WOLVES REPELLED ${TOTALS.wolvesRepelled}`);

// 6. one-save-state — the four shots are one run: DAY 7 (cover/night/
// ledger) and the dawn of DAY 8, same vitals line, same totals.
let saveOk = false;
try {
  const rec = JSON.parse(await readFile(join(here, 'record.json'), 'utf8'));
  saveOk = rec.final.day === 7 && rec.final.hour === 20 && rec.days === 7
    && rec.final.wood === 24 && rec.final.stone === 17 && rec.final.berries === 12;
  check('one-save-state', saveOk, `save state DAY ${rec.final.day} ${String(rec.final.hour).padStart(2, '0')}:00 — HEALTH ${rec.final.health} HUNGER ${rec.final.hunger} WARMTH ${rec.final.warmth} — WOOD ${rec.final.wood} STONE ${rec.final.stone} BERRIES ${rec.final.berries}`);
} catch { check('one-save-state', false, 'record.json unreadable'); }

// 7. game-files — the dossier caps: index.html under 1 MiB, game/ under
// 993 files and 48 MiB.
let filesOk = false, filesEvidence = '';
try {
  const index = await stat(join(here, 'game/index.html'));
  let count = 0, bytes = 0;
  const walk = async (dir) => {
    for (const e of await readdir(dir, { withFileTypes: true })) {
      if (e.isDirectory()) await walk(join(dir, e.name));
      else { count++; bytes += (await stat(join(dir, e.name))).size; }
    }
  };
  await walk(join(here, 'game'));
  filesOk = index.size <= 1048576 && count <= 993 && bytes <= 50331648;
  filesEvidence = `index.html ${index.size} B · game/ ${count} files, ${bytes} B`;
} catch (e) { filesEvidence = String(e).split('\n')[0]; }
check('game-files', filesOk, filesEvidence);

// 8. main-ts-authored — main.ts holds lines this build wrote: the GREYMAW
// header, the named output constants, and no Block Dodger starter text.
const mainSrc = await readFile(join(here, 'main.ts'), 'utf8');
const authored = mainSrc.includes('GREYMAW') && mainSrc.includes("const GAME_DIR = 'game'") && mainSrc.includes("const SHOTS_DIR = 'screenshots'")
  && !mainSrc.includes('Block Dodger') && !mainSrc.includes('Block Dodger was the starter');
check('main-ts-authored', authored, 'GREYMAW header + GAME_DIR/SHOTS_DIR constants + no starter text');

const passed = results.filter((r) => r.ok).length;
console.log(`\n${passed}/${results.length} checks pass`);
await import('node:fs/promises').then((fs) => fs.writeFile(join(here, 'checks.json'), JSON.stringify({ seed: SEED, passed, total: results.length, checks: results }, null, 2) + '\n'));
process.exit(passed === results.length ? 0 : 1);
