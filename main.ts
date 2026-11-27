// TrueDrop — handoff program for black-friday-deal-finder-01 (Node 22, standard library only).
//
// The entry is a static site: app/index.html plus ES modules and one stylesheet, with the deal
// ledger baked into app/deals.js as an exported array. Nothing it loads crosses the network — no
// fetch, no XHR, no CDN, no web font, no image request — so the page renders from files alone.
// The only outbound references are the per-card store links, which are anchors a reader clicks,
// not resources the page pulls.
//
// This program does two things: copy app/ and screenshots/ into the output directory, then write
// dossier.json there with buildDossier from the vendored make.fun library. The vendored file is
// left byte for byte as shipped, because the scorer compares the dossier it produces.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # outside the grader's container
//   node serve.ts --port 8080                             # look at the site locally
//
// Screenshots are real renders of this site taken with Playwright at 1280x800 and 390x844; the
// first file by name is the cover, and shots.json at the repo root records which view each one is.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// Caps copied from reference/gate.json: text_max_bytes shapes how much source the dossier carries;
// the rest mirror what the scorer itself refuses (over 4 screenshots or one over 256 KiB, over
// 993 entries in app/ or over 16 MiB of app files).
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, 'dossier.json'), dossier);

// Report what was handed over, so a run is legible without opening the file.
console.log(`out: ${out}`);
console.log(`app: ${join(here, 'app')} -> ${join(out, 'app')}`);
console.log(`screenshots: ${existsSync(join(here, 'screenshots')) ? join(out, 'screenshots') : 'none in repo'}`);
console.log(`dossier.json: ${Buffer.byteLength(dossier)} bytes`);
