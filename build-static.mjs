#!/usr/bin/env node
/**
 * Optional static bundle builder for zero-token Vercel / Cloudflare Pages deployment.
 * Usage (from repository root): node reader/build-static.mjs
 * Output: reader/archive-data.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const outFile = path.join(__dirname, 'archive-data.json');

const files = {};
const singleFiles = ['tracker.md', 'past-films.md', 'README.md'];
for (const rel of singleFiles) {
  const full = path.join(repoRoot, rel);
  if (fs.existsSync(full)) {
    files[rel] = fs.readFileSync(full, 'utf8');
  }
}

for (const dir of ['notes', 'insta-posts']) {
  const fullDir = path.join(repoRoot, dir);
  if (!fs.existsSync(fullDir)) continue;
  for (const name of fs.readdirSync(fullDir).sort()) {
    if (!name.endsWith('.md')) continue;
    const rel = `${dir}/${name}`;
    files[rel] = fs.readFileSync(path.join(fullDir, name), 'utf8');
  }
}

const payload = {
  generatedAt: new Date().toISOString(),
  source: 'static-build',
  files,
};

fs.writeFileSync(outFile, JSON.stringify(payload), 'utf8');
console.log(`Built ${outFile} (${Object.keys(files).length} markdown files).`);
