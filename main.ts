// Tom Wattle's Supper Sprint: hands the game in for make.fun's turkey-run-game-01.
// Node 22, standard library only. Copies game/ and screenshots/ next to this file into the output
// directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and writes dossier.json with the
// kit's unchanged vendor/makefun-game.ts, so the gate can rebuild the same bytes.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Copy one top-level folder of the repository into the output directory, if it exists. */
function copyFolder(name: string): void {
  const source = join(repoRoot, name);
  const target = join(outputDir, name);
  mkdirSync(target, { recursive: true });
  if (existsSync(source)) cpSync(source, target, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyFolder('game');
copyFolder('screenshots');

// The gate's caps: text_max_bytes shapes the dossier, the rest make buildDossier refuse what the
// scorer would refuse (too many or too large screenshots, too many or too large game files).
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
