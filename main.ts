// Sproutwood Garden — the hand-in program.
//
// This is the entrypoint the grader runs twice: it gathers the game and its
// screenshots into the output directory and writes the dossier there, using
// the kit's buildDossier. Node 22, standard library only, no build step:
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Outside the grader MAKEFUN_OUTPUT_DIR stands in for /output. Both runs
// write the same bytes: nothing here reads the clock or rolls dice.

import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

// Where the finished entry goes: the grader's /output, or whatever the
// environment asks for when the program is run by hand.
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The caps the gate hands buildDossier (see the kit's RULES.txt): the text
// budget, at most four screenshots of at most 256 KiB each, and the game's
// own limits on entries, bytes and path length.
const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Start from an empty output directory, so a stale file from an earlier run
// can never survive into the entry.
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

// The game and its screenshots, exactly as they sit in this repository.
for (const folder of ['game', 'screenshots']) {
  cpSync(folder, join(outDir, folder), { recursive: true });
}

// The dossier, built from the copies just made. A dossier the gate would
// refuse is reported on stderr and the program stops with a failure.
function writeDossier(): Uint8Array {
  try {
    return buildDossier(outDir, dossierCaps);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(err.message);
      process.exit(1);
    }
    throw err;
  }
}

writeFileSync(join(outDir, 'dossier.json'), writeDossier());
