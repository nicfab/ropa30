/*
 * ropa30 — tests/sw-precache.test.mjs
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Copyright (C) 2026 Nicola Fabiano
 * Additional terms under Section 7 of the AGPL-3.0 apply: see ADDITIONAL-TERMS.md
 *
 * Offline completeness of the service worker (public/sw.js), without a browser.
 * The app must start on a first offline visit, so the precache list must hold:
 *   1. every file the page loads: scripts, stylesheets, images and the
 *      manifest in public/index.html, and the icons of the manifest;
 *   2. every ES module reachable from the module scripts of the page, following
 *      static imports, re-exports and literal dynamic imports recursively
 *      (vendored libraries in js/lib/ are reached but not scanned);
 *   3. only paths that exist, each listed once; no bare import specifier,
 *      which a browser cannot resolve without an import map;
 *   4. a versioned cache name.
 *
 *   node tests/sw-precache.test.mjs
 */

import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const PUBLIC = fileURLToPath(new URL('../public/', import.meta.url));
const P = path.posix;

let passed = 0;
let failed = 0;
function check(label, ok, detail) {
  if (ok) { passed++; console.log('  ok   ' + label); }
  else { failed++; console.log('  FAIL ' + label + (detail ? '\n       ' + detail : '')); }
}

const leggi = (rel) => readFileSync(path.join(PUBLIC, rel), 'utf8');
const esiste = (rel) => rel === '' || existsSync(path.join(PUBLIC, rel));
// Path relative to public/, without "./" ("" is the root of the site).
const normalizza = (p) => {
  const n = P.normalize(String(p).replace(/^\.\//, ''));
  return n === '.' || n === './' ? '' : n.replace(/^\.\//, '');
};
const esterno = (url) => /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(url);

// ---- Precache list of the service worker --------------------------------
const sw = leggi('sw.js');
const blocco = (sw.match(/const PRECACHE\s*=\s*\[([\s\S]*?)\];/) || [])[1];
const cacheName = (sw.match(/const CACHE_NAME\s*=\s*'([^']+)'/) || [])[1];
const voci = blocco ? [...blocco.replace(/\/\/.*$/gm, '').matchAll(/'([^']+)'/g)].map((m) => m[1]) : [];
const precache = new Set(voci.map(normalizza));

// ---- Module graph -------------------------------------------------------
const RE_STATICO = /\b(?:import|export)\s+(?:[^'"`;]*?\s+from\s+)?['"]([^'"]+)['"]/g;
const RE_DINAMICO = /\bimport\(\s*['"]([^'"]+)['"]\s*\)/g;
const senzaCommenti = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

const moduli = new Set();
const nonTrovati = [];
const nudi = [];
function importDi(src, base, da) {
  for (const re of [RE_STATICO, RE_DINAMICO]) {
    for (const m of senzaCommenti(src).matchAll(re)) {
      const spec = m[1];
      if (esterno(spec)) continue;
      if (!/^\.{0,2}\//.test(spec)) { nudi.push(da + ' -> ' + spec); continue; }
      visita(normalizza(spec.startsWith('/') ? spec.slice(1) : P.join(base, spec)));
    }
  }
}
function visita(rel) {
  if (moduli.has(rel)) return;
  moduli.add(rel);
  if (!esiste(rel)) { nonTrovati.push(rel); return; }
  if (rel.startsWith('js/lib/')) return;          // vendored, not scanned
  importDi(leggi(rel), P.dirname(rel), rel);
}

// ---- Resources of the page ------------------------------------------------
const html = leggi('index.html').replace(/<!--[\s\S]*?-->/g, '');
const risorse = new Set();
const moduliPagina = [];
for (const m of html.matchAll(/<(script|link|img)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/g)) {
  const [tag, attr] = [m[1], m[2]];
  const url = (attr.match(/\s(?:src|href)="([^"]+)"/) || [])[1];
  if (!url || esterno(url)) continue;
  const rel = normalizza(url.split(/[?#]/)[0]);
  risorse.add(rel);
  if (tag === 'script' && /\stype="module"/.test(attr)) moduliPagina.push(rel);
}
for (const m of html.matchAll(/<script\b[^>]*\stype="module"[^>]*>([\s\S]*?)<\/script>/g)) {
  if (m[1].trim()) importDi(m[1], '', 'index.html');
}
moduliPagina.forEach(visita);

let manifest = null;
try { manifest = JSON.parse(leggi('manifest.webmanifest')); } catch (e) { manifest = null; }
const icone = ((manifest && manifest.icons) || []).map((i) => i && i.src).filter((s) => s && !esterno(s)).map(normalizza);

// ---------------------------------------------------------------------------
console.log('1. Resources of the page');
check('precache list and cache name found in sw.js', voci.length > 0 && !!cacheName);
check('the page itself is precached (root and index.html)', precache.has('') && precache.has('index.html'));
const risorseFuori = [...risorse].filter((r) => !precache.has(r));
check(`files loaded by index.html precached (${risorse.size})`, risorseFuori.length === 0, risorseFuori.join(', '));
check('manifest readable', !!manifest);
const iconeFuori = icone.filter((r) => !precache.has(r));
check(`manifest icons precached (${icone.length})`, icone.length > 0 && iconeFuori.length === 0, iconeFuori.join(', '));

console.log('2. Module graph');
check(`module scripts of the page found (${moduliPagina.join(', ') || 'none'})`, moduliPagina.length > 0 || moduli.size > 0);
check('js/app.js reached', moduli.has('js/app.js'));
const moduliFuori = [...moduli].filter((r) => !precache.has(r)).sort();
check(`modules reachable from the page precached (${moduli.size})`, moduliFuori.length === 0, moduliFuori.join(', '));

console.log('3. Consistency');
check('every imported module exists', nonTrovati.length === 0, nonTrovati.join(', '));
check('no bare import specifier', nudi.length === 0, nudi.join(', '));
const inesistenti = [...precache].filter((r) => !esiste(r));
check('every precached path exists', inesistenti.length === 0, inesistenti.join(', '));
const doppie = voci.map(normalizza).filter((v, i, a) => a.indexOf(v) !== i);
check('no precached path listed twice', doppie.length === 0, doppie.join(', '));

console.log('4. Cache name');
check(`cache name versioned (${cacheName})`, /^ropa30-v\d+$/.test(cacheName || ''));

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
