// The Last Light of Gull Rock — the hand-in program (Node 22, standard library
// only). It copies this repository's game/ and screenshots/ beside it into the
// output directory and writes /output/dossier.json with the kit's vendored
// library, so the sealed scorer can check the game and the judge can read it.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The grader runs this program as an unprivileged user against an /output it
// owns, so it never deletes anything: it only creates the output directory
// (mkdirSync, recursive) and overwrites the files it hands in.

import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps for this bounty: the dossier text cap shapes the bytes;
// the rest refuse an entry the scorer would refuse, so this program fails the
// same way locally instead of handing in something doomed.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) copyTree(src, dst);
    else if (entry.isFile()) copyFileSync(src, dst);
    else throw new Error(`main.ts: ${src} is not a plain file or directory`);
  }
}

function handIn(): void {
  mkdirSync(outDir, { recursive: true });
  const gameSrc = join(repoRoot, 'game');
  const shotsSrc = join(repoRoot, 'screenshots');
  if (!existsSync(gameSrc) || !statSync(gameSrc).isDirectory()) {
    throw new Error('main.ts: game/ is missing: the game is a directory of static files, its index.html at its root');
  }
  copyTree(gameSrc, join(outDir, 'game'));
  if (existsSync(shotsSrc)) {
    // Screenshots are the judge's view of the game: fail fast when the set is
    // not the 3 or 4 images the gate allows, instead of handing in a broken set.
    const shots = readdirSync(shotsSrc).filter((name) => !name.startsWith('.'));
    if (shots.length < 3 || shots.length > 4) {
      throw new Error(`main.ts: screenshots/ holds ${shots.length} images: the gate allows 3 or 4`);
    }
    copyTree(shotsSrc, join(outDir, 'screenshots'));
  } else mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  const dossierBytes = statSync(join(outDir, 'dossier.json')).size;
  console.log(`main.ts: dossier.json is ${dossierBytes} bytes`);
}

try {
  handIn();
  console.log(`main.ts: handed in game/ and screenshots/ to ${outDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
