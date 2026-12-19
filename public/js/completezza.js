/*
 * ropa30 — completezza.js
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Copyright (C) 2026 Nicola Fabiano
 * Additional terms under Section 7 of the AGPL-3.0 apply: see ADDITIONAL-TERMS.md
 *
 * PURE module: completeness check of the record of processing activities
 * against the contents required by Art. 30 GDPR. No Alpine, no DOM, no window:
 * unit-testable in Node.
 *
 * The rules mirror the x-gdpr mapping of the ROPA30 data specification
 * (public/schema/v1); tests/completezza.test.mjs checks that they match it and
 * that every field mapped as mandatory, where-applicable or where-possible has
 * a rule.
 *   mandatory         empty                  -> 'da_completare'
 *   where-possible    empty                  -> 'da_verificare'
 *   where-applicable  empty                  -> no item (absence is legitimate);
 *                     entries that are present are checked for consistency
 *   supplementary     not checked
 *
 * The check is language-neutral: a bilingual text counts as filled if either
 * language is filled. A text that consists only of a template placeholder in
 * square brackets, such as "[Insert the name of the provider]", counts as
 * empty. Missing translations are counted by the exporters, with the rule of
 * the detail view. The result is informative and does not constitute legal
 * advice.
 *
 * API
 *   ESITO_COMPLETEZZA, REQUISITO               code lists
 *   REGOLE                                     rules: { ambito, percorso, registri,
 *                                              requisito, disposizione: {registro: provision} }
 *   verificaAttivita(record)                   -> { stato, voci }
 *   verificaOrganizzazione(settings, registro) -> { stato, voci }
 *   riepilogaCompletezza(risultati)            -> { attivitaDaCompletare, attivitaDaVerificare }
 *   formattaDisposizione(provision, lang)      -> 'art. 30, par. 1, lett. b' | 'Art. 30(1)(b)'
 *
 *   voce = { percorso, registro, requisito, disposizione, esito, voce? }
 *          voce (1-based) identifies an entry of a repeated group.
 */

export const ESITO_COMPLETEZZA = Object.freeze({
  COMPLETA: 'completa',
  DA_COMPLETARE: 'da_completare',
  DA_VERIFICARE: 'da_verificare'
});

export const REQUISITO = Object.freeze({
  OBBLIGATORIO: 'mandatory',
  OVE_APPLICABILE: 'where-applicable',
  OVE_POSSIBILE: 'where-possible'
});

const { DA_COMPLETARE, DA_VERIFICARE, COMPLETA } = ESITO_COMPLETEZZA;
const ENTRAMBI = ['titolare', 'responsabile'];
const ORGANIZZAZIONE = { titolare: 'Art. 30(1)(a)', responsabile: 'Art. 30(2)(a)' };

// ---------------------------------------------------------------------------
// Helpers (pure)
// ---------------------------------------------------------------------------

// Template placeholder: the whole text within one pair of square brackets.
const SEGNAPOSTO = /^\[[^\[\]]*\]$/;

// A text with content: neither blank nor only a template placeholder.
function testoCompilato(s) {
  const t = s.trim();
  return t !== '' && !SEGNAPOSTO.test(t);
}

// A plain string or a bilingual {it,en} text, filled in at least one language.
function compilato(v) {
  if (typeof v === 'string') return testoCompilato(v);
  if (v && typeof v === 'object') {
    return ['it', 'en'].some((l) => typeof v[l] === 'string' && testoCompilato(v[l]));
  }
  return false;
}

// A list with at least one filled item.
function listaCompilata(arr) {
  return Array.isArray(arr) && arr.some(compilato);
}

function elenco(arr) {
  return Array.isArray(arr) ? arr : [];
}

function oggetto(v) {
  return (v && typeof v === 'object') ? v : {};
}

// Single result: [] if ok, otherwise one item with the given outcome.
function se(ok, esito) {
  return ok ? [] : [{ esito }];
}

// Entries of a repeated group lacking name or contact details.
function vociIncomplete(arr) {
  return elenco(arr)
    .map((el, i) => ({ el: oggetto(el), voce: i + 1 }))
    .filter(({ el }) => !(compilato(el.denominazione) && compilato(el.contatti)))
    .map(({ voce }) => ({ esito: DA_COMPLETARE, voce }));
}

function regola(ambito, percorso, registri, requisito, disposizione, controlla) {
  return Object.freeze({
    ambito, percorso,
    registri: Object.freeze(registri.slice()),
    requisito,
    disposizione: Object.freeze(Object.assign({}, disposizione)),
    controlla
  });
}

// ---------------------------------------------------------------------------
// Rules
// ---------------------------------------------------------------------------

export const REGOLE = Object.freeze([
  // ---- Organisation keeping the record (Art. 30(1)(a) / 30(2)(a)) ---------
  regola('organizzazione', 'settings.titolare.denominazione', ENTRAMBI, REQUISITO.OBBLIGATORIO, ORGANIZZAZIONE,
    (s) => se(compilato(oggetto(s.titolare).denominazione), DA_COMPLETARE)),
  regola('organizzazione', 'settings.titolare.indirizzo', ENTRAMBI, REQUISITO.OBBLIGATORIO, ORGANIZZAZIONE,
    (s) => {
      const ind = oggetto(oggetto(s.titolare).indirizzo);
      return se(compilato(ind.citta) && compilato(ind.paese), DA_COMPLETARE);
    }),
  regola('organizzazione', 'settings.titolare.email', ENTRAMBI, REQUISITO.OBBLIGATORIO, ORGANIZZAZIONE,
    (s) => se(compilato(oggetto(s.titolare).email), DA_COMPLETARE)),
  regola('organizzazione', 'settings.titolare.rappresentante', ENTRAMBI, REQUISITO.OVE_APPLICABILE, ORGANIZZAZIONE,
    (s) => {
      const rp = oggetto(oggetto(s.titolare).rappresentante);
      return rp.presente ? se(compilato(rp.denominazione) && compilato(rp.contatto), DA_COMPLETARE) : [];
    }),
  regola('organizzazione', 'settings.dpo', ENTRAMBI, REQUISITO.OVE_APPLICABILE, ORGANIZZAZIONE,
    (s) => {
      const d = oggetto(s.dpo);
      if (!d.nominato) return [];
      const contatto = ['email', 'pec', 'telefono', 'indirizzo', 'contattoPubblico'].some((k) => compilato(d[k]));
      return se(compilato(d.nome) && contatto, DA_COMPLETARE);
    }),

  // ---- Processing activity: parties (Art. 30(1)(a) / 30(2)(a)) -------------
  regola('attivita', 'processingActivity.contitolari', ['titolare'], REQUISITO.OVE_APPLICABILE,
    { titolare: 'Art. 30(1)(a)' },
    (r) => vociIncomplete(r.contitolari)),
  regola('attivita', 'processingActivity.titolariPerContoDelQuale', ['responsabile'], REQUISITO.OBBLIGATORIO,
    { responsabile: 'Art. 30(2)(a)' },
    (r) => (elenco(r.titolariPerContoDelQuale).length === 0
      ? [{ esito: DA_COMPLETARE }]
      : vociIncomplete(r.titolariPerContoDelQuale))),

  // ---- Processor: categories of processing (Art. 30(2)(b)) -----------------
  regola('attivita', 'processingActivity.nome', ['responsabile'], REQUISITO.OBBLIGATORIO,
    { responsabile: 'Art. 30(2)(b)' },
    (r) => se(compilato(r.nome), DA_COMPLETARE)),
  regola('attivita', 'processingActivity.descrizione', ['responsabile'], REQUISITO.OBBLIGATORIO,
    { responsabile: 'Art. 30(2)(b)' },
    (r) => se(compilato(r.descrizione), DA_COMPLETARE)),

  // ---- Controller: Art. 30(1)(b)-(d) ---------------------------------------
  regola('attivita', 'processingActivity.finalita', ['titolare'], REQUISITO.OBBLIGATORIO,
    { titolare: 'Art. 30(1)(b)' },
    (r) => se(listaCompilata(r.finalita), DA_COMPLETARE)),
  regola('attivita', 'processingActivity.categorieInteressati', ['titolare'], REQUISITO.OBBLIGATORIO,
    { titolare: 'Art. 30(1)(c)' },
    (r) => se(listaCompilata(r.categorieInteressati), DA_COMPLETARE)),
  regola('attivita', 'processingActivity.categorieDati', ['titolare'], REQUISITO.OBBLIGATORIO,
    { titolare: 'Art. 30(1)(c)' },
    (r) => se(listaCompilata(r.categorieDati), DA_COMPLETARE)),
  regola('attivita', 'processingActivity.categorieDestinatari', ['titolare'], REQUISITO.OBBLIGATORIO,
    { titolare: 'Art. 30(1)(d)' },
    (r) => se(listaCompilata(r.categorieDestinatari), DA_COMPLETARE)),

  // ---- Transfers (Art. 30(1)(e) / 30(2)(c)) --------------------------------
  regola('attivita', 'processingActivity.trasferimentiExtraUE', ENTRAMBI, REQUISITO.OVE_APPLICABILE,
    { titolare: 'Art. 30(1)(e)', responsabile: 'Art. 30(2)(c)' },
    (r) => {
      const out = [];
      elenco(r.trasferimentiExtraUE).forEach((el, i) => {
        const t = oggetto(el);
        if (!compilato(t.paese)) out.push({ esito: DA_COMPLETARE, voce: i + 1 });
        if (!t.garanziaApplicata || t.garanziaApplicata === 'da_verificare') {
          out.push({ esito: DA_VERIFICARE, voce: i + 1 });
        }
      });
      return out;
    }),

  // ---- Retention (Art. 30(1)(f), "where possible") -------------------------
  regola('attivita', 'processingActivity.tempiConservazione', ['titolare'], REQUISITO.OVE_POSSIBILE,
    { titolare: 'Art. 30(1)(f)' },
    (r) => {
      const c = oggetto(r.tempiConservazione);
      return se(compilato(c.periodo) || compilato(c.criteri), DA_VERIFICARE);
    }),

  // ---- Security measures (Art. 30(1)(g) / 30(2)(d), "where possible") ------
  regola('attivita', 'processingActivity.misureSicurezza', ENTRAMBI, REQUISITO.OVE_POSSIBILE,
    { titolare: 'Art. 30(1)(g)', responsabile: 'Art. 30(2)(d)' },
    (r) => {
      const m = oggetto(r.misureSicurezza);
      return se(listaCompilata(m.tecniche) || listaCompilata(m.organizzative) || compilato(m.rinvioDocumentale),
        DA_VERIFICARE);
    })
]);

// ---------------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------------

function statoDa(voci) {
  if (voci.some((v) => v.esito === DA_COMPLETARE)) return DA_COMPLETARE;
  if (voci.some((v) => v.esito === DA_VERIFICARE)) return DA_VERIFICARE;
  return COMPLETA;
}

function applica(ambito, dati, registro) {
  const voci = [];
  for (const rg of REGOLE) {
    if (rg.ambito !== ambito || rg.registri.indexOf(registro) === -1) continue;
    for (const e of rg.controlla(dati, registro)) {
      const v = {
        percorso: rg.percorso,
        registro,
        requisito: rg.requisito,
        disposizione: rg.disposizione[registro],
        esito: e.esito
      };
      if (e.voce) v.voce = e.voce;
      voci.push(v);
    }
  }
  return { stato: statoDa(voci), voci };
}

function registroDa(codice) {
  return codice === 'responsabile' ? 'responsabile' : 'titolare';
}

// Completeness of one processing activity (register taken from the record).
export function verificaAttivita(record) {
  const r = oggetto(record);
  return applica('attivita', r, registroDa(r.tipoRegistro));
}

// Completeness of the data of the organisation keeping the record.
export function verificaOrganizzazione(settings, registro) {
  return applica('organizzazione', oggetto(settings), registroDa(registro));
}

// Summary over the results of verificaAttivita(), as defined in the data
// specification (document-metadata.schema.json, "completezza"): an activity
// with both kinds of items counts in both totals.
export function riepilogaCompletezza(risultati) {
  const lista = elenco(risultati);
  return {
    attivitaDaCompletare: lista.filter((r) => elenco(r && r.voci).some((v) => v.esito === DA_COMPLETARE)).length,
    attivitaDaVerificare: lista.filter((r) => elenco(r && r.voci).some((v) => v.esito === DA_VERIFICARE)).length
  };
}

// Provision in the style of the language: Italian 'art. 30, par. 1, lett. b';
// English 'Art. 30(1)(b)' (the form used in the data specification).
export function formattaDisposizione(provision, lang) {
  const p = String(provision || '');
  if (lang !== 'it') return p;
  const m = /^Art\. (\d+)(?:\((\d+)\))?(?:\(([a-z])\))?$/.exec(p);
  if (!m) return p;
  return 'art. ' + m[1] + (m[2] ? ', par. ' + m[2] : '') + (m[3] ? ', lett. ' + m[3] : '');
}
