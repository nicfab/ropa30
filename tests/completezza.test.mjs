/*
 * ropa30 — tests/completezza.test.mjs
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Copyright (C) 2026 Nicola Fabiano
 * Additional terms under Section 7 of the AGPL-3.0 apply: see ADDITIONAL-TERMS.md
 *
 * Tests of the completeness check of the record (public/js/completezza.js):
 *   1. the rules match the x-gdpr mapping of the data specification, and every
 *      field mapped as mandatory, where-applicable or where-possible has a rule;
 *   2. provisions are formatted in the Italian and English styles;
 *   3. controller's record: empty, complete and partial activities, template
 *      placeholders;
 *   4. processor's record;
 *   5. the organisation keeping the record;
 *   6. summary, and inputs never modified.
 *
 *   node tests/completezza.test.mjs
 */

import { readFileSync } from 'node:fs';

import { createDefaultProcessingActivity, createDefaultSettings } from '../public/js/schema.js';
import {
  ESITO_COMPLETEZZA, REGOLE, verificaAttivita, verificaOrganizzazione,
  riepilogaCompletezza, formattaDisposizione
} from '../public/js/completezza.js';

let passed = 0;
let failed = 0;
function check(label, ok, detail) {
  if (ok) { passed++; console.log('  ok   ' + label); }
  else { failed++; console.log('  FAIL ' + label + (detail ? '\n       ' + detail : '')); }
}

const SCHEMA_DIR = new URL('../public/schema/v1/', import.meta.url);
const leggi = (f) => JSON.parse(readFileSync(new URL(f, SCHEMA_DIR), 'utf8'));
const REGISTRO = { titolare: 'controller', responsabile: 'processor' };
const B = (it, en = it) => ({ it, en });
const voci = (ris, percorso) => ris.voci.filter((v) => v.percorso === percorso);
const PA = (c) => 'processingActivity.' + c;

// A controller's activity with every element required by Art. 30(1) filled in.
function completa(r) {
  Object.assign(r, {
    finalita: [B('Gestione del rapporto di lavoro', 'Employment management')],
    categorieInteressati: [B('Dipendenti', 'Employees')],
    categorieDati: [B('Dati anagrafici', 'Personal details')],
    categorieDestinatari: [B('Consulente del lavoro', 'Payroll consultant')]
  });
  r.tempiConservazione.periodo = B('10 anni dalla cessazione', '10 years after termination');
  r.misureSicurezza.tecniche = [B('Cifratura', 'Encryption')];
  return r;
}

// ---------------------------------------------------------------------------
// 1. Rules and the x-gdpr mapping
// ---------------------------------------------------------------------------
// Walks the whole schema (properties, $defs, allOf, if/then, items, ...): the
// path grows only through `properties`, so it matches the field names.
function raccogli(nodo, percorso, out) {
  if (Array.isArray(nodo)) {
    for (const el of nodo) raccogli(el, percorso, out);
    return out;
  }
  if (!nodo || typeof nodo !== 'object') return out;
  for (const [k, v] of Object.entries(nodo)) {
    if (k === 'properties' && v && typeof v === 'object') {
      for (const [nome, figlio] of Object.entries(v)) {
        const p = percorso + '.' + nome;
        for (const e of ((figlio && figlio['x-gdpr']) || [])) {
          if (!out.some((o) => o.percorso === p && o.register === e.register)) {
            out.push({ percorso: p, register: e.register, provision: e.provision || '', requirement: e.requirement });
          }
        }
        raccogli(figlio, p, out);
      }
    } else if (k !== 'x-gdpr' && v && typeof v === 'object') {
      raccogli(v, percorso, out);
    }
  }
  return out;
}
const mappatura = [
  ...raccogli(leggi('processing-activity.schema.json'), 'processingActivity', []),
  ...raccogli(leggi('settings.schema.json'), 'settings', [])
];

console.log('1. Rules and the x-gdpr mapping');
check('rules defined', Array.isArray(REGOLE) && REGOLE.length > 0);
for (const r of REGOLE) {
  for (const reg of r.registri) {
    const e = mappatura.find((m) => m.percorso === r.percorso && m.register === REGISTRO[reg]);
    check(`${r.percorso} (${reg}): ${r.requisito}, ${r.disposizione[reg]}`,
      !!e && e.requirement === r.requisito && e.provision === r.disposizione[reg],
      e ? `x-gdpr: ${e.requirement}, ${e.provision}` : 'no x-gdpr entry');
  }
}
const daCoprire = mappatura.filter((m) => m.requirement !== 'supplementary');
const scoperti = daCoprire.filter((m) => !REGOLE.some((r) =>
  r.percorso === m.percorso && r.registri.some((reg) => REGISTRO[reg] === m.register)));
check(`every non-supplementary x-gdpr entry has a rule (${daCoprire.length})`, scoperti.length === 0,
  scoperti.map((m) => m.percorso + ' ' + m.register).join('; '));

// ---------------------------------------------------------------------------
// 2. Provisions in the Italian and English styles
// ---------------------------------------------------------------------------
console.log('2. Provisions');
check('it: Art. 30(1)(b) -> art. 30, par. 1, lett. b', formattaDisposizione('Art. 30(1)(b)', 'it') === 'art. 30, par. 1, lett. b');
check('it: Art. 30(2)(a) -> art. 30, par. 2, lett. a', formattaDisposizione('Art. 30(2)(a)', 'it') === 'art. 30, par. 2, lett. a');
check('en: Art. 30(1)(g) unchanged', formattaDisposizione('Art. 30(1)(g)', 'en') === 'Art. 30(1)(g)');

// ---------------------------------------------------------------------------
// 3. Controller's record
// ---------------------------------------------------------------------------
console.log("3. Controller's record");
{
  const ris = verificaAttivita(createDefaultProcessingActivity({ id: 'a' }));
  check('empty activity: to be completed', ris.stato === ESITO_COMPLETEZZA.DA_COMPLETARE);
  for (const c of ['finalita', 'categorieInteressati', 'categorieDati', 'categorieDestinatari']) {
    const v = voci(ris, PA(c));
    check(`empty ${c}: to be completed`, v.length === 1 && v[0].esito === ESITO_COMPLETEZZA.DA_COMPLETARE);
  }
  for (const c of ['tempiConservazione', 'misureSicurezza']) {
    const v = voci(ris, PA(c));
    check(`empty ${c}: to be checked`, v.length === 1 && v[0].esito === ESITO_COMPLETEZZA.DA_VERIFICARE);
  }
  check('empty where-applicable lists (joint controllers, transfers): no item',
    voci(ris, PA('contitolari')).length === 0 && voci(ris, PA('trasferimentiExtraUE')).length === 0);
  check('fields not required of the controller (name, description): no item',
    voci(ris, PA('nome')).length === 0 && voci(ris, PA('descrizione')).length === 0);
  const f = voci(ris, PA('finalita'))[0];
  check('item carries register, requirement and provision',
    !!f && f.registro === 'titolare' && f.requisito === 'mandatory' && f.disposizione === 'Art. 30(1)(b)');
}
{
  const ris = verificaAttivita(completa(createDefaultProcessingActivity({ id: 'b' })));
  check('complete activity', ris.stato === ESITO_COMPLETEZZA.COMPLETA && ris.voci.length === 0, JSON.stringify(ris.voci));
}
{
  const r = completa(createDefaultProcessingActivity({ id: 'c' }));
  r.finalita = [{ it: '', en: 'Payroll' }];
  check('a list filled in one language only counts as filled', voci(verificaAttivita(r), PA('finalita')).length === 0);
  r.finalita = [{ it: '  ', en: '' }];
  check('a list of blank items counts as empty', voci(verificaAttivita(r), PA('finalita')).length === 1);
}
{
  const r = completa(createDefaultProcessingActivity({ id: 'd' }));
  r.tempiConservazione.periodo = B('');
  r.tempiConservazione.criteri = B('Fino alla cessazione del rapporto', 'Until the end of the relationship');
  check('retention: criteria without a period are enough', voci(verificaAttivita(r), PA('tempiConservazione')).length === 0);
  r.tempiConservazione.criteri = B('');
  const v = voci(verificaAttivita(r), PA('tempiConservazione'));
  check('retention: period and criteria empty, to be checked (Art. 30(1)(f))',
    v.length === 1 && v[0].esito === ESITO_COMPLETEZZA.DA_VERIFICARE && v[0].disposizione === 'Art. 30(1)(f)');
}
{
  const r = completa(createDefaultProcessingActivity({ id: 'e' }));
  r.misureSicurezza = { tecniche: [], organizzative: [], rinvioDocumentale: B('Documento sulla sicurezza, rev. 3', 'Security policy, rev. 3') };
  check('security: a reference to documentation is enough', voci(verificaAttivita(r), PA('misureSicurezza')).length === 0);
}
{
  const r = completa(createDefaultProcessingActivity({ id: 'f' }));
  r.contitolari = [
    { denominazione: B('Partner S.p.A.'), contatti: 'privacy@partner.it', riferimentoAccordo: B('') },
    { denominazione: B('Altro S.r.l.'), contatti: '', riferimentoAccordo: B('') }
  ];
  const v = voci(verificaAttivita(r), PA('contitolari'));
  check('joint controller 2 without contact details: to be completed (Art. 30(1)(a))',
    v.length === 1 && v[0].voce === 2 && v[0].esito === ESITO_COMPLETEZZA.DA_COMPLETARE && v[0].disposizione === 'Art. 30(1)(a)',
    JSON.stringify(v));
}
{
  const r = completa(createDefaultProcessingActivity({ id: 'g' }));
  r.trasferimentiExtraUE = [
    { paese: B(''), garanziaApplicata: 'scc', riferimentoDocumentazione: B('') },
    { paese: B('Stati Uniti', 'United States'), garanziaApplicata: 'da_verificare', riferimentoDocumentazione: B('') },
    { paese: B('Svizzera', 'Switzerland'), garanziaApplicata: 'decisione_adeguatezza', riferimentoDocumentazione: B('') }
  ];
  const ris = verificaAttivita(r);
  const v = voci(ris, PA('trasferimentiExtraUE'));
  check('transfer 1 without country: to be completed', v.some((x) => x.voce === 1 && x.esito === ESITO_COMPLETEZZA.DA_COMPLETARE));
  check('transfer 2 with safeguard to be verified: to be checked', v.some((x) => x.voce === 2 && x.esito === ESITO_COMPLETEZZA.DA_VERIFICARE));
  check('transfer 3 with an adequacy decision: no item', !v.some((x) => x.voce === 3));
  check('status: "to be completed" prevails over "to be checked"', ris.stato === ESITO_COMPLETEZZA.DA_COMPLETARE);
}
{
  // Template placeholders: a text still to be replaced counts as empty.
  const r = completa(createDefaultProcessingActivity({ id: 'h' }));
  r.trasferimentiExtraUE = [{ paese: B('[Verificare in base al fornitore scelto]', '[To be verified based on the chosen provider]'),
    garanziaApplicata: 'scc', riferimentoDocumentazione: B('') }];
  const paese = () => voci(verificaAttivita(r), PA('trasferimentiExtraUE'));
  let v = paese();
  check('placeholder only, in both languages: to be completed (Art. 30(1)(e))',
    v.length === 1 && v[0].voce === 1 && v[0].esito === ESITO_COMPLETEZZA.DA_COMPLETARE, JSON.stringify(v));
  r.trasferimentiExtraUE[0].paese = B('  [Paese]  ', '');
  check('placeholder surrounded by spaces: to be completed', paese().length === 1);
  r.trasferimentiExtraUE[0].paese = { it: '[Paese]', en: 'United States' };
  check('placeholder in one language, text in the other: filled', paese().length === 0);
  r.trasferimentiExtraUE[0].paese = B('Stati Uniti [da confermare]', 'United States [to be confirmed]');
  check('text containing a placeholder: filled', paese().length === 0);
  r.trasferimentiExtraUE[0].paese = B('[USA] e [Canada]', '[USA] and [Canada]');
  check('two bracketed parts are not a single placeholder: filled', paese().length === 0);
  r.categorieDestinatari = [B('[Inserire le categorie di destinatari]', '[Enter the categories of recipients]')];
  v = voci(verificaAttivita(r), PA('categorieDestinatari'));
  check('list made only of placeholders: to be completed (Art. 30(1)(d))',
    v.length === 1 && v[0].esito === ESITO_COMPLETEZZA.DA_COMPLETARE);
  r.misureSicurezza = { tecniche: [], organizzative: [], rinvioDocumentale: B('[Rinvio alla policy di sicurezza]', '[Refer to the security policy]') };
  v = voci(verificaAttivita(r), PA('misureSicurezza'));
  check('security: a placeholder reference is not enough, to be checked (Art. 30(1)(g))',
    v.length === 1 && v[0].esito === ESITO_COMPLETEZZA.DA_VERIFICARE);
}

// ---------------------------------------------------------------------------
// 4. Processor's record
// ---------------------------------------------------------------------------
console.log("4. Processor's record");
{
  const r = createDefaultProcessingActivity({ id: 'p' });
  r.tipoRegistro = 'responsabile';
  const ris = verificaAttivita(r);
  for (const c of ['titolariPerContoDelQuale', 'nome', 'descrizione']) {
    check(`empty ${c}: to be completed`,
      voci(ris, PA(c)).some((v) => v.esito === ESITO_COMPLETEZZA.DA_COMPLETARE && v.registro === 'responsabile'));
  }
  check('empty security measures: to be checked (Art. 30(2)(d))',
    voci(ris, PA('misureSicurezza')).some((v) => v.esito === ESITO_COMPLETEZZA.DA_VERIFICARE && v.disposizione === 'Art. 30(2)(d)'));
  check('purposes, data subjects, recipients and retention not checked',
    ['finalita', 'categorieInteressati', 'categorieDati', 'categorieDestinatari', 'tempiConservazione']
      .every((c) => voci(ris, PA(c)).length === 0));
}
{
  const r = createDefaultProcessingActivity({ id: 'q' });
  r.tipoRegistro = 'responsabile';
  r.nome = B('Elaborazione paghe', 'Payroll processing');
  r.descrizione = B('Elaborazione delle buste paga per conto dei clienti', 'Payroll processing on behalf of clients');
  r.titolariPerContoDelQuale = [{ denominazione: B('Cliente S.r.l.'), contatti: '', rappresentante: '', dpo: '', riferimentoContratto: B('') }];
  r.misureSicurezza.organizzative = [B('Istruzioni al personale', 'Staff instructions')];
  const v = voci(verificaAttivita(r), PA('titolariPerContoDelQuale'));
  check('controller 1 without contact details: to be completed (Art. 30(2)(a))',
    v.length === 1 && v[0].voce === 1 && v[0].esito === ESITO_COMPLETEZZA.DA_COMPLETARE && v[0].disposizione === 'Art. 30(2)(a)',
    JSON.stringify(v));
  r.titolariPerContoDelQuale[0].contatti = 'privacy@cliente.it';
  const ris = verificaAttivita(r);
  check('complete processor activity', ris.stato === ESITO_COMPLETEZZA.COMPLETA, JSON.stringify(ris.voci));
}

// ---------------------------------------------------------------------------
// 5. Organisation keeping the record
// ---------------------------------------------------------------------------
console.log('5. Organisation keeping the record');
{
  const s = createDefaultSettings();
  for (const reg of ['titolare', 'responsabile']) {
    const ris = verificaOrganizzazione(s, reg);
    const prov = reg === 'titolare' ? 'Art. 30(1)(a)' : 'Art. 30(2)(a)';
    for (const p of ['settings.titolare.denominazione', 'settings.titolare.indirizzo', 'settings.titolare.email']) {
      check(`${reg}: empty ${p.split('.').pop()} to be completed (${prov})`,
        ris.voci.some((v) => v.percorso === p && v.esito === ESITO_COMPLETEZZA.DA_COMPLETARE && v.disposizione === prov));
    }
    check(`${reg}: no representative and no DPO declared, no item`,
      !ris.voci.some((v) => v.percorso === 'settings.titolare.rappresentante' || v.percorso === 'settings.dpo'));
  }
  s.titolare.denominazione = 'Studio Esempio S.r.l.';
  s.titolare.indirizzo.citta = 'Foggia';
  s.titolare.indirizzo.paese = 'IT';
  s.titolare.email = 'privacy@esempio.it';
  let ris = verificaOrganizzazione(s, 'titolare');
  check('organisation complete', ris.stato === ESITO_COMPLETEZZA.COMPLETA, JSON.stringify(ris.voci));
  s.titolare.indirizzo.citta = '';
  check('seat without city: to be completed',
    verificaOrganizzazione(s, 'titolare').voci.some((v) => v.percorso === 'settings.titolare.indirizzo'));
  s.titolare.indirizzo.citta = 'Foggia';
  s.titolare.rappresentante = { presente: true, denominazione: 'EU Representative Ltd', contatto: '' };
  check('representative declared without contact details: to be completed',
    verificaOrganizzazione(s, 'titolare').voci.some((v) => v.percorso === 'settings.titolare.rappresentante' && v.esito === ESITO_COMPLETEZZA.DA_COMPLETARE));
  s.titolare.rappresentante.contatto = 'rep@example.eu';
  s.dpo.nominato = true;
  s.dpo.nome = 'Mario Rossi';
  check('DPO designated without any contact details: to be completed',
    verificaOrganizzazione(s, 'titolare').voci.some((v) => v.percorso === 'settings.dpo' && v.esito === ESITO_COMPLETEZZA.DA_COMPLETARE));
  s.dpo.contattoPubblico = 'dpo@esempio.it';
  ris = verificaOrganizzazione(s, 'titolare');
  check('DPO with a published contact: complete', ris.stato === ESITO_COMPLETEZZA.COMPLETA, JSON.stringify(ris.voci));
  s.titolare.email = '[Inserire l\u2019indirizzo email]';
  check('organisation: placeholder e-mail address to be completed',
    verificaOrganizzazione(s, 'titolare').voci.some((v) => v.percorso === 'settings.titolare.email' && v.esito === ESITO_COMPLETEZZA.DA_COMPLETARE));
}

// ---------------------------------------------------------------------------
// 6. Summary, and inputs never modified
// ---------------------------------------------------------------------------
console.log('6. Summary and purity');
{
  const a = verificaAttivita(createDefaultProcessingActivity({ id: 'x' }));              // to complete and to check
  const b = verificaAttivita(completa(createDefaultProcessingActivity({ id: 'y' })));    // complete
  const r = completa(createDefaultProcessingActivity({ id: 'z' }));
  r.tempiConservazione.periodo = B('');
  const c = verificaAttivita(r);                                                         // to check only
  const s = riepilogaCompletezza([a, b, c]);
  check('summary: 1 activity to complete, 2 to check', s.attivitaDaCompletare === 1 && s.attivitaDaVerificare === 2, JSON.stringify(s));

  const rec = createDefaultProcessingActivity({ id: 'w' });
  const copia = JSON.stringify(rec);
  verificaAttivita(rec);
  check('input record not modified', JSON.stringify(rec) === copia);
  const st = createDefaultSettings();
  const cs = JSON.stringify(st);
  verificaOrganizzazione(st, 'titolare');
  check('input settings not modified', JSON.stringify(st) === cs);
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
