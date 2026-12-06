// LAMPWICK's hand-in program (Node 22, standard library only).
//
// The game is game/: plain static files a desktop browser opens with no build step, no library and
// no network request. This program copies game/ and screenshots/ to the output directory and writes
// output/dossier.json, the summary the judge reads, through the vendored make.fun library.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The grader runs it with no MAKEFUN_OUTPUT_DIR, so the destination is /output.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError } from './vendor/makefun-game.ts';
import { GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const dest = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, as its gate.json states them: only text_max_bytes shapes the dossier's bytes;
// the rest are here so a local run refuses what the scorer would refuse instead of shipping it.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: GAME_PATH_MAX_BYTES,
};

const countTree = (dir: string): { files: number; bytes: number } => {
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const at = join(dir, entry.name);
    if (entry.isDirectory()) {
      const below = countTree(at);
      files += below.files;
      bytes += below.bytes;
    } else {
      files += 1;
      bytes += statSync(at).size;
    }
  }
  return { files, bytes };
};

const shots = existsSync(join(root, 'screenshots'))
  ? readdirSync(join(root, 'screenshots')).filter((name) => !name.startsWith('.')).sort()
  : [];

mkdirSync(dest, { recursive: true });
cpSync(join(root, 'game'), join(dest, 'game'), { recursive: true });
mkdirSync(join(dest, 'screenshots'), { recursive: true });
for (const name of shots) cpSync(join(root, 'screenshots', name), join(dest, 'screenshots', name));

try {
  writeFileSync(join(dest, 'dossier.json'), buildDossier(dest, caps));
  const tree = countTree(join(dest, 'game'));
  console.log(`dossier.json written: game/ ${tree.files} files, ${tree.bytes} bytes, ${shots.length} screenshot(s)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; name every one this program can see, then its words.
  const lines: string[] = [];
  const index = join(dest, 'game', 'index.html');
  if (!existsSync(index)) lines.push('dossier: game/index.html is missing (the page a browser opens)');
  else if (statSync(index).size > INDEX_HTML_MAX_BYTES) {
    lines.push(`dossier cap: game/index.html is ${statSync(index).size} bytes (max ${INDEX_HTML_MAX_BYTES})`);
  }
  const tree = countTree(join(dest, 'game'));
  if (tree.files > caps.game_max_files!) lines.push(`dossier cap: game/ holds ${tree.files} files (max ${caps.game_max_files})`);
  if (tree.bytes > caps.game_max_bytes!) lines.push(`dossier cap: game/ is ${tree.bytes} bytes (max ${caps.game_max_bytes})`);
  if (shots.length > Math.min(caps.screenshots!.max, DOSSIER_MAX_IMAGES)) {
    lines.push(`dossier cap: screenshots/ holds ${shots.length} files (max ${caps.screenshots!.max})`);
  }
  for (const name of shots) {
    const size = statSync(join(dest, 'screenshots', name)).size;
    if (size > Math.min(caps.screenshots!.max_bytes, DOSSIER_MAX_BYTES)) {
      lines.push(`dossier cap: screenshots/${name} is ${size} bytes (max ${caps.screenshots!.max_bytes})`);
    }
  }
  console.error([`main.ts: no dossier.json written, buildDossier refused this entry:`, ...lines.map((l) => `  ${l}`), `  (its own words: ${err.message})`].join('\n'));
  process.exitCode = 1;
}
