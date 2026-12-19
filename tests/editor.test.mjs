/*
 * ropa30 — tests/editor.test.mjs
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Copyright (C) 2026 Nicola Fabiano
 * Additional terms under Section 7 of the AGPL-3.0 apply: see ADDITIONAL-TERMS.md
 *
 * Tests of the editor and detail view-models for the parties under
 * Art. 30(1)(a) (joint controllers) and Art. 30(2)(a) (controllers on whose
 * behalf the processor acts): visibility by type of record, adding rows,
 * writing back to the record (validated against the data specification) and
 * the detail view used by the PDF/XLSX/ODS exports; the interface language
 * change in the editor (values and state kept, for every template).
 *
 *   node tests/editor.test.mjs
 */

import { readFileSync, readdirSync } from 'node:fs';
import Ajv2020Module from 'ajv/dist/2020.js';
import addFormatsModule from 'ajv-formats';
import { isDeepStrictEqual } from 'node:util';
// Dexie stub (shared): evaluated before db.js, which reads window.Dexie.
import './dexie-stub.mjs';

import localeIt from '../public/locales/it.js';
import localeEn from '../public/locales/en.js';
import { createDefaultProcessingActivity, TIPO_REGISTRO } from '../public/js/schema.js';
import { buildEditModel, applyEditModel, nuovaRigaGruppo, nuovaVoceLista, aggiornaVisibilita, trovaPerIdGuida, numeraVoci, rilocalizzaEditModel } from '../public/js/editor.js';
import { processingActivityFromTemplate } from '../public/js/db.js';
import { buildDettaglio } from '../public/js/detail.js';

const Ajv2020 = Ajv2020Module.default ?? Ajv2020Module;
const addFormats = addFormatsModule.default ?? addFormatsModule;
const ajv = new Ajv2020({ allErrors: true, allowUnionTypes: true });
addFormats(ajv);
ajv.addVocabulary(['x-spec-version', 'x-gdpr', 'x-ropa30', 'x-dcat']);
const DIR = new URL('../public/schema/v1/', import.meta.url);
for (const f of readdirSync(DIR).filter((x) => x.endsWith('.schema.json'))) {
  ajv.addSchema(JSON.parse(readFileSync(new URL(f, DIR), 'utf8')));
}
const PA = ajv.getSchema('https://ropa30.eu/schema/v1/processing-activity.schema.json');

let passed = 0;
let failed = 0;
function check(label, ok, detail) {
  if (ok) { passed++; console.log('  ok   ' + label); }
  else { failed++; console.log('  FAIL ' + label + (detail ? '\n       ' + detail : '')); }
}
const errs = (fn) => (fn.errors || []).slice(0, 5).map((e) => `${e.instancePath || '/'} ${e.message}`).join('; ');
const clone = (o) => JSON.parse(JSON.stringify(o));
const campo = (model, chiave) => model.sezioni[0].campi.find((c) => c.chiave === chiave);

for (const [lang, loc] of [['it', localeIt], ['en', localeEn]]) {
  const deps = { lingue: ['it', 'en'], detail: loc.detail, enums: loc.enums };
  const C = loc.detail.campi;
  console.log(`Labels (${lang})`);
  for (const k of ['contitolari', 'ctDenominazione', 'ctContatti', 'ctRiferimentoAccordo', 'titolariPerContoDelQuale',
    'tcDenominazione', 'tcContatti', 'tcRappresentante', 'tcDpo', 'tcRiferimentoContratto']) {
    check(`label ${k}`, typeof C[k] === 'string' && C[k].length > 0);
  }
  check('label tcRuolo removed', !('tcRuolo' in C));
}

const loc = localeIt;
const deps = { lingue: ['it', 'en'], detail: loc.detail, enums: loc.enums };

console.log('1. Visibility by type of record');
const rec = createDefaultProcessingActivity({ id: 'pa-1' });
rec.nome = { it: 'Trattamento', en: 'Processing' };
const m = buildEditModel(clone(rec), deps);
check('controller record: joint controllers visible', campo(m, 'contitolari').visibile === true);
check('controller record: controllers-on-behalf hidden', campo(m, 'titolariPerContoDelQuale').visibile === false);
check('other fields always visible', campo(m, 'nome').visibile === true);
campo(m, 'tipoRegistro').val = 'responsabile';
aggiornaVisibilita(m);
check('switch to processor: joint controllers hidden', campo(m, 'contitolari').visibile === false);
check('switch to processor: controllers-on-behalf visible', campo(m, 'titolariPerContoDelQuale').visibile === true);

console.log('2. Rows and write-back (processor record)');
const gT = campo(m, 'titolariPerContoDelQuale');
gT.righe.push(nuovaRigaGruppo('titolariPerContoDelQuale', { detail: loc.detail, enums: loc.enums }));
const riga = gT.righe[0];
check('row has 5 controls', riga.campi.length === 5, riga.campi.map((c) => c.chiave).join(','));
const set = (r, k, v) => { const c = r.campi.find((x) => x.chiave === k); if (c.isTestoBil) { c.valIt = v; } else { c.val = v; } };
set(riga, 'denominazione', 'Cliente S.p.A.');
set(riga, 'contatti', 'privacy@cliente.example');
set(riga, 'dpo', 'dpo@cliente.example');
set(riga, 'riferimentoContratto', 'Atto di nomina 2025');
const out = applyEditModel(clone(rec), m);
const t0 = out.titolariPerContoDelQuale[0];
check('record type saved', out.tipoRegistro === 'responsabile');
check('entry written', t0.denominazione.it === 'Cliente S.p.A.' && t0.contatti === 'privacy@cliente.example'
  && t0.rappresentante === '' && t0.dpo === 'dpo@cliente.example' && t0.riferimentoContratto.it === 'Atto di nomina 2025', JSON.stringify(t0));
check('record valid against the specification', PA(out), errs(PA));

console.log('3. Rows and write-back (controller record)');
const m2 = buildEditModel(clone(rec), deps);
const gC = campo(m2, 'contitolari');
gC.righe.push(nuovaRigaGruppo('contitolari', { detail: loc.detail, enums: loc.enums }));
check('row has 3 controls', gC.righe[0].campi.length === 3);
set(gC.righe[0], 'denominazione', 'Ente partner');
set(gC.righe[0], 'contatti', 'privacy@partner.example');
const out2 = applyEditModel(clone(rec), m2);
check('joint controller written', out2.contitolari.length === 1 && out2.contitolari[0].contatti === 'privacy@partner.example'
  && out2.contitolari[0].riferimentoAccordo.it === '');
check('record valid against the specification', PA(out2), errs(PA));

console.log('4. Detail view (used by PDF/XLSX/ODS exports)');
const labels = (r) => buildDettaglio(r, 'it', { detail: loc.detail, enums: loc.enums }).sezioni[0].campi.map((c) => c.label);
check('processor record shows controllers-on-behalf only',
  labels(out).includes(loc.detail.campi.titolariPerContoDelQuale) && !labels(out).includes(loc.detail.campi.contitolari));
check('controller record shows joint controllers only',
  labels(out2).includes(loc.detail.campi.contitolari) && !labels(out2).includes(loc.detail.campi.titolariPerContoDelQuale));
const g = buildDettaglio(out, 'it', { detail: loc.detail, enums: loc.enums }).sezioni[0].campi
  .find((c) => c.label === loc.detail.campi.titolariPerContoDelQuale);
const sub = g.gruppi[0].campi.map((c) => c.label + '=' + c.value);
check('detail lists the 5 sub-fields', g.gruppi[0].campi.length === 5, sub.join(' | '));
check('DPO value shown', sub.includes(loc.detail.campi.tcDpo + '=dpo@cliente.example'));

console.log('5. Contextual GDPR guidance');
for (const [lang, L] of [['it', localeIt], ['en', localeEn]]) {
  const G = L.guida || {};
  const dg = { lingue: ['it', 'en'], detail: L.detail, enums: L.enums, guida: G };
  const mg = buildEditModel(clone(rec), dg);
  const chiavi = new Set();
  for (const sez of mg.sezioni) {
    for (const c of sez.campi) {
      chiavi.add(c.chiave);
      (c.figli || []).forEach((f) => chiavi.add(f.chiave));
      if (c.isGruppi) nuovaRigaGruppo(c.gruppoTipo, dg).campi.forEach((sc) => chiavi.add(c.gruppoTipo + '.' + sc.chiave));
    }
  }
  const orfane = Object.keys(G).filter((k) => k !== '_pulsante' && !chiavi.has(k));
  check(`guidance keys match editor fields (${lang})`, orfane.length === 0, orfane.join(', '));
  check(`guidance button label present (${lang})`, typeof G._pulsante === 'string' && G._pulsante.length > 0);
  const conTesto = mg.sezioni.flatMap((s) => s.campi).filter((c) => c.haGuida);
  check(`fields with guidance (${lang}): ${conTesto.length}`, conTesto.length > 0);
  check(`guidance controls carry id and accessible name (${lang})`,
    conTesto.every((c) => c.idGuida && c.ariaGuida.startsWith(G._pulsante + ': ' ) && c.guida.length > 20));
}
const chiaviIt = Object.keys(localeIt.guida || {}).sort();
const chiaviEn = Object.keys(localeEn.guida || {}).sort();
check('same guidance keys in Italian and English', JSON.stringify(chiaviIt) === JSON.stringify(chiaviEn),
  chiaviIt.filter((k) => !chiaviEn.includes(k)).concat(chiaviEn.filter((k) => !chiaviIt.includes(k))).join(', '));
const dgi = { lingue: ['it', 'en'], detail: localeIt.detail, enums: localeIt.enums, guida: localeIt.guida };
const m5 = buildEditModel(clone(rec), dgi);
const fin = m5.sezioni.flatMap((s) => s.campi).find((c) => c.chiave === 'finalita');
check('toggle by id opens and closes the guidance', (() => {
  const c = trovaPerIdGuida(m5, fin.idGuida); if (!c || c.guidaAperta) return false;
  c.guidaAperta = !c.guidaAperta; const open = fin.guidaAperta === true;
  c.guidaAperta = !c.guidaAperta; return open && fin.guidaAperta === false;
})());
const gc = m5.sezioni[0].campi.find((c) => c.chiave === 'contitolari');
const rigaNuova = nuovaRigaGruppo('contitolari', dgi);
const acc = rigaNuova.campi.find((x) => x.chiave === 'riferimentoAccordo');
check('new group rows get their guidance', acc.haGuida && trovaPerIdGuida({ sezioni: [{ campi: [{ ...gc, righe: [rigaNuova] }] }] }, acc.idGuida) === acc);
const ids = new Set();
let dup = 0;
for (const s of m5.sezioni) for (const c of s.campi) { if (ids.has(c.idGuida)) dup++; ids.add(c.idGuida); }
check('guidance ids are unique', dup === 0);

// ---------------------------------------------------------------------------
// 6. Names of repeated items and of the add/remove buttons (screen readers)
// ---------------------------------------------------------------------------
console.log('6. Names of repeated items and buttons');
for (const [lang, loc] of [['it', localeIt], ['en', localeEn]]) {
  const U = loc.ui;
  const az = { aggiungiVoce: U.editorAggiungiVoce, aggiungiElemento: U.editorAggiungiElemento, rimuovi: U.editorRimuovi };
  const mm = buildEditModel(clone(rec), { lingue: ['it', 'en'], detail: loc.detail, enums: loc.enums, guida: loc.guida, azioni: az });
  const campi = mm.sezioni.flatMap((s) => s.campi);
  const liste = campi.filter((c) => c.isListaBil);
  const gruppi = campi.filter((c) => c.isGruppi);
  check(`every list and group has a named add button (${lang})`,
    liste.every((c) => c.ariaAggiungi === az.aggiungiVoce + ': ' + c.label)
    && gruppi.every((c) => c.ariaAggiungi === az.aggiungiElemento + ': ' + c.label));
  check(`list items are numbered, with named remove buttons (${lang})`,
    liste.every((c) => c.voci.every((v, i) => v.ariaIt === `${c.label}, ${i + 1} (IT)` && v.ariaEn === `${c.label}, ${i + 1} (EN)`
      && v.ariaRimuovi === `${az.rimuovi}: ${c.label}, ${i + 1}`)));
  check(`group rows are named groups, with named remove buttons (${lang})`,
    gruppi.every((c) => c.righe.every((r, i) => r.ariaGruppo === `${c.voceLabel || c.label}, ${i + 1}`
      && r.ariaRimuovi === `${az.rimuovi}: ${r.ariaGruppo}`)));
  const fin6 = liste.find((c) => c.chiave === 'finalita');
  fin6.voci.push(nuovaVoceLista()); fin6.voci.push(nuovaVoceLista()); numeraVoci(fin6, az);
  fin6.voci.splice(0, 1); numeraVoci(fin6, az);
  check(`numbering is updated after adding and removing items (${lang})`,
    fin6.voci.every((v, i) => v.ariaRimuovi.endsWith(', ' + (i + 1))));
  const ct6 = gruppi.find((c) => c.chiave === 'contitolari');
  ct6.righe.push(nuovaRigaGruppo('contitolari', { detail: loc.detail, enums: loc.enums, guida: loc.guida })); numeraVoci(ct6, az);
  check(`new group rows are named (${lang})`, ct6.righe.every((r, i) => r.ariaGruppo.endsWith(', ' + (i + 1))));
}

console.log('7. Interface language change in the editor');
{
  const catalogo = JSON.parse(readFileSync(new URL('../public/data/templates.json', import.meta.url), 'utf8'));
  const depsLingua = (l, lingua, regime) => ({ lingue: ['it', 'en'], detail: l.detail, enums: l.enums, guida: l.guida,
    azioni: { aggiungiVoce: 'add item ' + lingua, aggiungiElemento: 'add entry ' + lingua, rimuovi: 'remove ' + lingua },
    regime, noteObbligo: (l.obbligo && l.obbligo.note) || {} });
  // Labels and structure without the state of the interface (idGuida is renumbered).
  const STATO = new Set(['aperta', 'guidaAperta', 'idGuida']);
  const firma = (m) => JSON.stringify(m, (k, v) => (STATO.has(k) ? undefined : v));
  const stato = (m) => JSON.stringify(m.sezioni.map((s) => [s.aperta, s.campi.map((c) => [c.guidaAperta,
    (c.figli || []).map((f) => f.guidaAperta), (c.righe || []).map((r) => r.campi.map((sc) => sc.guidaAperta))])]));
  // Unsaved changes of every kind, and a state of the interface that is not the default one.
  function modifica(m, l) {
    const campi = m.sezioni.flatMap((s) => s.campi);
    const testo = campi.find((c) => c.isTestoBil);
    if (testo) { testo.valIt += ' [modificato]'; testo.valEn += ' [changed]'; }
    const lista = campi.find((c) => c.isListaBil);
    if (lista) { lista.voci.push(nuovaVoceLista()); lista.voci.push({ valIt: 'voce nuova', valEn: 'new item' }); }
    const gruppo = campi.find((c) => c.isGruppi && c.gruppoTipo);
    if (gruppo) gruppo.righe.push(nuovaRigaGruppo(gruppo.gruppoTipo, { detail: l.detail, enums: l.enums, guida: l.guida }));
    const multi = campi.find((c) => c.tipo === 'enumN' && c.opzioni.length);
    if (multi) multi.opzioni[0].sel = !multi.opzioni[0].sel;
    const interruttore = campi.find((c) => c.tipo === 'bool');
    if (interruttore) interruttore.val = !interruttore.val;
    m.sezioni.forEach((s, i) => { s.aperta = (i % 2 === 1); });
    const conGuida = campi.find((c) => c.haGuida);
    if (conGuida) conGuida.guidaAperta = true;
    const inRiga = (gruppo && gruppo.righe[0]) ? gruppo.righe[0].campi.find((sc) => sc.haGuida) : null;
    if (inRiga) inRiga.guidaAperta = true;
  }
  const nonRicostruiti = [];
  const valoriDiversi = [];
  const etichetteErrate = [];
  const statoPerso = [];
  const baseModificata = [];
  const ritornoDiverso = [];
  let casi = 0;
  for (const t of catalogo.templates) {
    for (const tipo of Object.values(TIPO_REGISTRO)) {
      for (const regime of ['vigente', 'omnibus4']) {
        casi++;
        const caso = `${t.templateId}/${tipo}/${regime}`;
        const rec = processingActivityFromTemplate(t, { id: 'pa-' + t.templateId, tipoRegistro: tipo, catalogVersion: catalogo.version });
        const base = JSON.stringify(rec);
        const mIt = buildEditModel(clone(rec), depsLingua(localeIt, 'it', regime));
        modifica(mIt, localeIt);
        const atteso = applyEditModel(clone(rec), mIt);
        const statoIt = stato(mIt);
        const mEn = rilocalizzaEditModel(mIt, rec, depsLingua(localeEn, 'en', regime));
        if (mEn === mIt) { nonRicostruiti.push(caso); continue; }
        if (!isDeepStrictEqual(applyEditModel(clone(rec), mEn), atteso)) valoriDiversi.push(caso);
        const firmaEn = firma(mEn);
        if (firmaEn !== firma(buildEditModel(clone(atteso), depsLingua(localeEn, 'en', regime)))
          || firmaEn === firma(buildEditModel(clone(atteso), depsLingua(localeIt, 'it', regime)))) etichetteErrate.push(caso);
        if (stato(mEn) !== statoIt) statoPerso.push(caso);
        if (JSON.stringify(rec) !== base) baseModificata.push(caso);
        const mIt2 = rilocalizzaEditModel(mEn, rec, depsLingua(localeIt, 'it', regime));
        if (!isDeepStrictEqual(applyEditModel(clone(rec), mIt2), atteso) || stato(mIt2) !== statoIt) ritornoDiverso.push(caso);
      }
    }
  }
  const primi = (a) => a.slice(0, 5).join(', ');
  check(`the model is rebuilt in the new language (${casi} cases: templates x types of record x versions of Art. 30(5))`,
    nonRicostruiti.length === 0, primi(nonRicostruiti));
  check('every value, including unsaved changes, is kept (same record as saving)', valoriDiversi.length === 0, primi(valoriDiversi));
  check('the labels are those of an editor opened in the new language', etichetteErrate.length === 0, primi(etichetteErrate));
  check('open sections and open guidance panels are kept', statoPerso.length === 0, primi(statoPerso));
  check('the stored record is not modified', baseModificata.length === 0, primi(baseModificata));
  check('back to Italian: same values and same state', ritornoDiverso.length === 0, primi(ritornoDiverso));
  const rec0 = processingActivityFromTemplate(catalogo.templates[0], { id: 'pa-0' });
  const m0 = buildEditModel(clone(rec0), depsLingua(localeIt, 'it', 'vigente'));
  const finto = { ...m0, sezioni: [...m0.sezioni, { id: 'finta', campi: [] }] };
  check('different structure: the current model is kept unchanged',
    rilocalizzaEditModel(finto, rec0, depsLingua(localeEn, 'en', 'vigente')) === finto);
  check('no model: nothing is rebuilt', rilocalizzaEditModel(null, rec0, depsLingua(localeEn, 'en', 'vigente')) === null);
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
