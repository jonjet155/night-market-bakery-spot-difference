// Night Market Bakery — hand-in program.
// Copies the finished game and its screenshots to the output directory and
// writes the dossier the judge reads. Standard library only, deterministic:
// two runs over the same repository produce byte-identical output.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTreeIntoOutput(name: string): void {
  cpSync(join(repoDir, name), join(outputDir, name), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyTreeIntoOutput('game');
copyTreeIntoOutput('screenshots');

const dossier = buildDossier(repoDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log('Night Market Bakery handed in: game, screenshots, dossier.json');
