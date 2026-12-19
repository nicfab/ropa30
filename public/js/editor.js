/*
 * ropa30 — editor.js
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Copyright (C) 2026 Nicola Fabiano
 * Additional terms under Section 7 of the AGPL-3.0 apply: see ADDITIONAL-TERMS.md
 *
 * PURE write-side view-model for editing a processing activity (the twin of
 * detail.js, the read-side view-model). No Alpine, no DOM, no window: fully
 * unit-testable in Node.
 *
 * buildEditModel(record, { lingue, detail, enums })
 *   -> { sezioni:[{ id, titolo, ancora, indice, campi:[control,...] }], lingue }
 *   Each control is a FLAT object with WRITABLE value properties (valIt/valEn,
 *   val, opzioni[].sel, voci, righe): the CSP constraint validated by the C0
 *   spike (Alpine binds x-model onto object.property, incl. x-for items, NOT
 *   deep dotted paths into the record). Editable state lives in the controls;
 *   at save time the record is recomposed via applyEditModel().
 *
 * applyEditModel(record, editModel) -> record  (record is a clone; source safe)
 */

// --- Path helpers (dotted string -> nested access) ---
function getByPath(obj, path) {
  if (!path) return undefined;
  let cur = obj;
  for (const p of path.split('.')) { if (cur == null) return undefined; cur = cur[p]; }
  return cur;
}
function setByPath(obj, path, value) {
  const parts = path.split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i];
    if (cur[p] == null || typeof cur[p] !== 'object') cur[p] = {};
    cur = cur[p];
  }
  cur[parts[parts.length - 1]] = value;
}
function opzioniDa(mappa) {
  const m = mappa || {};
  return Object.keys(m).map((code) => ({ code, label: m[code] }));
}

// --- Control constructors ---
function ctlTestoBil(chiave, path, label, bil, multilinea) {
  const b = bil || {};
  return { chiave, tipo: 'testoBil', isTestoBil: true, path, label,
    valIt: b.it || '', valEn: b.en || '', multilinea: !!multilinea,
    ariaIt: (label || '') + ' (IT)', ariaEn: (label || '') + ' (EN)' };
}
function ctlPiano(chiave, path, label, val) {
  return { chiave, tipo: 'piano', isPiano: true, path, label, val: val || '', aria: label || '' };
}
function ctlData(chiave, path, label, val) {
  return { chiave, tipo: 'data', isData: true, path, label, val: val || '', aria: label || '' };
}
function ctlEnum1(chiave, path, label, val, mappa) {
  return { chiave, tipo: 'enum1', isEnum1: true, path, label, val: val || '', opzioni: opzioniDa(mappa), aria: label || '' };
}
function ctlEnumN(chiave, path, label, arr, mappa) {
  const sel = Array.isArray(arr) ? arr : [];
  const m = mappa || {};
  const opzioni = Object.keys(m).map((code) => ({ code, label: m[code], sel: sel.indexOf(code) !== -1 }));
  return { chiave, tipo: 'enumN', isEnumN: true, path, label, opzioni };
}
function ctlBool(chiave, path, label, val, figli) {
  const f = figli || [];
  return { chiave, tipo: 'bool', isBool: true, path, label, val: !!val, figli: f, haFigli: f.length > 0 };
}
function ctlListaBil(chiave, path, label, arr, gruppoTipo, multilinea) {
  const voci = (Array.isArray(arr) ? arr : []).map((b) => ({ valIt: (b && b.it) || '', valEn: (b && b.en) || '' }));
  return { chiave, tipo: 'listaBil', isListaBil: true, path, label, voci, gruppoTipo, multilinea: !!multilinea,
    ariaIt: (label || '') + ' (IT)', ariaEn: (label || '') + ' (EN)' };
}
// soloRegistro: '' (always shown) | 'titolare' | 'responsabile' (shown only for
// that type of record; see aggiornaVisibilita()).
function ctlGruppi(chiave, path, label, righe, gruppoTipo, voceLabel, soloRegistro) {
  return { chiave, tipo: 'gruppi', isGruppi: true, path, label, righe, gruppoTipo, voceLabel: voceLabel || label,
    soloRegistro: soloRegistro || '' };
}

// --- Group-row builders (render existing rows AND add blank ones) ---
function rigaResponsabile(entry, detail, titolo) {
  const C = detail.campi; const e = entry || {};
  return { rigaTitolo: titolo || '', campi: [
    ctlTestoBil('denominazione', '', C.reDenominazione, e.denominazione, false),
    ctlTestoBil('sede', '', C.reSede, e.sede, false),
    ctlTestoBil('finalita', '', C.reFinalita, e.finalita, true),
    ctlBool('accordoArt28Presente', '', C.reAccordoArt28, e.accordoArt28Presente),
    ctlTestoBil('riferimentoContratto', '', C.reRiferimentoContratto, e.riferimentoContratto, false),
    ctlTestoBil('notaRuoloPrivacy', '', C.reNotaRuolo, e.notaRuoloPrivacy, true)
  ] };
}
function rigaTrasferimento(entry, detail, enums, titolo) {
  const C = detail.campi; const e = entry || {};
  return { rigaTitolo: titolo || '', campi: [
    ctlTestoBil('paese', '', C.trPaese, e.paese, false),
    ctlEnum1('garanziaApplicata', '', C.trGaranzia, e.garanziaApplicata, enums.garanziaTrasferimento),
    ctlTestoBil('riferimentoDocumentazione', '', C.trRiferimento, e.riferimentoDocumentazione, true)
  ] };
}
// Art. 30(1)(a): joint controller (Art. 26), controller's record only.
function rigaContitolare(entry, detail, titolo) {
  const C = detail.campi; const e = entry || {};
  return { rigaTitolo: titolo || '', campi: [
    ctlTestoBil('denominazione', '', C.ctDenominazione, e.denominazione, false),
    ctlPiano('contatti', '', C.ctContatti, e.contatti),
    ctlTestoBil('riferimentoAccordo', '', C.ctRiferimentoAccordo, e.riferimentoAccordo, false)
  ] };
}
// Art. 30(2)(a): controller on whose behalf the processor acts, processor's record only.
function rigaTitolarePerConto(entry, detail, titolo) {
  const C = detail.campi; const e = entry || {};
  return { rigaTitolo: titolo || '', campi: [
    ctlTestoBil('denominazione', '', C.tcDenominazione, e.denominazione, false),
    ctlPiano('contatti', '', C.tcContatti, e.contatti),
    ctlPiano('rappresentante', '', C.tcRappresentante, e.rappresentante),
    ctlPiano('dpo', '', C.tcDpo, e.dpo),
    ctlTestoBil('riferimentoContratto', '', C.tcRiferimentoContratto, e.riferimentoContratto, false)
  ] };
}
function rigaUnitaOrganizzativa(entry, detail, titolo) {
  const C = detail.campi; const e = entry || {};
  return { rigaTitolo: titolo || '', campi: [
    ctlTestoBil('unita', '', C.uoUnita, e.unita, false)
  ] };
}
function righeDaArray(gruppoTipo, arr, detail, enums, baseLabel) {
  const a = Array.isArray(arr) ? arr : [];
  const tit = (i) => (baseLabel || '') + ' ' + (i + 1);
  if (gruppoTipo === 'responsabiliEsterni') return a.map((e, i) => rigaResponsabile(e, detail, tit(i)));
  if (gruppoTipo === 'trasferimentiExtraUE') return a.map((e, i) => rigaTrasferimento(e, detail, enums, tit(i)));
  if (gruppoTipo === 'unitaOrganizzativa') return a.map((e, i) => rigaUnitaOrganizzativa(e, detail, tit(i)));
  if (gruppoTipo === 'contitolari') return a.map((e, i) => rigaContitolare(e, detail, tit(i)));
  if (gruppoTipo === 'titolariPerContoDelQuale') return a.map((e, i) => rigaTitolarePerConto(e, detail, tit(i)));
  return [];
}

// --- buildEditModel: record -> 12-section edit model ---
export function buildEditModel(record, { lingue, detail, enums, guida, azioni, regime, noteObbligo }) {
  const r = record || {};
  const C = detail.campi;
  const S = detail.sezioni;
  const g = (p) => getByPath(r, p);
  const sezioni = [];

  // 1 — Identificazione
  sezioni.push({ id: 'identificazione', titolo: S.identificazione, campi: [
    ctlTestoBil('nome', 'nome', C.nome, g('nome'), false),
    ctlTestoBil('descrizione', 'descrizione', C.descrizione, g('descrizione'), true),
    ctlEnum1('tipoRegistro', 'tipoRegistro', C.tipoRegistro, g('tipoRegistro'), enums.tipoRegistro),
    ctlGruppi('contitolari', 'contitolari', C.contitolari, righeDaArray('contitolari', g('contitolari'), detail, enums, C.contitolari), 'contitolari', C.contitolari, 'titolare'),
    ctlGruppi('titolariPerContoDelQuale', 'titolariPerContoDelQuale', C.titolariPerContoDelQuale, righeDaArray('titolariPerContoDelQuale', g('titolariPerContoDelQuale'), detail, enums, C.titolariPerContoDelQuale), 'titolariPerContoDelQuale', C.titolariPerContoDelQuale, 'responsabile'),
    ctlData('dataInizioTrattamento', 'dataInizioTrattamento', C.dataInizioTrattamento, g('dataInizioTrattamento')),
    ctlGruppi('unitaOrganizzativa', 'unitaOrganizzativa', C.unitaOrganizzativa, righeDaArray('unitaOrganizzativa', g('unitaOrganizzativa'), detail, enums, C.unitaOrganizzativa), 'unitaOrganizzativa', C.unitaOrganizzativa),
    ctlPiano('codiceUtente', 'codiceUtente', C.codiceUtente, g('codiceUtente'))
  ] });

  // 2 — Finalità
  sezioni.push({ id: 'finalita', titolo: S.finalita, campi: [
    ctlListaBil('finalita', 'finalita', C.finalita, g('finalita'), 'finalita', false)
  ] });

  // 3 — Basi giuridiche (LI block always shown by design)
  sezioni.push({ id: 'basiGiuridiche', titolo: S.basiGiuridiche, campi: [
    ctlEnumN('art6', 'baseGiuridica.art6', C.art6, g('baseGiuridica.art6'), enums.art6),
    ctlTestoBil('dettagliArt6', 'baseGiuridica.dettagliArt6', C.dettagliArt6, g('baseGiuridica.dettagliArt6'), true),
    ctlTestoBil('liDescrizione', 'baseGiuridica.legittimoInteresseDettagli.descrizione', C.liDescrizione, g('baseGiuridica.legittimoInteresseDettagli.descrizione'), true),
    ctlTestoBil('liGaranzie', 'baseGiuridica.legittimoInteresseDettagli.garanzieAdottate', C.liGaranzie, g('baseGiuridica.legittimoInteresseDettagli.garanzieAdottate'), true),
    ctlBool('liBilanciamentoEffettuato', 'baseGiuridica.legittimoInteresseDettagli.bilanciamentoEffettuato', C.liBilanciamentoEffettuato, g('baseGiuridica.legittimoInteresseDettagli.bilanciamentoEffettuato')),
    ctlBool('liBilanciamentoRichiesto', 'baseGiuridica.legittimoInteresseDettagli.bilanciamentoRichiesto', C.liBilanciamentoRichiesto, g('baseGiuridica.legittimoInteresseDettagli.bilanciamentoRichiesto')),
    ctlTestoBil('liRiferimento', 'baseGiuridica.legittimoInteresseDettagli.riferimentoBilanciamento', C.liRiferimento, g('baseGiuridica.legittimoInteresseDettagli.riferimentoBilanciamento'), false),
    ctlEnumN('art9', 'baseGiuridica.art9', C.art9, g('baseGiuridica.art9'), enums.art9),
    ctlTestoBil('dettagliArt9', 'baseGiuridica.dettagliArt9', C.dettagliArt9, g('baseGiuridica.dettagliArt9'), true)
  ] });

  // 4 — Condanne penali e reati (art. 10)
  sezioni.push({ id: 'condannePenali', titolo: S.condannePenali, campi: [
    ctlBool('condanneePresenti', 'datiCondannePenaliReati.presenti', C.condanneePresenti, g('datiCondannePenaliReati.presenti'), [
      ctlTestoBil('condanneNormativa', 'datiCondannePenaliReati.normativaAutorizzativa', C.condanneNormativa, g('datiCondannePenaliReati.normativaAutorizzativa'), true)
    ])
  ] });

  // 5 — Categorie di interessati
  sezioni.push({ id: 'categorieInteressati', titolo: S.categorieInteressati, campi: [
    ctlListaBil('categorieInteressati', 'categorieInteressati', C.categorieInteressati, g('categorieInteressati'), 'categorieInteressati', false)
  ] });

  // 6 — Categorie di dati
  sezioni.push({ id: 'categorieDati', titolo: S.categorieDati, campi: [
    ctlListaBil('categorieDati', 'categorieDati', C.categorieDati, g('categorieDati'), 'categorieDati', false),
    ctlEnum1('fonteDeiDati', 'fonteDeiDati', C.fonteDeiDati, g('fonteDeiDati'), enums.fonteDeiDati),
    ctlTestoBil('fonteDeiDatiDettagli', 'fonteDeiDatiDettagli', C.fonteDeiDatiDettagli, g('fonteDeiDatiDettagli'), true)
  ] });

  // 7 — Destinatari
  sezioni.push({ id: 'destinatari', titolo: S.destinatari, campi: [
    ctlListaBil('categorieDestinatari', 'categorieDestinatari', C.categorieDestinatari, g('categorieDestinatari'), 'categorieDestinatari', false),
    ctlGruppi('responsabiliEsterni', 'responsabiliEsterni', C.responsabiliEsterni, righeDaArray('responsabiliEsterni', g('responsabiliEsterni'), detail, enums, C.responsabiliEsterni), 'responsabiliEsterni', C.responsabiliEsterni)
  ] });

  // 8 — Trasferimenti verso Paesi terzi
  sezioni.push({ id: 'trasferimenti', titolo: S.trasferimenti, campi: [
    ctlGruppi('trasferimentiExtraUE', 'trasferimentiExtraUE', C.trasferimentiExtraUE, righeDaArray('trasferimentiExtraUE', g('trasferimentiExtraUE'), detail, enums, C.trasferimentiExtraUE), 'trasferimentiExtraUE', C.trasferimentiExtraUE)
  ] });

  // 9 — Conservazione
  sezioni.push({ id: 'conservazione', titolo: S.conservazione, campi: [
    ctlTestoBil('conservazionePeriodo', 'tempiConservazione.periodo', C.conservazionePeriodo, g('tempiConservazione.periodo'), false),
    ctlTestoBil('conservazioneCriteri', 'tempiConservazione.criteri', C.conservazioneCriteri, g('tempiConservazione.criteri'), true),
    ctlEnum1('azioneFinale', 'tempiConservazione.azioneFinale', C.azioneFinale, g('tempiConservazione.azioneFinale'), enums.azioneFinale)
  ] });

  // 10 — Misure di sicurezza
  sezioni.push({ id: 'sicurezza', titolo: S.sicurezza, campi: [
    ctlListaBil('misureTecniche', 'misureSicurezza.tecniche', C.misureTecniche, g('misureSicurezza.tecniche'), 'misureTecniche', false),
    ctlListaBil('misureOrganizzative', 'misureSicurezza.organizzative', C.misureOrganizzative, g('misureSicurezza.organizzative'), 'misureOrganizzative', false),
    ctlTestoBil('sicurezzaRinvio', 'misureSicurezza.rinvioDocumentale', C.sicurezzaRinvio, g('misureSicurezza.rinvioDocumentale'), true)
  ] });

  // 11 — Processi automatizzati e profilazione
  sezioni.push({ id: 'automatizzati', titolo: S.automatizzati, campi: [
    ctlBool('pdaPresenti', 'processiDecisionaliAutomatizzati.presenti', C.pdaPresenti, g('processiDecisionaliAutomatizzati.presenti'), [
      ctlTestoBil('pdaDescrizione', 'processiDecisionaliAutomatizzati.descrizione', C.pdaDescrizione, g('processiDecisionaliAutomatizzati.descrizione'), true),
      ctlTestoBil('pdaLogica', 'processiDecisionaliAutomatizzati.logica', C.pdaLogica, g('processiDecisionaliAutomatizzati.logica'), true),
      ctlTestoBil('pdaConseguenze', 'processiDecisionaliAutomatizzati.conseguenze', C.pdaConseguenze, g('processiDecisionaliAutomatizzati.conseguenze'), true),
      ctlTestoBil('pdaDiritti', 'processiDecisionaliAutomatizzati.dirittiInteressato', C.pdaDiritti, g('processiDecisionaliAutomatizzati.dirittiInteressato'), true)
    ]),
    ctlBool('profPresente', 'profilazioneMarketing.presente', C.profPresente, g('profilazioneMarketing.presente'), [
      ctlTestoBil('profDescrizione', 'profilazioneMarketing.descrizione', C.profDescrizione, g('profilazioneMarketing.descrizione'), true),
      ctlTestoBil('profLogica', 'profilazioneMarketing.logica', C.profLogica, g('profilazioneMarketing.logica'), true),
      ctlTestoBil('profBaseGiuridica', 'profilazioneMarketing.baseGiuridicaSpecifica', C.profBaseGiuridica, g('profilazioneMarketing.baseGiuridicaSpecifica'), true)
    ])
  ] });

  // 12 — DPIA e note
  sezioni.push({ id: 'dpiaNote', titolo: S.dpiaNote, campi: [
    ctlBool('dpiaEffettuata', 'valutazioneDiImpatto.effettuata', C.dpiaEffettuata, g('valutazioneDiImpatto.effettuata'), [
      ctlTestoBil('dpiaRiferimento', 'valutazioneDiImpatto.riferimentoDocumento', C.dpiaRiferimento, g('valutazioneDiImpatto.riferimentoDocumento'), false)
    ]),
    ctlTestoBil('note', 'note', C.note, g('note'), true)
  ] });

  // 13 — Obbligo di registrazione (art. 30, par. 5). Only the questions of the
  // version of Art. 30(5) in force are shown (soloRegime); the others keep
  // their values. Missing values are read as 'da_valutare'.
  const dv = (p) => g(p) || 'da_valutare';
  const perRegime = (ctl, r) => Object.assign(ctl, { soloRegime: r });
  sezioni.push({ id: 'obbligo', titolo: S.obbligo, isObbligo: true, campi: [
    perRegime(ctlEnum1('obRischioElevato', 'obbligoRegistrazione.rischioElevato', C.obRischioElevato, dv('obbligoRegistrazione.rischioElevato'), enums.valutazione), 'omnibus4'),
    perRegime(ctlEnumN('obCasiArt35', 'obbligoRegistrazione.casiArt35par3', C.obCasiArt35, g('obbligoRegistrazione.casiArt35par3'), enums.casiArt35par3), 'omnibus4'),
    perRegime(ctlEnum1('obAttivitaDpo', 'obbligoRegistrazione.attivitaPrincipaleDpo', C.obAttivitaDpo, dv('obbligoRegistrazione.attivitaPrincipaleDpo'), enums.valutazione), 'omnibus4'),
    perRegime(ctlEnum1('obRischio', 'obbligoRegistrazione.rischio', C.obRischio, dv('obbligoRegistrazione.rischio'), enums.valutazione), 'vigente'),
    perRegime(ctlEnum1('obNonOccasionale', 'obbligoRegistrazione.nonOccasionale', C.obNonOccasionale, dv('obbligoRegistrazione.nonOccasionale'), enums.valutazione), 'vigente'),
    ctlTestoBil('obMotivazione', 'obbligoRegistrazione.motivazione', C.obMotivazione, g('obbligoRegistrazione.motivazione'), true)
  ] });

  // Navigation helpers (CSP: precomputed strings), as in detail.js.
  sezioni.forEach((sez, i) => { sez.ancora = '#edit-' + sez.id; sez.indice = (i + 1) + '. '; sez.aperta = (i === 0); sez.idEdit = 'edit-' + sez.id; });

  const reg = regime === 'omnibus4' ? 'omnibus4' : 'vigente';
  const nob = sezioni.find((s) => s.isObbligo);
  if (nob) nob.nota = (noteObbligo && noteObbligo[reg]) || '';
  const model = { sezioni, regime: reg, lingue: Array.isArray(lingue) && lingue.length ? [...lingue] : ['it'] };
  aggiornaVisibilita(model);
  applicaGuida(model, guida);
  applicaAzioni(model, azioni);
  return model;
}

// --- Contextual GDPR guidance (CSP: plain properties on each control) ---
// guida: locale map { _pulsante, <key>: text, '<group>.<key>': text }.
// Each control gets guida (text or ''), haGuida, guidaAperta (toggled by the
// UI), a unique idGuida (for aria-controls) and ariaGuida (button name).
let _seqGuida = 0;
function conGuida(c, testo, pulsante) {
  c.guida = testo || '';
  c.haGuida = !!testo;
  c.guidaAperta = false;
  c.idGuida = 'guida-' + (++_seqGuida);
  c.ariaGuida = (pulsante || '') + ': ' + (c.label || '');
  return c;
}
function guidaRiga(riga, gruppoTipo, guida) {
  const G = guida || {};
  for (const sc of riga.campi) conGuida(sc, G[gruppoTipo + '.' + sc.chiave], G._pulsante);
  return riga;
}
export function applicaGuida(editModel, guida) {
  const G = guida || {};
  for (const sez of editModel.sezioni) {
    for (const c of sez.campi) {
      conGuida(c, G[c.chiave], G._pulsante);
      (c.figli || []).forEach((f) => conGuida(f, G[f.chiave], G._pulsante));
      (c.righe || []).forEach((r) => guidaRiga(r, c.gruppoTipo, G));
    }
  }
  return editModel;
}
// Find a control (top-level, conditional child or group-row field) by idGuida.
export function trovaPerIdGuida(editModel, id) {
  if (!editModel || !id) return null;
  for (const sez of editModel.sezioni) {
    for (const c of sez.campi) {
      if (c.idGuida === id) return c;
      for (const f of (c.figli || [])) if (f.idGuida === id) return f;
      for (const r of (c.righe || [])) for (const sc of r.campi) if (sc.idGuida === id) return sc;
    }
  }
  return null;
}

// --- Names of repeated items and of the add/remove buttons (CSP: precomputed) ---
// azioni: interface labels { aggiungiVoce, aggiungiElemento, rimuovi }. Each
// item of a list gets ariaIt/ariaEn ("<field>, <n> (IT)") and ariaRimuovi
// ("<remove>: <field>, <n>"); each row of a group gets ariaGruppo (the name of
// its role="group") and ariaRimuovi; the field gets ariaAggiungi. Call again
// after adding or removing an item, so that the numbering stays correct.
export function numeraVoci(campo, azioni) {
  if (!campo) return campo;
  const A = azioni || {};
  const pre = (s) => (s ? s + ': ' : '');
  const base = campo.label || '';
  if (campo.isListaBil && Array.isArray(campo.voci)) {
    campo.ariaAggiungi = pre(A.aggiungiVoce) + base;
    campo.voci.forEach((v, i) => {
      const n = base + ', ' + (i + 1);
      v.ariaIt = n + ' (IT)'; v.ariaEn = n + ' (EN)';
      v.ariaRimuovi = pre(A.rimuovi) + n;
    });
  } else if (campo.isGruppi && Array.isArray(campo.righe)) {
    campo.ariaAggiungi = pre(A.aggiungiElemento) + base;
    campo.righe.forEach((r, i) => {
      r.ariaGruppo = (campo.voceLabel || base) + ', ' + (i + 1);
      r.ariaRimuovi = pre(A.rimuovi) + r.ariaGruppo;
    });
  }
  return campo;
}
export function applicaAzioni(editModel, azioni) {
  for (const sez of (editModel && editModel.sezioni) || []) {
    for (const c of sez.campi) numeraVoci(c, azioni);
  }
  return editModel;
}

// --- Visibility by type of record (CSP: a plain boolean per control) ---
// Controls with soloRegistro are shown only when the record type selected in
// the editor matches; controls with soloRegime only for the version of
// Art. 30(5) applied (editModel.regime); all other controls are always
// visible. Hidden controls keep their values (nothing is lost if the user
// switches type and back).
export function aggiornaVisibilita(editModel) {
  if (!editModel || !Array.isArray(editModel.sezioni)) return;
  let tipo = 'titolare';
  for (const sez of editModel.sezioni) {
    const c = sez.campi.find((x) => x.chiave === 'tipoRegistro');
    if (c) { tipo = c.val || 'titolare'; break; }
  }
  for (const sez of editModel.sezioni) {
    for (const c of sez.campi) {
      c.visibile = (!c.soloRegistro || c.soloRegistro === tipo)
        && (!c.soloRegime || c.soloRegime === (editModel.regime || 'vigente'));
    }
  }
}

// --- applyEditModel: write controls back onto `record` (a clone), return it ---
function entryDaRiga(riga) {
  const e = {};
  for (const c of riga.campi) {
    if (c.tipo === 'testoBil') e[c.chiave] = { it: c.valIt || '', en: c.valEn || '' };
    else if (c.tipo === 'bool') e[c.chiave] = !!c.val;
    else e[c.chiave] = c.val || '';
  }
  return e;
}
function applyControl(r, c) {
  switch (c.tipo) {
    case 'testoBil': setByPath(r, c.path, { it: c.valIt || '', en: c.valEn || '' }); break;
    case 'piano':    setByPath(r, c.path, c.val || ''); break;
    case 'data':     setByPath(r, c.path, c.val || ''); break;
    case 'enum1':    setByPath(r, c.path, c.val || ''); break;
    case 'enumN':    setByPath(r, c.path, (c.opzioni || []).filter((o) => o.sel).map((o) => o.code)); break;
    case 'bool':
      setByPath(r, c.path, !!c.val);
      if (Array.isArray(c.figli)) for (const f of c.figli) applyControl(r, f);
      break;
    case 'listaBil': setByPath(r, c.path, (c.voci || []).map((v) => ({ it: v.valIt || '', en: v.valEn || '' }))); break;
    case 'gruppi':   setByPath(r, c.path, (c.righe || []).map((rg) => entryDaRiga(rg))); break;
  }
}
export function applyEditModel(record, editModel) {
  const r = record;
  for (const sez of editModel.sezioni) {
    for (const campo of sez.campi) applyControl(r, campo);
  }
  return r;
}

// --- Interface language change while editing ---
// The model holds its labels (CSP: plain properties), so another interface
// language needs another model. rilocalizzaEditModel() builds it from the
// values being edited, written onto a copy of recordBase with applyEditModel()
// (the same path as saving: unsaved changes are kept, recordBase is not
// changed), then carries over the state of the interface: open sections and
// open guidance panels (idGuida is renumbered, so the state goes by position).
// If the two models do not have the same structure, which is not expected,
// the current model is returned unchanged, so that no typed value is lost.
function strutturaUguale(a, b) {
  if (!a || !b || a.sezioni.length !== b.sezioni.length) return false;
  return a.sezioni.every((sa, i) => {
    const sb = b.sezioni[i];
    if (sa.id !== sb.id || sa.campi.length !== sb.campi.length) return false;
    return sa.campi.every((ca, j) => {
      const cb = sb.campi[j];
      if (ca.chiave !== cb.chiave || ca.tipo !== cb.tipo) return false;
      const fa = ca.figli || [];
      const fb = cb.figli || [];
      if (fa.length !== fb.length || fa.some((f, k) => f.chiave !== fb[k].chiave)) return false;
      if ((ca.voci || []).length !== (cb.voci || []).length) return false;
      const ra = ca.righe || [];
      const rb = cb.righe || [];
      if (ra.length !== rb.length) return false;
      return ra.every((r, k) => r.campi.length === rb[k].campi.length
        && r.campi.every((sc, h) => sc.chiave === rb[k].campi[h].chiave));
    });
  });
}
function trasferisciStato(da, a) {
  da.sezioni.forEach((sd, i) => {
    const sa = a.sezioni[i];
    sa.aperta = !!sd.aperta;
    sd.campi.forEach((cd, j) => {
      const ca = sa.campi[j];
      ca.guidaAperta = !!cd.guidaAperta;
      (cd.figli || []).forEach((f, k) => { ca.figli[k].guidaAperta = !!f.guidaAperta; });
      (cd.righe || []).forEach((r, k) => r.campi.forEach((sc, h) => {
        ca.righe[k].campi[h].guidaAperta = !!sc.guidaAperta;
      }));
    });
  });
}
export function rilocalizzaEditModel(editModel, recordBase, deps) {
  if (!editModel || !Array.isArray(editModel.sezioni)) return editModel;
  const lavoro = applyEditModel(JSON.parse(JSON.stringify(recordBase || {})), editModel);
  const nuovo = buildEditModel(lavoro, deps || {});
  if (!strutturaUguale(editModel, nuovo)) return editModel;
  trasferisciStato(editModel, nuovo);
  return nuovo;
}

// --- Blank builders for add/remove actions (used by app.js) ---
export function nuovaVoceLista() {
  return { valIt: '', valEn: '' };
}
export function nuovaRigaGruppo(gruppoTipo, { detail, enums, titolo, guida }) {
  let riga = { rigaTitolo: titolo || '', campi: [] };
  if (gruppoTipo === 'responsabiliEsterni') riga = rigaResponsabile({}, detail, titolo || '');
  if (gruppoTipo === 'trasferimentiExtraUE') riga = rigaTrasferimento({}, detail, enums, titolo || '');
  if (gruppoTipo === 'unitaOrganizzativa') riga = rigaUnitaOrganizzativa({}, detail, titolo || '');
  if (gruppoTipo === 'contitolari') riga = rigaContitolare({}, detail, titolo || '');
  if (gruppoTipo === 'titolariPerContoDelQuale') riga = rigaTitolarePerConto({}, detail, titolo || '');
  return guidaRiga(riga, gruppoTipo, guida);
}
