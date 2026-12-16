// Storybook Twins — grader entrypoint (Node, standard library only).
// Copies game/ and screenshots/ next to this file into the output
// directory and writes dossier.json with the vendored make.fun library.
// The entry root is resolved from this file's own URL, never from the
// process working directory, so the grader may run it from anywhere.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const entryRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(entryRoot, 'game'), join(outputDir, 'game'), { recursive: true });
cpSync(join(entryRoot, 'screenshots'), join(outputDir, 'screenshots'), {
  recursive: true,
});

const dossier = buildDossier(entryRoot, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log('storybook-twins: game, screenshots and dossier written');
