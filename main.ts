// GREYMAW — "Make the best survival game" (best-survival-game-20261130-2200).
// This file is the entrypoint: it hands the game in. It copies the two
// handed-in trees — the game itself (game/) and the screenshots the maker
// took of it (screenshots/) — from beside this file to /output, then
// writes /output/dossier.json, the summary the judge reads, with the
// vendored make.fun library (vendor/makefun-game.ts, the kit's copy,
// unchanged). The game itself lives in game/: a Three.js survival game
// in which Ash the woodcutter holds a shrinking ring of firelight
// against GREYMAW's pack for seven nights. This file is only the runner —
// it plays nothing, renders nothing, and invents no number.
//
// Serve the game locally with `node serve.ts`, then open
// http://localhost:8080. Outside the grader's container,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

// The two trees this entry hands in, named once and used below.
const GAME_DIR = 'game';
const SHOTS_DIR = 'screenshots';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, GAME_DIR), join(out, GAME_DIR), { recursive: true });
mkdirSync(join(out, SHOTS_DIR), { recursive: true });
if (existsSync(join(here, SHOTS_DIR))) cpSync(join(here, SHOTS_DIR), join(out, SHOTS_DIR), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes
// the bytes; the others refuse an entry the scorer would refuse (more
// than 4 screenshots or one over 256 KiB; more than 993 files in game/
// or 48 MiB of game files, in all, or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(
    join(out, 'dossier.json'),
    buildDossier(out, caps),
  );
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; print it with the caps it
  // is over, and exit 1. The grader keeps a run's output from you, so a
  // local run (above) is where you read this before you submit.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  console.error(`  caps: text ${caps.text_max_bytes} bytes; screenshots max ${Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES)} x ${Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES)} bytes; game/ max ${caps.game_max_files} files / ${caps.game_max_bytes} bytes / path ${caps.game_path_max_bytes} bytes; index.html max ${INDEX_HTML_MAX_BYTES} bytes; game/ path max ${GAME_PATH_MAX_BYTES} bytes`);
  process.exitCode = 1;
}
