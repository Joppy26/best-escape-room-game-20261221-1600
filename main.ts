// Packing slip for The Midnight Conservatory.
//
// This little program is the doorman, not the game itself. The playable
// escape room lives under game/: a moonlit glasshouse where the player
// studies the plants, pockets a few tools, cracks a keypad and a colour
// dial, and finally persuades the iron door to open. The cat, naturally,
// supervises.
//
// When make.fun grades the entry it runs this file and expects three
// things to land in the output folder: the game folder, the screenshot
// folder, and dossier.json describing both. So that is exactly what
// happens below, in that order, and nothing else. No network, no build
// step, no dependencies beyond Node's own library and the vendored
// dossier builder sitting in vendor/.
//
// Local rehearsal, before handing anything in:
//   MAKEFUN_OUTPUT_DIR=/tmp/escape-out2 node main.ts
// In the grader's container the environment variable is absent and the
// destination falls back to /output, which is where the scorer looks.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

/** Folder this file sits in; game/ and screenshots/ are its neighbours. */
const conservatoryRoot = fileURLToPath(new URL('.', import.meta.url));

/**
 * Where the packed entry goes. A local run may redirect it through
 * MAKEFUN_OUTPUT_DIR so we can inspect the result without touching the
 * grader's /output; an unset variable means we really are in grading.
 */
function chooseDestination(): string {
  const redirected = process.env.MAKEFUN_OUTPUT_DIR;
  return redirected && redirected.length > 0 ? redirected : '/output';
}

/**
 * The limits the scorer enforces, repeated here so a local run fails for
 * the same reasons a graded run would: at most four screenshots of at
 * most 256 KiB each, a game tree that stays under the entry and byte
 * ceilings, and a dossier text budget of 160 KiB. The numbers are the
 * competition's, not ours to invent, so they are spelled out once.
 */
function conservatoryCaps(): DossierCaps {
  return {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };
}

/**
 * Copy one neighbouring folder into the destination under the same name.
 * The game folder must exist; screenshots are copied when present and
 * the destination folder is created either way, so the dossier builder
 * always finds the shape it expects and can complain precisely if the
 * pictures are missing.
 */
function stageFolder(destination: string, folderName: string, required: boolean): void {
  const source = join(conservatoryRoot, folderName);
  const target = join(destination, folderName);
  if (!existsSync(source)) {
    if (required) {
      throw new Error(`The Midnight Conservatory cannot pack: ${folderName}/ is missing beside main.ts`);
    }
    mkdirSync(target, { recursive: true });
    return;
  }
  cpSync(source, target, { recursive: true });
}

/**
 * Assemble the whole entry: stage the glasshouse and its portraits,
 * then ask the vendored builder to describe them in dossier.json.
 * A refusal from that builder is reported in plain language and turns
 * into a non-zero exit, because a half-packed conservatory should
 * never look like a successful submission.
 */
function packMidnightConservatory(): void {
  const destination = chooseDestination();
  console.log(`The Midnight Conservatory: packing the escape room into ${destination}`);

  mkdirSync(destination, { recursive: true });
  stageFolder(destination, 'game', true);
  stageFolder(destination, 'screenshots', false);

  try {
    const dossierBytes = buildDossier(destination, conservatoryCaps());
    writeFileSync(join(destination, 'dossier.json'), dossierBytes);
  } catch (problem) {
    if (problem instanceof DossierError) {
      console.error(`The Midnight Conservatory was refused a dossier: ${problem.message}`);
      process.exitCode = 1;
      return;
    }
    throw problem;
  }

  console.log('The Midnight Conservatory is packed: game/, screenshots/ and dossier.json are ready.');
}

// Running this file is the whole job; there is no library surface to
// import, so the packing starts as soon as Node loads the module.
packMidnightConservatory();
