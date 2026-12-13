// Assemble the offline game and its four photographs with the canonical bounty dossier.
import { mkdirSync, readdirSync, lstatSync, copyFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const source = dirname(fileURLToPath(import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  for (const name of readdirSync(from).sort()) {
    const input = join(from, name);
    const output = join(to, name);
    const info = lstatSync(input);
    if (info.isDirectory()) copyTree(input, output);
    else if (info.isFile()) copyFileSync(input, output);
    else throw new DossierError(`Refusing non-regular entry: ${input}`);
  }
}

try {
  mkdirSync(destination, { recursive: true });
  for (const folder of ['game', 'screenshots']) {
    const from = join(source, folder);
    const to = join(destination, folder);
    if (from !== to) copyTree(from, to);
  }
  writeFileSync(join(destination, 'dossier.json'), buildDossier(destination, caps));
  console.log('EMBERLINE: game, photographs, and dossier assembled.');
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(`EMBERLINE dossier refused${error.limit ? ` (${error.limit})` : ''}: ${error.message}`);
  process.exitCode = 1;
}
