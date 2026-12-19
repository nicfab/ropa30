/*
 * ropa30 — db.js
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Copyright (C) 2026 Nicola Fabiano
 * Additional terms under Section 7 of the AGPL-3.0 apply: see ADDITIONAL-TERMS.md
 *
 * Persistence layer for ropa30 (Dexie over IndexedDB). All data stays local.
 * Data model: see SCHEMA_VERSION in schema.js. Contains the step migrations
 * (v1 -> current) and a bilingual template factory (no flattening: presets
 * keep both languages).
 */

import {
  SCHEMA_VERSION,
  APP_VERSION,
  EXPORT_FORMAT_VERSION,
  DEFAULT_TENANT_ID,
  AUDIT_AZIONE,
  AUDIT_TARGET,
  createDefaultSettings,
  createDefaultProcessingActivity,
  TIPO_REGISTRO,
  createAuditEntry,
  unitaOrgVuota,
  bilingue
} from './schema.js';
import { validateBackupEnvelope } from './importers/validate.js';

// ============================================================================
// DATABASE INSTANCE
// ============================================================================
const Dexie = window.Dexie;
if (!Dexie) {
  throw new Error('Dexie.js is not loaded. Check the <script> order in index.html.');
}

const db = new Dexie('ropa30');

db.version(1).stores({
  settings:            '&id, tenantId',
  processingActivities:'&id, tenantId, tipoRegistro, codiceUtente, nome, [tenantId+tipoRegistro]',
  auditLog:            '&id, tenantId, timestamp, targetType, targetId'
});

// ============================================================================
// MIGRATION HELPERS (v1 -> v2)
// ============================================================================
function isBilingue(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v)
    && ('it' in v) && ('en' in v)
    && Object.keys(v).every((k) => k === 'it' || k === 'en');
}
function toBil(v, lang) {
  if (isBilingue(v)) return { it: v.it || '', en: v.en || '' };
  const s = (typeof v === 'string') ? v : '';
  return lang === 'en' ? { it: '', en: s } : { it: s, en: '' };
}
function toBilArray(arr, lang) {
  if (!Array.isArray(arr)) return [];
  return arr.map((item) => toBil(item, lang));
}
function migrateProcessingActivityV1toV2(rec, lang) {
  const r = { ...rec };
  r.nome = toBil(r.nome, lang);
  r.descrizione = toBil(r.descrizione, lang);
  r.finalita = toBilArray(r.finalita, lang);

  const bg = { ...(r.baseGiuridica || {}) };
  bg.art6 = Array.isArray(bg.art6) ? bg.art6 : [];
  bg.art9 = Array.isArray(bg.art9) ? bg.art9 : [];
  bg.dettagliArt6 = toBil(bg.dettagliArt6, lang);
  bg.dettagliArt9 = toBil(bg.dettagliArt9, lang);
  const li = { ...(bg.legittimoInteresseDettagli || {}) };
  li.descrizione = toBil(li.descrizione, lang);
  li.garanzieAdottate = toBil(li.garanzieAdottate, lang);
  li.riferimentoBilanciamento = toBil(li.riferimentoBilanciamento, lang);
  li.bilanciamentoEffettuato = !!li.bilanciamentoEffettuato;
  li.bilanciamentoRichiesto = (li.bilanciamentoRichiesto !== undefined) ? !!li.bilanciamentoRichiesto : true;
  bg.legittimoInteresseDettagli = li;
  r.baseGiuridica = bg;

  const cp = { ...(r.datiCondannePenaliReati || {}) };
  cp.presenti = !!cp.presenti;
  cp.normativaAutorizzativa = toBil(cp.normativaAutorizzativa, lang);
  r.datiCondannePenaliReati = cp;

  r.categorieInteressati = toBilArray(r.categorieInteressati, lang);
  r.categorieDati = toBilArray(r.categorieDati, lang);
  r.fonteDeiDatiDettagli = toBil(r.fonteDeiDatiDettagli, lang);

  r.categorieDestinatari = toBilArray(r.categorieDestinatari, lang);
  r.responsabiliEsterni = Array.isArray(r.responsabiliEsterni)
    ? r.responsabiliEsterni.map((re) => {
        const x = { ...(re || {}) };
        x.denominazione = toBil(x.denominazione, lang);
        x.sede = toBil(x.sede, lang);
        x.finalita = toBil(x.finalita, lang);
        x.riferimentoContratto = toBil(x.riferimentoContratto, lang);
        x.notaRuoloPrivacy = toBil(x.notaRuoloPrivacy, lang);
        x.accordoArt28Presente = !!x.accordoArt28Presente;
        return x;
      })
    : [];

  r.trasferimentiExtraUE = Array.isArray(r.trasferimentiExtraUE)
    ? r.trasferimentiExtraUE.map((tr) => {
        const x = { ...(tr || {}) };
        x.paese = toBil(x.paese, lang);
        x.riferimentoDocumentazione = toBil(x.riferimentoDocumentazione, lang);
        return x;
      })
    : [];

  const tc = { ...(r.tempiConservazione || {}) };
  tc.periodo = toBil(tc.periodo, lang);
  tc.criteri = toBil(tc.criteri, lang);
  r.tempiConservazione = tc;

  const ms = { ...(r.misureSicurezza || {}) };
  ms.tecniche = toBilArray(ms.tecniche, lang);
  ms.organizzative = toBilArray(ms.organizzative, lang);
  ms.rinvioDocumentale = toBil(ms.rinvioDocumentale, lang);
  r.misureSicurezza = ms;

  const pda = { ...(r.processiDecisionaliAutomatizzati || {}) };
  pda.presenti = !!pda.presenti;
  pda.descrizione = toBil(pda.descrizione, lang);
  pda.logica = toBil(pda.logica, lang);
  pda.conseguenze = toBil(pda.conseguenze, lang);
  pda.dirittiInteressato = toBil(pda.dirittiInteressato, lang);
  r.processiDecisionaliAutomatizzati = pda;

  const pm = { ...(r.profilazioneMarketing || {}) };
  pm.presente = !!pm.presente;
  pm.descrizione = toBil(pm.descrizione, lang);
  pm.logica = toBil(pm.logica, lang);
  pm.baseGiuridicaSpecifica = toBil(pm.baseGiuridicaSpecifica, lang);
  r.profilazioneMarketing = pm;

  const vi = { ...(r.valutazioneDiImpatto || {}) };
  vi.effettuata = !!vi.effettuata;
  vi.riferimentoDocumento = toBil(vi.riferimentoDocumento, lang);
  r.valutazioneDiImpatto = vi;

  r.note = toBil(r.note, lang);
  r.schemaVersion = 2; // step migration: V1->V2 sets v2 explicitly (chain continues to V3)
  return r;
}

// ----------------------------------------------------------------------------
// MIGRATION v2 -> v3 — unitaOrganizzativa: single object -> list of bilingual units
//
// v2 shape: unitaOrganizzativa: { macroStruttura: '<string>', articolazione: '<string>' }
// v3 shape: unitaOrganizzativa: [ { codice: '', macroStruttura: {it,en}, articolazione: {it,en} } ]
//
// Rules:
//  - already an array            -> left as-is (idempotent)
//  - object with empty strings   -> []  (no unit assigned)
//  - object with any value       -> [ one bilingual unit ], strings mapped onto
//                                    `linguaPrincipale` (the register's main
//                                    language), the other language left empty.
//  - missing/undefined           -> []
// Only unitaOrganizzativa changes; everything else is preserved.
// ----------------------------------------------------------------------------
function migrateProcessingActivityV2toV3(rec, linguaPrincipale) {
  const r = { ...rec };
  const lp = (linguaPrincipale === 'en') ? 'en' : 'it';
  const uo = r.unitaOrganizzativa;

  if (Array.isArray(uo)) {
    // Already v3 list: keep it (defensive idempotency).
    r.unitaOrganizzativa = uo;
  } else if (uo && typeof uo === 'object') {
    const macro = (typeof uo.macroStruttura === 'string') ? uo.macroStruttura : '';
    const artic = (typeof uo.articolazione === 'string') ? uo.articolazione : '';
    if (macro === '' && artic === '') {
      r.unitaOrganizzativa = [];
    } else {
      const unit = unitaOrgVuota();
      unit.macroStruttura = (lp === 'en') ? bilingue('', macro) : bilingue(macro, '');
      unit.articolazione  = (lp === 'en') ? bilingue('', artic) : bilingue(artic, '');
      r.unitaOrganizzativa = [unit];
    }
  } else {
    r.unitaOrganizzativa = [];
  }

  r.schemaVersion = 3;
  return r;
}

// Settings have no unitaOrganizzativa; v2 -> v3 is a structural no-op that only
// bumps the version, so the migration chain stays consistent across stores.
function migrateSettingsV2toV3(s) {
  const out = { ...(s || {}) };
  out.schemaVersion = 3;
  return out;
}

// ----------------------------------------------------------------------------
// MIGRATION v3 -> v4 — unitaOrganizzativa: drop macroStruttura, rename
// articolazione -> unita (bilingual preserved). codice and macroStruttura dropped.
// v3 shape: [ { codice, macroStruttura: {it,en}, articolazione: {it,en} } ]
// v4 shape: [ { codice, unita: {it,en} } ]
// ----------------------------------------------------------------------------
function migrateProcessingActivityV3toV4(rec) {
  const r = { ...rec };
  const lista = Array.isArray(r.unitaOrganizzativa) ? r.unitaOrganizzativa : [];
  r.unitaOrganizzativa = lista.map((u) => {
    const o = u || {};
    const artic = o.articolazione;
    const unita = (artic && typeof artic === 'object')
      ? { it: artic.it || '', en: artic.en || '' }
      : bilingue();
    return { unita: unita };
  });
  r.schemaVersion = 4;
  return r;
}

// Settings have no unitaOrganizzativa; v3 -> v4 is a structural no-op.
function migrateSettingsV3toV4(s) {
  const out = { ...(s || {}) };
  out.schemaVersion = 4;
  return out;
}

// ----------------------------------------------------------------------------
// MIGRATION v4 -> v5 — parties under Art. 30(1)(a) and 30(2)(a).
//  - processing activity: new per-activity list `contitolari` (joint
//    controllers, Art. 26); `titolariPerContoDelQuale` entries gain
//    `rappresentante`, `dpo` and `riferimentoContratto`. The ambiguous `ruolo`
//    (never editable) is dropped: any text in it is appended to `contatti`,
//    so nothing is lost.
//  - settings: the organisation-wide `contitolari` list (never editable, hence
//    normally empty) is removed when empty; a non-empty legacy list is kept.
// Idempotent: entries already in v5 shape are returned equivalent.
// ----------------------------------------------------------------------------
function normContitolare(c) {
  const x = c || {};
  return {
    denominazione: bil(x.denominazione),
    contatti: (typeof x.contatti === 'string') ? x.contatti : '',
    riferimentoAccordo: bil(x.riferimentoAccordo)
  };
}
function normTitolarePerConto(t) {
  const x = t || {};
  let contatti = (typeof x.contatti === 'string') ? x.contatti : '';
  const ruolo = (typeof x.ruolo === 'string') ? x.ruolo.trim() : '';
  if (ruolo) contatti = contatti ? contatti + ' \u2014 ' + ruolo : ruolo;
  return {
    denominazione: bil(x.denominazione),
    contatti,
    rappresentante: (typeof x.rappresentante === 'string') ? x.rappresentante : '',
    dpo: (typeof x.dpo === 'string') ? x.dpo : '',
    riferimentoContratto: bil(x.riferimentoContratto)
  };
}
function migrateProcessingActivityV4toV5(rec) {
  const r = { ...rec };
  r.contitolari = Array.isArray(r.contitolari) ? r.contitolari.map(normContitolare) : [];
  r.titolariPerContoDelQuale = Array.isArray(r.titolariPerContoDelQuale)
    ? r.titolariPerContoDelQuale.map(normTitolarePerConto) : [];
  r.schemaVersion = 5;
  return r;
}
function migrateSettingsV4toV5(s) {
  const out = { ...(s || {}) };
  if (Array.isArray(out.contitolari) && out.contitolari.length === 0) delete out.contitolari;
  out.schemaVersion = 5;
  return out;
}

// ----------------------------------------------------------------------------
// MIGRATION DISPATCHERS — apply step migrations in order up to SCHEMA_VERSION.
// Idempotent: a record already at the latest version is returned unchanged.
//  - `lang`            : language used to bilingual-ize legacy v1 string fields
//  - `linguaPrincipale`: register main language, used for v2->v3 org-unit names
// ----------------------------------------------------------------------------
function migrateProcessingActivity(rec, lang, linguaPrincipale) {
  let r = rec || {};
  const v = (typeof r.schemaVersion === 'number') ? r.schemaVersion : 1;
  if (v < 2) r = migrateProcessingActivityV1toV2(r, lang);
  if ((r.schemaVersion || 2) < 3) r = migrateProcessingActivityV2toV3(r, linguaPrincipale);
  if ((r.schemaVersion || 3) < 4) r = migrateProcessingActivityV3toV4(r);
  if ((r.schemaVersion || 4) < 5) r = migrateProcessingActivityV4toV5(r);
  return r;
}

function migrateSettings(rec, lang) {
  let r = rec || {};
  const v = (typeof r.schemaVersion === 'number') ? r.schemaVersion : 1;
  if (v < 2) r = migrateSettingsV1toV2(r, lang);
  if ((r.schemaVersion || 2) < 3) r = migrateSettingsV2toV3(r);
  if ((r.schemaVersion || 3) < 4) r = migrateSettingsV3toV4(r);
  if ((r.schemaVersion || 4) < 5) r = migrateSettingsV4toV5(r);
  return r;
}

function migrateSettingsV1toV2(s, lang) {
  const out = { ...(s || {}) };
  out.uiLanguage = (lang === 'en') ? 'en' : 'it';
  out.registro = { lingue: [out.uiLanguage], linguaPrincipale: out.uiLanguage };
  delete out.lingua;
  out.titolare = { ...(out.titolare || {}) };
  if (typeof out.titolare.sitoWeb !== 'string') out.titolare.sitoWeb = '';
  out.schemaVersion = 2; // step migration: V1->V2 sets v2 explicitly
  return out;
}

db.version(2).stores({
  settings:            '&id, tenantId',
  processingActivities:'&id, tenantId, tipoRegistro, codiceUtente, [tenantId+tipoRegistro]',
  auditLog:            '&id, tenantId, timestamp, targetType, targetId'
}).upgrade(async (tx) => {
  let lang = 'it';
  const settingsTable = tx.table('settings');
  const existingSettings = await settingsTable.get('default');
  if (existingSettings && (existingSettings.lingua === 'en' || existingSettings.lingua === 'it')) {
    lang = existingSettings.lingua;
  }
  if (existingSettings) {
    await settingsTable.put(migrateSettingsV1toV2(existingSettings, lang));
  }
  const paTable = tx.table('processingActivities');
  await paTable.toCollection().modify((rec) => {
    const migrated = migrateProcessingActivityV1toV2(rec, lang);
    for (const k of Object.keys(rec)) { if (!(k in migrated)) delete rec[k]; }
    Object.assign(rec, migrated);
  });
});

// v3: unitaOrganizzativa becomes a list of bilingual organizational units.
// Migrates existing v2 records in IndexedDB. Org-unit names are mapped onto the
// register's main language (settings.registro.linguaPrincipale).
db.version(3).stores({
  settings:            '&id, tenantId',
  processingActivities:'&id, tenantId, tipoRegistro, codiceUtente, [tenantId+tipoRegistro]',
  auditLog:            '&id, tenantId, timestamp, targetType, targetId'
}).upgrade(async (tx) => {
  const settingsTable = tx.table('settings');
  const st = await settingsTable.get('default');
  const lp = (st && st.registro && st.registro.linguaPrincipale === 'en') ? 'en' : 'it';
  if (st) {
    await settingsTable.put(migrateSettingsV2toV3(st));
  }
  const paTable = tx.table('processingActivities');
  await paTable.toCollection().modify((rec) => {
    const migrated = migrateProcessingActivityV2toV3(rec, lp);
    for (const k of Object.keys(rec)) { if (!(k in migrated)) delete rec[k]; }
    Object.assign(rec, migrated);
  });
});

// v4: unitaOrganizzativa units drop macroStruttura; articolazione -> unita.
// Migrates existing v3 records in IndexedDB. Bilingual values are preserved.
db.version(4).stores({
  settings:            '&id, tenantId',
  processingActivities:'&id, tenantId, tipoRegistro, codiceUtente, [tenantId+tipoRegistro]',
  auditLog:            '&id, tenantId, timestamp, targetType, targetId'
}).upgrade(async (tx) => {
  const settingsTable = tx.table('settings');
  const st = await settingsTable.get('default');
  if (st) {
    await settingsTable.put(migrateSettingsV3toV4(st));
  }
  const paTable = tx.table('processingActivities');
  await paTable.toCollection().modify((rec) => {
    const migrated = migrateProcessingActivityV3toV4(rec);
    for (const k of Object.keys(rec)) { if (!(k in migrated)) delete rec[k]; }
    Object.assign(rec, migrated);
  });
});

// v5: joint controllers per processing activity; controllers on whose behalf
// the processor acts gain representative, DPO and contract reference.
db.version(5).stores({
  settings:            '&id, tenantId',
  processingActivities:'&id, tenantId, tipoRegistro, codiceUtente, [tenantId+tipoRegistro]',
  auditLog:            '&id, tenantId, timestamp, targetType, targetId'
}).upgrade(async (tx) => {
  const settingsTable = tx.table('settings');
  const st = await settingsTable.get('default');
  if (st) {
    await settingsTable.put(migrateSettingsV4toV5(st));
  }
  const paTable = tx.table('processingActivities');
  await paTable.toCollection().modify((rec) => {
    const migrated = migrateProcessingActivityV4toV5(rec);
    for (const k of Object.keys(rec)) { if (!(k in migrated)) delete rec[k]; }
    Object.assign(rec, migrated);
  });
});


// ============================================================================
// UUID
// ============================================================================
function newUUID() {
  // Preferred: native UUID (requires a secure context: https or localhost).
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Fallback 1: build an RFC-4122 v4 UUID from crypto.getRandomValues
  // (available in more contexts than randomUUID, e.g. plain-http IP hosts).
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const b = new Uint8Array(16);
    crypto.getRandomValues(b);
    b[6] = (b[6] & 0x0f) | 0x40; // version 4
    b[8] = (b[8] & 0x3f) | 0x80; // variant 10
    const h = [];
    for (let i = 0; i < 16; i++) h.push(b[i].toString(16).padStart(2, '0'));
    return h[0]+h[1]+h[2]+h[3]+'-'+h[4]+h[5]+'-'+h[6]+h[7]+'-'+h[8]+h[9]+'-'+h[10]+h[11]+h[12]+h[13]+h[14]+h[15];
  }
  // Fallback 2 (last resort): Math.random-based v4. Lower-quality randomness,
  // but guarantees the app keeps working in any context instead of crashing.
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = (c === 'x') ? r : ((r & 0x3) | 0x8);
    return v.toString(16);
  });
}

// ============================================================================
// AUDIT LOG (internal)
// ============================================================================
async function logAudit({ azione, targetType, targetId, summary }) {
  const entry = createAuditEntry({ id: newUUID(), azione, targetType, targetId, summary });
  await db.auditLog.add(entry);
  return entry;
}

// ============================================================================
// SETTINGS API
// ============================================================================
export async function getSettings() {
  let settings = await db.settings.get('default');
  if (!settings) {
    settings = createDefaultSettings();
    await db.settings.add(settings);
    await logAudit({
      azione: AUDIT_AZIONE.CREATED, targetType: AUDIT_TARGET.SETTINGS,
      targetId: 'default', summary: 'Initialized default settings on first run'
    });
  }
  return settings;
}
export async function updateSettings(patch) {
  const current = await getSettings();
  const updated = {
    ...current, ...patch,
    id: 'default', tenantId: DEFAULT_TENANT_ID, schemaVersion: SCHEMA_VERSION,
    metadata: { ...current.metadata, updatedAt: new Date().toISOString() }
  };
  await db.settings.put(updated);
  await logAudit({
    azione: AUDIT_AZIONE.UPDATED, targetType: AUDIT_TARGET.SETTINGS,
    targetId: 'default', summary: 'Settings updated'
  });
  return updated;
}

// ============================================================================
// PROCESSING ACTIVITIES API
// ============================================================================
export async function createProcessingActivity(initial = {}) {
  const record = createDefaultProcessingActivity({ id: newUUID() });
  Object.assign(record, initial, {
    id: record.id, tenantId: DEFAULT_TENANT_ID, schemaVersion: SCHEMA_VERSION, metadata: record.metadata
  });
  await db.processingActivities.add(record);
  await logAudit({
    azione: AUDIT_AZIONE.CREATED, targetType: AUDIT_TARGET.PROCESSING_ACTIVITY,
    targetId: record.id, summary: `Created processing activity "${displayName(record.nome, record.id)}"`
  });
  return record;
}
export async function getProcessingActivity(id) {
  return await db.processingActivities.get(id);
}
export async function listProcessingActivities(tipoRegistro = 'titolare') {
  return await db.processingActivities
    .where('[tenantId+tipoRegistro]')
    .equals([DEFAULT_TENANT_ID, tipoRegistro])
    .toArray();
}
export async function updateProcessingActivity(id, patch) {
  const current = await db.processingActivities.get(id);
  if (!current) throw new Error(`Processing activity ${id} not found`);
  const updated = {
    ...current, ...patch,
    id: current.id, tenantId: DEFAULT_TENANT_ID, schemaVersion: SCHEMA_VERSION,
    metadata: {
      ...current.metadata, updatedAt: new Date().toISOString(),
      version: (current.metadata?.version || 1) + 1
    }
  };
  await db.processingActivities.put(updated);
  await logAudit({
    azione: AUDIT_AZIONE.UPDATED, targetType: AUDIT_TARGET.PROCESSING_ACTIVITY,
    targetId: id, summary: `Updated processing activity "${displayName(updated.nome, id)}"`
  });
  return updated;
}
export async function deleteProcessingActivity(id) {
  const current = await db.processingActivities.get(id);
  if (!current) return;
  await db.processingActivities.delete(id);
  await logAudit({
    azione: AUDIT_AZIONE.DELETED, targetType: AUDIT_TARGET.PROCESSING_ACTIVITY,
    targetId: id, summary: `Deleted processing activity "${displayName(current.nome, id)}"`
  });
}

// ============================================================================
// AUDIT LOG API
// ============================================================================
export async function listAuditLog(limit = 100) {
  const all = await db.auditLog.where('tenantId').equals(DEFAULT_TENANT_ID).toArray();
  return all.sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, limit);
}

// ============================================================================
// FULL BACKUP EXPORT (read-only)
// ============================================================================
// Faithful, complete dump of all three tables (NO filtering, NO truncation,
// NO transformation: bilingual {it,en} objects are preserved as-is). Returns
// the canonical backup envelope (_meta + data). Pure read: writes nothing,
// logs nothing (the export operation itself is not part of the data dump).
export async function exportAllData() {
  const [settings, processingActivities, auditLog] = await Promise.all([
    db.settings.toArray(),
    db.processingActivities.toArray(),
    db.auditLog.toArray()
  ]);
  return {
    _meta: {
      app: 'ropa30',
      exportFormatVersion: EXPORT_FORMAT_VERSION,
      appVersion: APP_VERSION,
      schemaVersion: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      counts: {
        settings: settings.length,
        processingActivities: processingActivities.length,
        auditLog: auditLog.length
      }
    },
    data: { settings, processingActivities, auditLog }
  };
}

// ============================================================================
// IMPORT / RESTORE  (Fase 3)
// ============================================================================


// Full RESTORE: replace the entire database content with the envelope's data.
// Validates first; on any validation error THROWS and leaves the DB untouched.
// Applies v1->v2 migration to legacy records. Atomic via a single rw transaction.
// After the restore, appends a RESTORE audit event (outside the cleared log).
// Returns { counts, fromExportedAt }.
export { validateBackupEnvelope };

export async function importAllData(envelope, { mode = 'replace' } = {}) {
  if (mode !== 'replace') {
    throw new Error('IMPORT_MODE_UNSUPPORTED:' + mode);
  }

  const { ok, errors, summary } = validateBackupEnvelope(envelope);
  if (!ok) {
    throw new Error('INVALID_BACKUP:' + errors.join(','));
  }

  const src = envelope.data;

  let lang = 'it';
  const srcDefault = src.settings.find((s) => s && s.id === 'default');
  if (srcDefault && (srcDefault.lingua === 'en' || srcDefault.lingua === 'it')) {
    lang = srcDefault.lingua;
  }

  // Register main language (for v2->v3 org-unit names), from imported settings.
  const impDefault = src.settings.find((s) => s && s.id === 'default');
  const linguaPrincipale =
    (impDefault && impDefault.registro && impDefault.registro.linguaPrincipale === 'en') ? 'en'
    : (impDefault && impDefault.registro && impDefault.registro.linguaPrincipale === 'it') ? 'it'
    : lang;

  const prepSettings = src.settings.map((s) => {
    const rec = migrateSettings(s || {}, lang);
    return { ...rec, tenantId: DEFAULT_TENANT_ID, schemaVersion: SCHEMA_VERSION };
  });

  const prepPAs = src.processingActivities.map((r) => {
    const rec = migrateProcessingActivity(r, lang, linguaPrincipale);
    return { ...rec, tenantId: DEFAULT_TENANT_ID, schemaVersion: SCHEMA_VERSION };
  });

  const prepAudit = src.auditLog.map((a) => ({ ...a, tenantId: DEFAULT_TENANT_ID }));

  await db.transaction('rw', db.settings, db.processingActivities, db.auditLog, async () => {
    await db.settings.clear();
    await db.processingActivities.clear();
    await db.auditLog.clear();
    if (prepSettings.length) await db.settings.bulkPut(prepSettings);
    if (prepPAs.length) await db.processingActivities.bulkPut(prepPAs);
    if (prepAudit.length) await db.auditLog.bulkPut(prepAudit);
  });

  await logAudit({
    azione: AUDIT_AZIONE.RESTORED,
    targetType: AUDIT_TARGET.DATABASE,
    targetId: 'all',
    summary: 'Ripristino da backup: ' + prepPAs.length + ' trattamenti (file del ' + (summary.exportedAt || 'n/d') + ')'
  });

  return {
    counts: {
      settings: prepSettings.length,
      processingActivities: prepPAs.length,
      auditLog: prepAudit.length
    },
    fromExportedAt: summary.exportedAt || null
  };
}
// Reset totale: cancella settings, trattamenti e audit, poi ricrea le settings
// di default (titolare vuoto). Operazione irreversibile. Usata da "Svuota tutti i dati".
export async function resetAllData() {
  await db.transaction('rw', db.settings, db.processingActivities, db.auditLog, async () => {
    await db.settings.clear();
    await db.processingActivities.clear();
    await db.auditLog.clear();
    await db.settings.put(createDefaultSettings());
  });
  await logAudit({
    azione: AUDIT_AZIONE.DELETED,
    targetType: AUDIT_TARGET.DATABASE,
    targetId: 'all',
    summary: 'Reset totale: cancellati impostazioni, trattamenti e registro attivita'
  });
}

// ============================================================================
// TEMPLATE LIBRARY
// ============================================================================
function displayName(value, fallback = '') {
  if (!value) return fallback;
  if (typeof value === 'string') return value;
  if (typeof value === 'object') return value.it || value.en || fallback;
  return String(value);
}

let _templateCatalogCache = null;

function deepMerge(target, source) {
  const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const out = Array.isArray(target) ? [...target] : { ...target };
  for (const key of Object.keys(source)) {
    const sVal = source[key];
    const tVal = out[key];
    if (isPlainObject(sVal) && isPlainObject(tVal)) {
      out[key] = deepMerge(tVal, sVal);
    } else {
      out[key] = sVal;
    }
  }
  return out;
}

export async function listAvailableTemplates() {
  if (_templateCatalogCache) return _templateCatalogCache;
  let res;
  try {
    res = await fetch('./data/templates.json', { cache: 'no-cache' });
  } catch (err) {
    throw new Error('Unable to load the template catalog (network/fetch error): ' + err.message);
  }
  if (!res.ok) {
    throw new Error(`Unable to load the template catalog: HTTP ${res.status} ${res.statusText}`);
  }
  let catalog;
  try {
    catalog = await res.json();
  } catch (err) {
    throw new Error('The template catalog is not valid JSON: ' + err.message);
  }
  if (!catalog || !Array.isArray(catalog.templates)) {
    throw new Error('The template catalog is malformed: missing "templates" array.');
  }
  _templateCatalogCache = catalog;
  return catalog;
}

// Bilingual factory: deep-merge the (bilingual) preset onto the default,
// then defensively normalize the canonical bilingual shapes. No flattening.
// Pure part (no database, no network), exported for the tests: the record
// that a template produces, with its provenance. The preset is copied first,
// so that the normalisation never changes the cached catalogue.
export function processingActivityFromTemplate(template, { id, tipoRegistro = TIPO_REGISTRO.TITOLARE, catalogVersion } = {}) {
  const base = createDefaultProcessingActivity({ id });
  const merged = deepMerge(base, JSON.parse(JSON.stringify(template.preset || {})));
  normalizeBilingualShapes(merged);

  merged.sourceTemplateId = template.templateId;
  // Provenance: version of the specific template (fallback: library version,
  // for catalogs without per-template versioning).
  merged.sourceTemplateVersion = typeof template.version === 'number'
    ? template.version
    : (typeof catalogVersion === 'number' ? catalogVersion : null);
  merged.sourceTemplateLanguage = '';
  merged.id = base.id;
  merged.tenantId = DEFAULT_TENANT_ID;
  merged.tipoRegistro = tipoRegistro;
  merged.schemaVersion = SCHEMA_VERSION;
  merged.metadata = base.metadata;
  return merged;
}

// Catalogue lookup, storage and audit around the pure factory.
export async function createProcessingActivityFromTemplate(templateId, tipoRegistro = TIPO_REGISTRO.TITOLARE) {
  const catalog = await listAvailableTemplates();
  const template = catalog.templates.find((t) => t.templateId === templateId);
  if (!template) {
    throw new Error(`Template not found: "${templateId}".`);
  }
  const merged = processingActivityFromTemplate(template, {
    id: newUUID(), tipoRegistro, catalogVersion: catalog.version
  });

  await db.processingActivities.add(merged);
  await logAudit({
    azione: AUDIT_AZIONE.CREATED, targetType: AUDIT_TARGET.PROCESSING_ACTIVITY,
    targetId: merged.id,
    summary: `Created processing activity "${displayName(merged.nome, merged.id)}" from template "${template.templateId}"`
  });
  return merged;
}

// ----------------------------------------------------------------------------
// Defensive bilingual normalization (post-merge).
// ----------------------------------------------------------------------------
function _isBil(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v)
    && ('it' in v) && ('en' in v)
    && Object.keys(v).every((k) => k === 'it' || k === 'en');
}
function bil(v) {
  if (_isBil(v)) return { it: v.it || '', en: v.en || '' };
  const s = (typeof v === 'string') ? v : '';
  return { it: s, en: '' };
}
function bilArr(v) {
  if (Array.isArray(v)) return v.map((x) => bil(x));
  if (v === undefined || v === null || v === '') return [];
  return [bil(v)];
}
export function normalizeBilingualShapes(r) {
  r.nome = bil(r.nome);
  r.descrizione = bil(r.descrizione);
  r.finalita = bilArr(r.finalita);

  const bg = r.baseGiuridica || (r.baseGiuridica = {});
  bg.art6 = Array.isArray(bg.art6) ? bg.art6 : [];
  bg.art9 = Array.isArray(bg.art9) ? bg.art9 : [];
  bg.dettagliArt6 = bil(bg.dettagliArt6);
  bg.dettagliArt9 = bil(bg.dettagliArt9);
  const li = bg.legittimoInteresseDettagli || (bg.legittimoInteresseDettagli = {});
  li.descrizione = bil(li.descrizione);
  li.garanzieAdottate = bil(li.garanzieAdottate);
  li.riferimentoBilanciamento = bil(li.riferimentoBilanciamento);
  li.bilanciamentoEffettuato = !!li.bilanciamentoEffettuato;
  li.bilanciamentoRichiesto = (li.bilanciamentoRichiesto !== undefined) ? !!li.bilanciamentoRichiesto : true;

  const cp = r.datiCondannePenaliReati || (r.datiCondannePenaliReati = {});
  cp.presenti = !!cp.presenti;
  cp.normativaAutorizzativa = bil(cp.normativaAutorizzativa);

  r.categorieInteressati = bilArr(r.categorieInteressati);
  r.categorieDati = bilArr(r.categorieDati);
  r.fonteDeiDatiDettagli = bil(r.fonteDeiDatiDettagli);

  r.categorieDestinatari = bilArr(r.categorieDestinatari);
  if (Array.isArray(r.responsabiliEsterni)) {
    r.responsabiliEsterni = r.responsabiliEsterni.map((re) => {
      const x = re || {};
      x.denominazione = bil(x.denominazione);
      x.sede = bil(x.sede);
      x.finalita = bil(x.finalita);
      x.riferimentoContratto = bil(x.riferimentoContratto);
      x.notaRuoloPrivacy = bil(x.notaRuoloPrivacy);
      x.accordoArt28Presente = !!x.accordoArt28Presente;
      return x;
    });
  } else {
    r.responsabiliEsterni = [];
  }
  r.contitolari = Array.isArray(r.contitolari) ? r.contitolari.map(normContitolare) : [];
  r.titolariPerContoDelQuale = Array.isArray(r.titolariPerContoDelQuale)
    ? r.titolariPerContoDelQuale.map(normTitolarePerConto) : [];

  if (Array.isArray(r.trasferimentiExtraUE)) {
    r.trasferimentiExtraUE = r.trasferimentiExtraUE.map((tr) => {
      const x = tr || {};
      x.paese = bil(x.paese);
      x.riferimentoDocumentazione = bil(x.riferimentoDocumentazione);
      return x;
    });
  } else {
    r.trasferimentiExtraUE = [];
  }

  const tc = r.tempiConservazione || (r.tempiConservazione = {});
  tc.periodo = bil(tc.periodo);
  tc.criteri = bil(tc.criteri);

  const ms = r.misureSicurezza || (r.misureSicurezza = {});
  ms.tecniche = bilArr(ms.tecniche);
  ms.organizzative = bilArr(ms.organizzative);
  ms.rinvioDocumentale = bil(ms.rinvioDocumentale);

  const pda = r.processiDecisionaliAutomatizzati || (r.processiDecisionaliAutomatizzati = {});
  pda.presenti = !!pda.presenti;
  pda.descrizione = bil(pda.descrizione);
  pda.logica = bil(pda.logica);
  pda.conseguenze = bil(pda.conseguenze);
  pda.dirittiInteressato = bil(pda.dirittiInteressato);

  const pm = r.profilazioneMarketing || (r.profilazioneMarketing = {});
  pm.presente = !!pm.presente;
  pm.descrizione = bil(pm.descrizione);
  pm.logica = bil(pm.logica);
  pm.baseGiuridicaSpecifica = bil(pm.baseGiuridicaSpecifica);

  const vi = r.valutazioneDiImpatto || (r.valutazioneDiImpatto = {});
  vi.effettuata = !!vi.effettuata;
  vi.riferimentoDocumento = bil(vi.riferimentoDocumento);

  r.note = bil(r.note);

  // Art. 30(5) assessment (optional within data model 5).
  const val = (v) => (v === 'si' || v === 'no') ? v : 'da_valutare';
  const ob = r.obbligoRegistrazione || (r.obbligoRegistrazione = {});
  ob.rischioElevato = val(ob.rischioElevato);
  ob.casiArt35par3 = Array.isArray(ob.casiArt35par3) ? ob.casiArt35par3.filter((c) => ['a', 'b', 'c'].includes(c)) : [];
  ob.attivitaPrincipaleDpo = val(ob.attivitaPrincipaleDpo);
  ob.rischio = val(ob.rischio);
  ob.nonOccasionale = val(ob.nonOccasionale);
  ob.motivazione = bil(ob.motivazione);
  return r;
}

// ============================================================================
// EXPORTS
// ============================================================================
export { db, migrateProcessingActivity, migrateSettings };
