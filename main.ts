// Black Friday Deal Finder — hand-in program (Node 22, standard library only).
//
// The site itself is the static app/ folder beside this file: plain files a
// browser opens at app/index.html, its deals held in its own data file, and
// nothing it runs, styles or shows loaded over the network. This program
// hands the entry in: it copies app/ and screenshots/ into the output
// directory and writes dossier.json there with the vendored make.fun library
// (vendor/makefun-frontend.ts, left byte for byte as the kit ships it: the
// scorer rebuilds the dossier with its own copy and compares the two).
//
// The grader runs this program as an unprivileged user with the repository
// mounted read-only and the output directory writable, twice, and both runs
// must write the same bytes. So the output directory is emptied by clearing
// its contents — never by removing the directory itself, which the grader's
// user may not do — and anything copied in from the read-only repository is
// made writable first, so a second run can clear what the first one wrote.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Make a copied tree writable: files arriving from the read-only repository
// keep their read-only modes, and a later clear has to be able to delete them.
function makeWritable(path) {
  chmodSync(path, 0o644);
  if (statSync(path).isDirectory()) {
    chmodSync(path, 0o755);
    for (const name of readdirSync(path)) makeWritable(join(path, name));
  }
}

// Remove everything inside a directory while keeping the directory itself.
function clearContents(dir) {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    const target = join(dir, name);
    makeWritable(target);
    rmSync(target, { recursive: true, force: true });
  }
}

// The scorer's own caps: only text_max_bytes shapes the bytes; the rest make
// this program refuse anything the scorer would refuse (more than 4
// screenshots or one over 256 KiB; app/ past 993 entries or 16 MiB).
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

// Copy one of the entry's trees into the output directory.
function copyInto(name) {
  const from = join(here, name);
  if (!existsSync(from)) return;
  mkdirSync(join(out, name), { recursive: true });
  cpSync(from, join(out, name), { recursive: true });
}

mkdirSync(out, { recursive: true });
clearContents(out);
copyInto('app');
copyInto('screenshots');

writeFileSync(join(out, 'dossier.json'), buildDossier(out, DOSSIER_CAPS));
