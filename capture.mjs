// GREYMAW v2 — capture.mjs. Serves game/ over HTTP on 127.0.0.1, drives
// headless Chromium (stock playwright chromium from the local cache —
// swiftshader WebGL), takes the 4 staged screenshots (1280x800 JPEG, each
// <= 256 KiB) and runs the seeded seven-day sim into record.json.
// Usage: node capture.mjs [--shots] [--record] [--seed N]
//   --shots   take the 4 staged screenshots into screenshots/
//   --record  run the seeded seven days (sim only, headless) into record.json
import http from 'node:http';
import { readFile, writeFile, stat, mkdir } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/home/hatch/workspace/makefun-spot-the-difference-20261121/dev/node_modules/playwright-core');
import { runSim, SHOT_STATES } from './game/src/sim.js';

const here = dirname(fileURLToPath(import.meta.url));
const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

const args = new Set(process.argv.slice(2));
const seedArg = process.argv.find((a) => a.startsWith('--seed'));
const SEED = seedArg ? seedArg.split('=')[1] : '7';

// The four shots, in dossier order: the cover is the live encounter at
// dusk of DAY 7, then the night, the ledger, the dawn.
const SHOTS = [
  { name: '01-cover.jpg', shot: 'cover' },
  { name: '02-night.jpg', shot: 'night' },
  { name: '03-ledger.jpg', shot: 'ledger' },
  { name: '04-dawn.jpg', shot: 'dawn' },
];

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
};

function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer(async (req, res) => {
      try {
        const url = decodeURIComponent(req.url.split('?')[0]);
        const p = join(gameDir, url === '/' ? 'index.html' : url);
        if (!p.startsWith(gameDir)) { res.writeHead(403); res.end(); return; }
        const data = await readFile(p);
        res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' });
        res.end(data);
      } catch { res.writeHead(404); res.end('not found'); }
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

async function main() {
  await mkdir(shotsDir, { recursive: true });
  const { srv, port } = await serve();
  const base = `http://127.0.0.1:${port}`;
  const errors = [];
  let browser;
  let code = 0;
  try {
    browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

    if (args.has('--record') || (!args.has('--shots') && !args.has('--record'))) {
      // Run the sim in node (same code the game runs) and write record.json.
      const sim = runSim(Number(SEED));
      await writeFile(join(here, 'record.json'), JSON.stringify(sim, null, 2) + '\n');
      console.log(`record.json: seed ${SEED}, ${sim.days} days, ${sim.eventCount} events, final HEALTH ${sim.final.health} HUNGER ${sim.final.hunger} WARMTH ${sim.final.warmth}`);
    }

    if (args.has('--shots') || (!args.has('--shots') && !args.has('--record'))) {
      for (const s of SHOTS) {
        await page.goto(`${base}/?shot=${s.shot}&seed=${SEED}`, { waitUntil: 'load' });
        await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 60000 });
        await page.waitForTimeout(600);
        const buf = await page.screenshot({ type: 'jpeg', quality: 82 });
        await writeFile(join(shotsDir, s.name), buf);
        const st = await stat(join(shotsDir, s.name));
        console.log(`${s.name}: ${st.size} bytes${st.size > 262144 ? ' — OVER THE 256 KiB CAP' : ''}`);
      }
    }

    // Live playtest: load with no shot param, confirm no page errors and
    // the loop runs (the title and the HUD must appear).
    await page.goto(`${base}/?seed=${SEED}`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__gameReady === true, null, { timeout: 60000 });
    await page.waitForTimeout(1500);
    const title = await page.title();
    console.log(`live playtest: title "${title}"`);
    const hudText = await page.evaluate(() => document.body.innerText.slice(0, 200));
    console.log(`live playtest: HUD starts "${hudText.replace(/\n/g, ' | ')}"`);
    // Exercise the loop: press F (feed the fire) and E (gather) — the
    // page must not error.
    await page.keyboard.press('KeyF');
    await page.keyboard.press('KeyE');
    await page.waitForTimeout(300);
  } catch (e) {
    console.error('capture failed:', e);
    code = 1;
  } finally {
    if (browser) await browser.close();
    srv.close();
  }
  if (errors.length > 0) {
    console.error(`page errors (${errors.length}):`);
    for (const e of errors) console.error('  ' + e);
    code = 1;
  }
  process.exit(code);
}

main();
