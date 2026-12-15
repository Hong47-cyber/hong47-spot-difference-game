// The Forger's Twins — entry builder.
//
// Copies the static game and its screenshots into the output directory
// and writes dossier.json with the vendored buildDossier, byte for byte
// the way the scorer recomputes it. Paths resolve from this file's own
// location (import.meta.url), never from the working directory, so the
// grader can run it from anywhere against a read-only copy.

import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Caps from the bounty gate: 160 KiB of dossier text, at most four
// screenshots of 256 KiB, at most 993 game entries and 48 MiB of game.
const gateCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

function copyEntryTree(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyEntryTree('game');
copyEntryTree('screenshots');

const dossier = buildDossier(outputDir, gateCaps);
writeFileSync(join(outputDir, 'dossier.json'), dossier);

const parsed = JSON.parse(Buffer.from(dossier).toString('utf8'));
const images = Array.isArray(parsed.images) ? parsed.images.length : 0;
const textBytes = typeof parsed.text === 'string'
  ? Buffer.byteLength(parsed.text, 'utf8')
  : 0;
console.log(
  `The Forger's Twins: game/ and screenshots/ copied to ${outputDir}; ` +
  `dossier.json written (${dossier.length} bytes, ${images} images, ${textBytes} text bytes).`,
);
