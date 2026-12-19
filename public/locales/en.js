/*
 * ropa30 — locales/en.js
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Copyright (C) 2026 Nicola Fabiano
 * Additional terms under Section 7 of the AGPL-3.0 apply: see ADDITIONAL-TERMS.md
 *
 * English interface strings (i18n). This file holds ONLY UI text and the
 * human labels for enum codes — never user content of the record, which
 * lives in the database as bilingual {it,en} objects.
 *
 * Structure:
 *   ui     -> interface strings, keyed exactly as app.js expects (this.L.*)
 *   enums  -> code -> label maps, one group per schema enum
 *
 * Some enum groups are intentionally empty for now (scaffolding); they will
 * be populated in Step B (read-only detail view). app.js does not import the
 * empty ones yet, so leaving them empty is behaviour-identical.
 */

export default {
  ui: {
    appTitle: 'ropa30 — The GDPR Article 30 register, simplified.',
    appDescription: 'The GDPR Article 30 register, simplified. A free, local-only web app.',
    langSwitcherLabel: 'Language',
    ariaSezioni: 'Sections',
    ariaTipoRegistro: 'Type of record',
    skipToContent: 'Skip to main content',
    brandTagline: 'The GDPR Article 30 register, simplified.',
    footerLicense: 'Released under AGPL-3.0-or-later, with additional terms',
    footerLicenseAria: 'Released under AGPL-3.0-or-later, with additional terms (text on Codeberg, opens in a new tab)',
    footerAuthor: 'Built by',
    footerRepoLabel: 'Source & issues',
    footerEmailLabel: 'Email',
    footerRepoAria: 'Source & issues on Codeberg (opens in a new tab)',
    footerEmailAria: 'Send a support email',
    footerGuidaLabel: 'Guide',
    footerGuidaUrl: 'https://codeberg.org/nicfab/ropa30/wiki/Home-en',
    btnAzioni: 'Actions',
    tabRegistroTitolare: 'Controller\u2019s record',
    tabRegistroResponsabile: 'Processor\u2019s record',
    azioniTitolo: 'Actions on the record',
    azioniSottotitolo: 'Backup, restore, export and controller details.',
    azioniChiudi: 'Close',

    welcomeTitolo: 'Record of processing activities',

    welcomeIntro: 'ropa30 lets you create, update and export the record of processing activities required by Art. 30 GDPR, local-first and without sending data to external servers.',

    welcomePunto1: 'Structure compliant with Art. 30 of Regulation (EU) 2016/679',

    welcomePunto2: 'Local-first: no account, no cloud, data kept in your browser',

    welcomePunto3: 'Open source, with export of the record to PDF, XLSX, ODS and Markdown',

    welcomePunto4: 'JSON backup to keep your data safe and restore it whenever you need',

    welcomeNotaLingua: 'The interface is in English because that’s your browser’s language. If you prefer another language, pick it from the drop-down menu at the top right: ropa30 will then always use it on this computer, even after you close and reopen the page.',

    welcomeNotaStorage: 'Your data stays saved in your browser. The browser may ask you to allow persistent storage: granting it helps reduce the risk of your data being removed automatically. In any case, export a JSON backup regularly to keep your record safe.',

    welcomeComeIniziare: 'How would you like to start?',

    welcomeImportTitolo: 'I already have a backup',

    welcomeImportTesto: 'Import a JSON backup file and restore an existing record.',

    welcomeImportBtn: 'Import backup',

    welcomeNuovoTitolo: 'Start from scratch',

    welcomeNuovoTesto: 'Set up the record by entering the controller’s details.',

    welcomeNuovoBtn: 'Start',

    welcomeNota: 'To start from scratch you need at least: controller name, controller\u2019s registered office (city and country), email address and language of the record.',

    onbTitolo: 'Set up your record',
    onbSottotitolo: 'Enter the controller\u2019s details and, if designated, those of the representative in the Union and of the data protection officer (DPO). These details form the header of your record of processing activities under Article 30 GDPR. Everything stays on your device: it never leaves the browser.',
    onbSezioneTitolare: 'Controller',
    onbSezioneIndirizzo: 'Address',
    onbSezioneContatti: 'Contacts',
    onbSezioneDpo: 'Data protection officer (DPO)',
    onbSezioneRegistro: 'Record',
    lblDenominazione: 'Name',
    lblFormaGiuridica: 'Legal form',
    lblCodiceFiscale: 'Tax code',
    lblPartitaIVA: 'VAT number',
    lblTelefono: 'Phone',
    lblVia: 'Street', lblCivico: 'No.', lblCap: 'Postal code', lblCitta: 'City',
    lblProvincia: 'Province', lblPaese: 'Country',
    lblEmail: 'Email', lblPec: 'Certified email (PEC)', lblSitoWeb: 'Website',
    onbSezioneRappresentante: 'Representative in the Union (Art. 27)',
    lblRappPresente: 'A representative in the Union has been designated',
    lblRappDenominazione: 'Representative name',
    lblRappContatto: 'Representative contact details',
    onbSezioneObbligo: 'Obligation to keep the record (Art. 30(5))',
    lblPersoneImpiegate: 'Persons employed',
    lblNaturaOrg: 'Nature of the organisation',
    lblDpoBase: 'Basis for the designation of the DPO',
    optNonIndicato: 'Not stated',
    obbRegimeVigente: 'Article 30(5) applies in the text in force: the derogation covers enterprises and organisations employing fewer than 250 persons.',
    obbRegimeOmnibus: 'Article 30(5) applies as amended by {riferimento}, in force from {data}: the derogation covers enterprises and organisations employing fewer than 1000 persons.',
    filtroObbligoLabel: 'Filter by obligation to record',
    filtroObbligoTutti: 'All processing activities',
    filtroObbligoObbligatori: 'Recording mandatory',
    filtroObbligoVolontari: 'Recording voluntary',
    estrattoObbligo: 'Obligation to record',
    editorEsitoTitolo: 'Result of the assessment (indicative)',
    editorDpiaSuggerimento: 'An impact assessment has been carried out for this processing: the risk is, as a rule, high.',
    lblDpoNominato: 'A DPO has been designated',
    lblDpoNome: 'DPO name',
    lblDpoEmail: 'DPO email', lblDpoPec: 'DPO certified email (PEC)',
    lblLingueRegistro: 'Languages of the record',
    lblLinguaPrincipale: 'Primary language',
    lblDataCreazione: 'Creation date',
    hintLingueRegistro: 'Choose which languages to draft the record in. Enable one or both; the primary language is used by default.',
    erroreNessunaLingua: 'Select at least one language for the record.',
    onbObbligatorio: '* Required to save: name, city, country, email and at least one language of the record.',
    erroreEmail: 'Enter a valid email address.',
    onbErrore: 'An error occurred while saving. Please try again.',
    btnSalva: 'Save and continue',

    listaTitolo: 'Record of processing activities',
    listaModificaTitolare: 'Edit controller details',
    listaVuotaTitolo: 'No processing activities yet',
    listaVuotaTesto: 'Your record is empty. Add your first activity starting from a template.',
    btnAggiungiTrattamento: 'Add activity',
    listaFinalita: 'Purposes',
    listaBaseGiuridica: 'Legal basis',
    creazioneErrore: 'The activity could not be added. Please try again.',
    btnEsporta: 'Full backup',
    backupAvviso: 'The full backup contains personal data and is not encrypted: keep it in a safe place, or use the \u201cEncrypted backup\u201d.',
    erroreBackup: 'The backup could not be exported. Please try again.',
    btnBackupCifrato: 'Encrypted backup',
    bcTitolo: 'Encrypted backup',
    bcTesto: 'The backup is encrypted in your browser (AES-256) with a password you choose. The file can only be restored with that password.',
    bcLblPassword: 'Password',
    bcLblConferma: 'Confirm password',
    bcMinimo: 'At least 12 characters. A phrase of several words is secure and easy to remember.',
    bcErroreCorta: 'The password must be at least 12 characters long.',
    bcErroreDiversa: 'The two passwords do not match.',
    bcAvvisoPerdita: 'The password is not stored anywhere and cannot be recovered: if you lose it, the backup cannot be restored.',
    bcLblCapito: 'I understand that without the password the backup cannot be recovered.',
    bcScarica: 'Encrypt and download',
    bcAnnulla: 'Cancel',
    bcErrore: 'The encrypted backup could not be created. Please try again.',
    rpTitolo: 'Encrypted backup',
    rpTesto: 'The selected file is an encrypted backup. Enter the password to open it.',
    rpLblPassword: 'Password',
    rpConferma: 'Open',
    rpAnnulla: 'Cancel',
    rpErrorePassword: 'Wrong password or damaged file. Your current data was not modified.',
    cryptoNonDisponibile: 'Encryption is not available in this browser. Use an up-to-date browser and open ropa30 over https://.',
    cercaPlaceholder: 'Search by name, purpose or legal basis\u2026',
    cercaAria: 'Search activities',
    contatoreUno: 'activity',
    contatoreMolti: 'activities',
    nessunRisultatoTitolo: 'No results',
    nessunRisultatoTesto: 'No activity matches your search. Try different terms.',
    btnPulisci: 'Clear',
    filtroUnitaLabel: 'Filter by organisational unit',
    filtroUnitaTutte: 'All units',
    tdTitolo: 'Controller details',
    tdTitoloResponsabile: 'Processor details',
    tdDenominazione: 'Name',
    tdFormaGiuridica: 'Legal form',
    tdCodiceFiscale: 'Tax code',
    tdPartitaIVA: 'VAT number',
    tdIndirizzo: 'Address',
    tdTelefono: 'Phone',
    tdEmail: 'Email',
    tdPec: 'Certified email (PEC)',
    tdSitoWeb: 'Website',
    tdRappresentante: 'Representative in the Union',
    tdRappContatto: 'Representative contact details',
    tdDpoNome: 'DPO',
    tdDpoEmail: 'DPO email',
    tdDpoPec: 'DPO certified email (PEC)',
    estrattoTitolo: 'Extract from the record of processing activities',
    estrattoUnita: 'Unit',
    sennaNome: '(untitled)',
    mancaEN: 'Missing EN',
    mancaIT: 'Missing IT',

    catalogoTitolo: 'Choose a template',
    catalogoSottotitolo: 'Pick a model to start from: it will be added to your record and you can customise it.',
    catalogoDisclaimer: 'Templates are carefully drafted starting points, but must be adapted to your context and verified. They do not constitute legal advice.',
    catalogoCercaPlaceholder: 'Search a template\u2026',
    catalogoCercaAria: 'Search templates',
    catalogoFiltroSettore: 'Filter templates by sector',
    catalogoSettoreTutti: 'All sectors',
    catalogoNessunRisultato: 'No template matches your search.',
    btnCrea: 'Add',
    btnChiudi: 'Close',
    dettaglioTornaLista: 'Back to the record',
    dettaglioModifica: 'Edit',
    dettaglioElimina: 'Delete',
    provCreato: 'Created on {data}',
    provModificato: 'Last modified on {data}',
    provTemplate: 'From template “{nome}”',
    provTemplateVersione: 'From template “{nome}”, version {v}',
    provTemplateVersioneData: 'From template “{nome}”, version {v} ({data})',
    provAggTitolo: 'An updated version of the template is available',
    provAggTesto: '“{nome}”: version {v}. This processing activity has not been changed.',
    provAggTestoData: '“{nome}”: version {v} ({data}). This processing activity has not been changed.',
    provAggNovita: 'What’s new:',
    provAggNota: 'Version {v} ({data}): {nota}',
    eliminaConfermaTitolo: 'Delete this activity?',
    azioniReset: 'Erase all data',
    resetConfermaTitolo: 'Erase all data?',
    resetConfermaTesto: 'You are about to delete all data stored in this browser: settings, processing activities and the activity log. This action cannot be undone.',
    resetConfermaNota: 'Before proceeding, we recommend downloading a JSON backup so you can restore the record later.',
    resetScaricaBackup: 'Download backup',
    resetAnnulla: 'Cancel',
    resetConferma: 'Erase all data',
    eliminaConfermaTesto: 'You are about to permanently delete this processing activity from the record. This action cannot be undone. The deletion is recorded in the activity log (audit).',
    eliminaConfermaNota: 'For an Article 30 record, consider keeping ceased activities rather than deleting them.',
    eliminaConferma: 'Delete permanently',
    eliminaAnnulla: 'Cancel',
    eliminaFatto: 'Activity deleted',
    eliminaErrore: 'Error while deleting',
    editorTitolo: 'Edit processing activity',
    editorSalva: 'Save',
    editorAnnulla: 'Cancel',
    editorErroreSalva: 'An error occurred while saving. Please try again.',
    editorNomeMancante: 'The name is required in the primary language of the record.',
    editorAggiungiVoce: 'Add item',
    editorAggiungiElemento: 'Add entry',
    editorRimuovi: 'Remove',
    editorVuotoVoci: 'No items. Use \u201cAdd item\u201d to insert one.',
    editorVuotoElementi: 'No entries. Use \u201cAdd entry\u201d to insert one.',
    editorConfermaTitolo: 'Unsaved changes',
    editorConfermaTesto: 'You have unsaved changes. Are you sure you want to leave without saving?',
    editorConfermaEsci: 'Leave without saving',
    editorConfermaResta: 'Keep editing',
    editorColonnaIt: 'Italiano',
    editorColonnaEn: 'English',
    editorEspandiTutto: 'Expand all',
    editorComprimiTutto: 'Collapse all',
    restoreImporta: 'Import / Restore',
    restoreTitoloConferma: 'Confirm restore?',
    restoreDisclaimerBackup: 'For safety, before overwriting your current data, ropa30 will automatically download a JSON backup of the current state.',
    restoreTestoConferma: 'You are about to restore content from the backup file. This REPLACES all current data and cannot be undone.',
    restoreRiepilogoTrattamenti: 'Processing activities in file:',
    restoreRiepilogoData: 'Backup created on:',
    restoreConferma: 'Restore (replace everything)',
    restoreAnnulla: 'Cancel',
    restoreSuccesso: 'Restore completed',
    restoreErroreFile: 'The selected file is not a valid ropa30 backup',
    restoreErroreRipristino: 'An error occurred during the restore. Your data was not modified.',
    printTitoloRegistro: 'Record of processing activities',
    printSuffissoTitolare: ' — Controller (Art. 30(1))',
    printSuffissoResponsabile: ' — Processor (Art. 30(2))',
    printGeneratoIl: 'Generated on',
    exportRegistro: 'Export record',
    exportTitolo: 'Export the record',
    exportSottotitolo: 'Choose the document format to generate.',
    exportPdf: 'PDF',
    exportPdfDesc: 'For printing, retention and submission.',
    exportXlsx: 'XLSX',
    exportXlsxDesc: 'For processing in Microsoft Excel.',
    exportOds: 'ODS',
    exportOdsDesc: 'For LibreOffice / OpenDocument.',
    exportDocumento: 'Markdown',
    exportDocumentoDesc: 'Structured document, convertible to Word and PDF, with a completeness check.',
    exportChiudi: 'Close',
    exportFatto: 'Export completed',
    exportErrore: 'Error while exporting the record'
  },

  enums: {
    categoria: {
      marketing: 'Marketing',
      risorse_umane: 'Human resources',
      sicurezza: 'Security',
      clientela: 'Customers',
      fornitori: 'Suppliers',
      amministrazione: 'Administration',
      legale: 'Legal',
      web: 'Web'
    },
    settore: {
      comune: 'General',
      pa: 'Public Administration',
      universita: 'University',
      caf: 'Tax assistance centre (CAF)',
      studi_legali: 'Law firms',
      sanita: 'Healthcare / Medical practices',
      scuole: 'Schools',
      commercialisti_consulenti_lavoro: 'Accountants / Labour consultants',
      terzo_settore: 'Non-profit / Associations',
      condomini: 'Condominiums / Property managers',
      ecommerce_retail: 'E-commerce / Retail',
      assicurazioni: 'Insurance / Brokers',
      immobiliare: 'Real estate / Agencies',
      it_provider: 'IT providers / Software houses',
      hospitality: 'Hospitality / Accommodation'
    },
    art6: {
      consenso: 'Consent',
      contratto: 'Contract',
      obbligo_legale: 'Legal obligation',
      interesse_vitale: 'Vital interest',
      interesse_pubblico: 'Public interest',
      legittimo_interesse: 'Legitimate interest'
    },

    art9: {
      consenso_esplicito: 'Explicit consent',
      obblighi_lavoro: 'Employment, social security and social protection obligations',
      interesse_vitale: 'Vital interests of the data subject',
      associazioni: 'Activities of a foundation, association or not-for-profit body',
      dati_resi_pubblici: 'Data manifestly made public by the data subject',
      giustizia: 'Establishment, exercise or defence of legal claims',
      interesse_pubblico: 'Reasons of substantial public interest',
      medicina_lavoro: 'Occupational medicine and assessment of working capacity',
      sanita_pubblica: 'Public interest in the area of public health',
      archiviazione: 'Archiving, scientific/historical research or statistical purposes'
    },
    fonteDeiDati: {
      interessato: 'Directly from the data subject',
      terzi: 'From third parties',
      fonti_pubbliche: 'From publicly accessible sources',
      misto: 'Mixed origin'
    },
    azioneFinale: {
      cancellazione: 'Erasure',
      anonimizzazione: 'Anonymisation',
      archiviazione: 'Archiving',
      cancellazione_o_anonimizzazione: 'Erasure or anonymisation'
    },
    garanziaTrasferimento: {
      decisione_adeguatezza: 'Adequacy decision (Art. 45)',
      scc: 'Standard contractual clauses \u2013 SCC (Art. 46)',
      bcr: 'Binding corporate rules \u2013 BCR (Art. 47)',
      codice_condotta: 'Approved code of conduct (Art. 46)',
      certificazione: 'Approved certification mechanism (Art. 46)',
      deroga_art49: 'Derogation for specific situations (Art. 49)',
      da_verificare: 'To be verified'
    },
    tipoRegistro: {
      titolare: 'Controller',
      responsabile: 'Processor'
    },
    personeImpiegate: {
      meno250: 'Fewer than 250',
      da250a999: '250 to 999',
      almeno1000: '1000 or more'
    },
    naturaOrganizzazione: {
      privata: 'Private enterprise or organisation',
      pubblica: 'Public authority or body'
    },
    baseDesignazioneDpo: {
      art37_1_a: 'Art. 37(1)(a)',
      art37_1_b: 'Art. 37(1)(b)',
      art37_1_c: 'Art. 37(1)(c)',
      facoltativa: 'Voluntary designation'
    },
    valutazione: {
      da_valutare: 'To be assessed',
      si: 'Yes',
      no: 'No'
    },
    casiArt35par3: {
      a: '(a) systematic and extensive evaluation of personal aspects, including profiling, with legal effects',
      b: '(b) large-scale processing of special categories of data or of data relating to criminal convictions and offences',
      c: '(c) systematic monitoring of a publicly accessible area on a large scale'
    }
  },
  // ---- Markdown document of the record (exporters/documento-md.js) ----
  // The keys of the "ropa30" metadata block are language-neutral identifiers
  // (public/schema/v1/document-metadata.schema.json); "commenti" holds their
  // labels, written as YAML comments. '_titolo' labels an object key itself.
  documento: {
    keywords: ['GDPR', 'Art. 30', 'records of processing activities'],
    controllo: 'Document control',
    voce: 'Item',
    valore: 'Value',
    ambito: 'Scope',
    registroCompleto: 'Full record',
    attivitaIncluse: 'Activities included',
    lingua: 'Language',
    nomiLingua: { it: 'Italian', en: 'English' },
    generatoIl: 'Generated on',
    versioneRopa30: 'ropa30 version',
    modelloDati: 'data model',
    impronta: 'Integrity fingerprint',
    improntaSpiegazione: 'SHA-256 of the text following the initial metadata',
    sintesi: 'Summary of activities',
    colonnaNumero: '#',
    colonnaAttivita: 'Activity',
    colonnaCompletezza: 'Completeness',
    completa: 'Complete',
    nDaCompletare: '{n} items to complete',
    nDaCompletareUno: '1 item to complete',
    nDaVerificare: '{n} items to check',
    nDaVerificareUno: '1 item to check',
    verifica: 'Completeness check',
    riepilogo: 'Activities with items to complete or to check: {a} of {t}',
    nessunElemento: 'No items to complete or to check.',
    daCompletare: 'To be completed',
    daVerificare: 'To be checked',
    voceN: 'entry {n}',
    organizzazioneVerifica: 'Data of the organisation',
    traduzioniMancanti: 'Missing translations',
    traduzioneMancante: '(missing translation)',
    notaVerifica: 'The check is based on the mapping of the contents of Art. 30 in the ropa30 data specification and is indicative. Template texts still to be replaced, shown in square brackets, are treated as not filled in.',
    attivita: 'Processing activities',
    creataIl: 'Created on',
    modificataIl: 'Last modified on',
    versione: 'version',
    revisione: 'revision',
    modelloOrigine: 'Source template',
    generatoCon: 'Document generated with ropa30 {versione} (https://ropa30.eu) — Built by Nicola Fabiano.',
    avvertenza: 'The document contains the data entered by the organisation. The templates, the guidance texts and the indicative assessment of the obligation to keep records (Art. 30(5)) do not constitute legal advice and do not replace the assessment of the controller or processor, who remains solely responsible for the content of the record.',
    campiOrganizzazione: {
      denominazione: 'Name',
      indirizzo: 'Registered office (city and country)',
      email: 'Email address',
      rappresentante: 'Representative in the Union (Art. 27)',
      dpo: 'Data protection officer'
    },
    commenti: {
      specifica: 'Metadata schema',
      versioneSpecifica: 'Version of the data specification',
      formatoDocumento: 'Version of the document format',
      tipoRegistro: 'Type of record',
      lingua: 'Language of the document',
      numeroAttivita: 'Number of activities included',
      estratto: {
        _titolo: 'Scope of the document',
        attivo: 'Extract',
        unitaOrganizzativa: 'Organisational unit',
        filtroObbligo: 'Filter on the obligation to record'
      },
      generatoIl: 'Date and time of generation',
      versioneApplicazione: 'ropa30 version',
      versioneModelloDati: 'Data model version',
      completezza: {
        _titolo: 'Summary of the completeness check',
        attivitaDaCompletare: 'Activities with items to complete',
        attivitaDaVerificare: 'Activities with items to check',
        traduzioniMancanti: 'Missing translations'
      },
      improntaSha256: 'SHA-256 fingerprint of the text following the metadata'
    }
  },

  detail: {
    sezioni: {
      identificazione: 'Identification',
      finalita: 'Purposes',
      basiGiuridiche: 'Legal bases',
      condannePenali: 'Criminal convictions and offences',
      categorieInteressati: 'Categories of data subjects',
      categorieDati: 'Categories of data',
      destinatari: 'Recipients',
      trasferimenti: 'Transfers to third countries',
      conservazione: 'Retention',
      sicurezza: 'Security measures',
      automatizzati: 'Automated processing and profiling',
      dpiaNote: 'Impact assessment and notes',
      obbligo: 'Obligation to record (Art. 30(5))'
    },
    campi: {
      // Sec. 1 — Identification
      nome: 'Processing activity name',
      descrizione: 'Description',
      tipoRegistro: 'Record type',
      dataInizioTrattamento: 'Processing start date',
      unitaOrganizzativa: 'Organisational units',
      uoUnita: 'Unit / Office',
      codiceUtente: 'Internal code',

      // Sec. 2 — Purposes
      finalita: 'Purposes of the processing',

      // Sec. 3 — Legal bases
      art6: 'Legal basis (Art. 6)',
      dettagliArt6: 'Legal basis details',
      liDescrizione: 'Description of the legitimate interest',
      liGaranzie: 'Safeguards adopted',
      liBilanciamentoEffettuato: 'Balancing test carried out',
      liBilanciamentoRichiesto: 'Balancing test required',
      liRiferimento: 'Reference to the balancing test',
      art9: 'Conditions for special categories (Art. 9)',
      dettagliArt9: 'Details on Art. 9 conditions',

      // Sec. 4 — Criminal convictions and offences (Art. 10)
      condanneePresenti: 'Processing of Art. 10 data',
      condanneNormativa: 'Law authorising the processing',

      // Sec. 5 — Categories of data subjects
      categorieInteressati: 'Categories of data subjects',

      // Sec. 6 — Categories of data
      categorieDati: 'Categories of personal data',
      fonteDeiDati: 'Source of the data',
      fonteDeiDatiDettagli: 'Details on the data source',

      // Sec. 7 — Recipients
      categorieDestinatari: 'Categories of recipients',
      responsabiliEsterni: 'Processors (external)',
      reDenominazione: 'Name',
      titolariPerContoDelQuale: 'Controllers on whose behalf the processor acts (Art. 30(2)(a))',
      tcDenominazione: 'Name of the controller',
      tcContatti: 'Controller\u2019s contact details',
      tcRappresentante: 'Controller\u2019s representative (Art. 27), where designated',
      tcDpo: 'Controller\u2019s data protection officer, where designated',
      tcRiferimentoContratto: 'Reference to the contract or other legal act (Art. 28(3))',
      contitolari: 'Joint controllers (Art. 30(1)(a))',
      ctDenominazione: 'Name of the joint controller',
      ctContatti: 'Contact details',
      ctRiferimentoAccordo: 'Reference to the arrangement (Art. 26)',
      reSede: 'Registered office',
      reFinalita: 'Purpose of the entrusted processing',
      reAccordoArt28: 'Art. 28 agreement in place',
      reRiferimentoContratto: 'Contract reference',
      reNotaRuolo: 'Note on the privacy role',

      // Sec. 8 — Transfers to third countries
      trasferimentiExtraUE: 'Transfers to third countries',
      trPaese: 'Country / International organisation',
      trGaranzia: 'Safeguard applied',
      trRiferimento: 'Reference to documentation',

      // Sec. 9 — Retention
      conservazionePeriodo: 'Retention period',
      conservazioneCriteri: 'Criteria for determining the period',
      azioneFinale: 'Action at the end of retention',

      // Sec. 10 — Security measures
      misureTecniche: 'Technical measures',
      misureOrganizzative: 'Organisational measures',
      sicurezzaRinvio: 'Reference to security documentation',

      // Sec. 11 — Automated processing and profiling
      pdaPresenti: 'Automated decision-making present',
      pdaDescrizione: 'Description of the automated process',
      pdaLogica: 'Logic involved',
      pdaConseguenze: 'Envisaged consequences for the data subject',
      pdaDiritti: 'Rights of the data subject',
      profPresente: 'Marketing profiling present',
      profDescrizione: 'Description of the profiling',
      profLogica: 'Logic of the profiling',
      profBaseGiuridica: 'Specific legal basis for profiling',

      // Sec. 12 — DPIA and notes
      dpiaEffettuata: 'Data protection impact assessment carried out',
      dpiaRiferimento: 'Reference to the DPIA document',
      note: 'Notes',
      obEsito: 'Result of the assessment (indicative)',
      obRischioElevato: 'High risk to rights and freedoms (Art. 35)',
      obCasiArt35: 'Cases of Art. 35(3)',
      obAttivitaDpo: 'Core activity requiring a DPO (Art. 37(1)(b) or (c))',
      obRischio: 'Risk to rights and freedoms',
      obNonOccasionale: 'Processing not occasional',
      obMotivazione: 'Reasons for the assessment'
    },
    stati: {
      vuoto: '\u2014',
      nonPresente: 'Not present',
      nonApplicabile: 'Not applicable',
      si: 'Yes',
      no: 'No'
    }
  },

  // ---- Contextual GDPR guidance in the editor (EN) ----
  // Keys: control key; sub-fields of repeatable groups: '<group>.<key>'.
  // Fields without an entry show no guidance button.
  guida: {
    _pulsante: 'Help',
    nome: 'Give the processing activity a short, recognisable name that indicates what it is, for example "Personnel management" or "Customer newsletter". In the processor\u2019s record the name indicates the category of processing carried out on behalf of the controller (Art. 30(2)(b)).',
    descrizione: 'Describe in a few lines what the processing consists of: which operations are carried out, with which tools and in which context. A clear description makes the record understandable to the supervisory authority, to which it must be made available on request (Art. 30(4)).',
    tipoRegistro: 'Choose "Controller" if you determine the purposes and means of the processing (Art. 4(7)); choose "Processor" if you process the data on behalf of a controller (Art. 4(8)). The two records have different contents (Art. 30(1) and (2)), and the editor fields adapt to your choice.',
    contitolari: 'Fill in only if you determine the purposes and means of this processing jointly with other controllers (Art. 26). Give the name and contact details of each joint controller (Art. 30(1)(a)).',
    'contitolari.riferimentoAccordo': 'The arrangement between joint controllers sets out their respective responsibilities, in particular for the exercise of data subjects\u2019 rights and for the information to be provided to them. Its essence must be made available to the data subject (Art. 26(1) and (2)).',
    titolariPerContoDelQuale: 'List each controller on whose behalf you carry out the processing, with name and contact details and, where designated, its representative (Art. 27) and its data protection officer (Art. 30(2)(a)).',
    'titolariPerContoDelQuale.riferimentoContratto': 'Processing by a processor is governed by a contract or other legal act that binds it to the controller and sets out the controller\u2019s instructions (Art. 28(3)). Give its details, for example date and subject matter.',
    dataInizioTrattamento: 'Optional. The date from which the processing has been carried out: it helps to trace the history of the record and to check, for example, retention periods.',
    unitaOrganizzativa: 'Optional. The office or department that carries out the processing; if it is shared between several units, add one for each. It allows you to filter the record and export an extract per unit.',
    codiceUtente: 'Optional. A free code, for example "HR-01", to link the processing activity to other documentation of the organisation.',
    finalita: 'State the specified, explicit and legitimate purposes for which you process the data (Art. 5(1)(b)). One purpose per line, worded specifically: not "data management" but "payroll processing". This is mandatory content of the controller\u2019s record (Art. 30(1)(b)).',
    art6: 'Select the condition for lawfulness on which the processing is based (Art. 6(1)). It is not required by Art. 30, but documenting it helps to demonstrate compliance with the lawfulness principle (Art. 5(1)(a) and (2)). If different purposes have different bases, explain this in the details.',
    dettagliArt6: 'Specify the actual ground: for a legal obligation or a task in the public interest, the relevant legal provision (Art. 6(3)); for a contract, the type of relationship; for consent, how it is obtained and recorded (Art. 7(1)).',
    liDescrizione: 'Only if the legal basis is legitimate interests (Art. 6(1)(f)). Describe the interest pursued by the controller or by a third party, which must be lawful, clearly articulated and real. This basis does not apply to processing carried out by public authorities in the performance of their tasks.',
    liGaranzie: 'The measures taken to reduce the impact on data subjects so that the legitimate interest prevails, for example data minimisation, pseudonymisation or an easy way to object (Art. 21).',
    liBilanciamentoEffettuato: 'State whether you have documented the balancing between the legitimate interest and the interests or fundamental rights and freedoms of data subjects, taking into account their reasonable expectations (Recital 47).',
    liBilanciamentoRichiesto: 'Indicate whether a balancing test is needed for this processing. When the legal basis is legitimate interests, the test is used to demonstrate that the interests or rights of data subjects do not override that interest. The test is also known as a Legitimate Interests Assessment (LIA).',
    liRiferimento: 'The details of the document in which the test is recorded, for example title, date and version, so that it can be produced on request (Art. 5(2)).',
    art9: 'Fill in only if you process special categories of data: data concerning health, genetic or biometric data, racial or ethnic origin, political opinions, religious or philosophical beliefs, trade union membership, sex life or sexual orientation. Processing them is prohibited unless one of the conditions in Art. 9(2) applies, to be indicated in addition to the legal basis under Art. 6.',
    dettagliArt9: 'Specify the ground for the chosen condition: for example the Union or Member State law that authorises the processing (Art. 9(2)(b), (g), (h), (i)), or how explicit consent is obtained (point (a)). In Italy, for processing necessary for reasons of substantial public interest (point (g)), see also Article 2-sexies of the Personal Data Protection Code (Legislative Decree 196/2003).',
    condanneePresenti: 'State whether the processing concerns personal data relating to criminal convictions and offences or related security measures. Such data may be processed only under the control of official authority or when authorised by Union or Member State law providing for appropriate safeguards (Art. 10).',
    condanneNormativa: 'State the Union or Member State law that authorises the processing and provides for its safeguards (Art. 10). In Italy, see Article 2-octies of the Personal Data Protection Code (Legislative Decree 196/2003).',
    categorieInteressati: 'Describe the categories of natural persons to whom the data relate, for example "employees", "job applicants", "customers", "website visitors". One category per line; also note the presence of vulnerable persons, such as children. This is mandatory content of the controller\u2019s record (Art. 30(1)(c)).',
    categorieDati: 'Describe the categories of personal data processed, for example "identification and contact data", "salary data", "browsing data". One category per line; explicitly identify special categories (Art. 9) and data relating to criminal convictions and offences (Art. 10). This is mandatory content of the controller\u2019s record (Art. 30(1)(c)).',
    fonteDeiDati: 'State whether the data are collected from the data subject or from other sources. The distinction determines the information obligations: Art. 13 for data collected from the data subject, Art. 14 for data obtained from other sources. It is not required by Art. 30.',
    fonteDeiDatiDettagli: 'Specify from which persons or sources the data originate, including whether they come from publicly accessible sources: this is the information to be given to data subjects under Art. 14(2)(f).',
    categorieDestinatari: 'State the categories of recipients to whom the data have been or will be disclosed, including recipients in third countries or international organisations (Art. 30(1)(d)), for example "banks", "social security bodies", "IT service providers". Processors are also recipients (Art. 4(9)).',
    responsabiliEsterni: 'List the processors to which you entrust operations on these data, i.e. those who process them on your behalf, for example the payroll consultant or the software provider (Art. 4(8)). You may only use processors providing sufficient guarantees (Art. 28(1)).',
    'responsabiliEsterni.accordoArt28Presente': 'State whether the contract or other legal act governing the processing by the processor is in place, with the content required by Art. 28(3): subject matter, duration, nature and purpose of the processing, type of data, categories of data subjects, obligations and rights of the controller.',
    'responsabiliEsterni.notaRuoloPrivacy': 'Note any clarification of the party\u2019s role, for example whether the provider acts partly as an independent controller or engages sub-processors (Art. 28(2) and (4)).',
    trasferimentiExtraUE: 'Fill in only if the data are transferred to third countries or international organisations, including through providers or cloud services established, or using sub-processors, outside the European Economic Area. The transfer is allowed only in compliance with Chapter V of the GDPR (Arts. 44-49). This is content of the record where applicable (Art. 30(1)(e); 30(2)(c)).',
    'trasferimentiExtraUE.paese': 'State the third country or international organisation to which the data are transferred (Art. 30(1)(e)).',
    'trasferimentiExtraUE.garanziaApplicata': 'State the instrument that makes the transfer lawful: an adequacy decision (Art. 45); appropriate safeguards such as standard data protection clauses or binding corporate rules (Arts. 46 and 47); or, as a last resort, a derogation for specific situations (Art. 49).',
    'trasferimentiExtraUE.riferimentoDocumentazione': 'State where the safeguard is documented, for example the signed clauses and any transfer impact assessment. For transfers based on the second subparagraph of Art. 49(1), the record must include the documentation of suitable safeguards (Art. 30(1)(e)).',
    conservazionePeriodo: 'Where possible, state the envisaged time limit for erasure of the different categories of data (Art. 30(1)(f)), for example "10 years after the end of the relationship". If no fixed limit can be set, describe in the next field the criteria used to determine it.',
    conservazioneCriteri: 'The criteria used to set the retention period, for example a legal obligation, the limitation period for claims or the duration of the relationship. Data must be kept for no longer than is necessary for the purposes (Art. 5(1)(e)), and the period or the criteria must be communicated to data subjects (Art. 13(2)(a); Art. 14(2)(a)).',
    azioneFinale: 'What happens to the data at the end of the period: erasure; anonymisation, after which the data are no longer personal data; or retention for archiving purposes in the public interest, scientific or historical research purposes or statistical purposes, with the safeguards of Art. 89.',
    misureTecniche: 'Describe in general terms the technical measures in place, for example encryption, access control, backups, system updates, access logging. The measures must ensure a level of security appropriate to the risk (Art. 32(1)). Their general description is content of the record where possible (Art. 30(1)(g); 30(2)(d)).',
    misureOrganizzative: 'Describe the organisational measures, for example instructions and training for authorised staff (Art. 29 and Art. 32(4)), procedures for handling personal data breaches (Arts. 33 and 34), regular testing of the effectiveness of the measures (Art. 32(1)(d)). In Italy, for assigning tasks and functions to designated persons, see Article 2-quaterdecies of the Code.',
    sicurezzaRinvio: 'Optional. Refer to the documents in which the measures are described in detail, for example the security policy or the risk assessment: the record contains only a general description.',
    pdaPresenti: 'State whether the processing involves decisions based solely on automated processing, including profiling, which produce legal effects or similarly significantly affect the person (Art. 22). It is not required by Art. 30, but it must be communicated to data subjects (Art. 13(2)(f); Art. 14(2)(g)).',
    pdaDescrizione: 'Describe the automated decision and at which stage of the processing it takes place.',
    pdaLogica: 'Meaningful information about the logic involved, to be provided to data subjects (Art. 13(2)(f); Art. 14(2)(g)).',
    pdaConseguenze: 'The significance and the envisaged consequences of such processing for the data subject (Art. 13(2)(f)).',
    pdaDiritti: 'State the exception on which the decision is based (contract, law or explicit consent: Art. 22(2)) and the measures safeguarding the data subject. In the cases of contract and explicit consent, these include at least the right to obtain human intervention, to express one\u2019s point of view and to contest the decision (Art. 22(3)).',
    profPresente: 'State whether the data are used for profiling for direct marketing purposes, i.e. to evaluate personal aspects such as preferences or interests (Art. 4(4)). The data subject always has the right to object to such processing (Art. 21(2) and (3)).',
    profDescrizione: 'Describe which profiles are built and for which marketing purpose.',
    profLogica: 'Which data and which criteria the profiling is based on.',
    profBaseGiuridica: 'The legal basis of the profiling, which may differ from that of the main processing (Art. 6(1)). In Italy, for electronic marketing communications, see also Article 130 of the Code.',
    dpiaEffettuata: 'State whether a data protection impact assessment has been carried out for this processing. It is mandatory where the processing is likely to result in a high risk to the rights and freedoms of natural persons (Art. 35(1)), in particular in the cases of Art. 35(3) and those listed by the supervisory authority (Art. 35(4)). In Italy, the list is set out in the Garante\u2019s decision No. 467 of 11 October 2018.',
    dpiaRiferimento: 'The details of the impact assessment document, for example title, date and version, so that it can be produced on request.',
    note: 'Optional. Any other information useful to understand the processing, for example decisions taken, ongoing reviews or references to other documents.',
    obRischioElevato: 'Assess whether the processing is likely to result in a high risk. Indicators of high risk are the cases of Art. 35(3) and those in the lists of the supervisory authority (in Italy, the Garante\u2019s decision No. 467 of 11 October 2018). The processing of special categories of data in the field of employment (Art. 9(2)(b)) does not in itself result in a high risk. If you have carried out an impact assessment, the risk is, as a rule, high.',
    obCasiArt35: 'Select the cases of Art. 35(3) that apply to the processing. In these cases an impact assessment is mandatory and ROPA30 treats the processing as high risk.',
    obAttivitaDpo: 'Answer yes if the processing is part of the core activities of the organisation and consists of regular and systematic monitoring of data subjects on a large scale (Art. 37(1)(b)) or of large-scale processing of special categories of data or of data relating to criminal convictions and offences (point (c)). Processing ancillary to the core activity, such as personnel management, does not as a rule qualify.',
    obRischio: 'Assess whether the processing is likely to result in a risk to the rights and freedoms of data subjects (Art. 30(5), text in force). This criterion is broader than the high risk of Art. 35.',
    obNonOccasionale: 'Processing is not occasional when it is carried out regularly or recurrently, even on a small scale, such as payroll or customer management.',
    obMotivazione: 'Optional. Summarise the reasons for the assessment, so that you can demonstrate it on request (Art. 5(2)).'
  },
  // Section-level guidance for the organisation sheet (onboarding form).
  guidaOrg: {
    titolare: 'State the organisation keeping the record: the controller or, in the processor\u2019s record, the processor itself. Its name and contact details are mandatory content of the record (Art. 30(1)(a); 30(2)(a)). Legal form, tax code and VAT number are optional, but they identify the organisation unambiguously.',
    indirizzo: 'The address of the registered office is part of the organisation\u2019s contact details. ROPA30 requires at least the city and the country.',
    contatti: 'The email address is the minimum contact detail required by ROPA30 for data protection matters; certified email (PEC) is useful for communications with legal value. The website is optional.',
    rappresentante: 'Fill in only if the organisation is not established in the European Union but offers goods or services there, or monitors the behaviour of persons in the Union: in that case it must designate a representative in the Union in writing (Art. 27), subject to the exceptions in paragraph 2. The representative\u2019s name and contact details must be included in the record (Art. 30(1)(a); 30(2)(a)).',
    dpo: 'State whether a data protection officer has been designated. Designation is mandatory for public authorities and bodies and for organisations whose core activities consist of regular and systematic monitoring of data subjects on a large scale, or of large-scale processing of special categories of data or of data relating to criminal convictions and offences (Art. 37(1)). If designated, the DPO\u2019s name and contact details must be included in the record (Art. 30(1)(a); 30(2)(a)).',
    registro: 'Choose the languages in which to keep the record: one or both. With two languages, the editor shows each text in Italian and English; the primary language is the reference language of the record. Exports use the interface language.',
    obbligo: 'Article 30(5) exempts smaller organisations from the record, except for certain processing activities. State the number of persons employed (persons, not annual work units; if in doubt, choose the higher band) and the nature of the organisation: ROPA30 will indicate for each processing activity whether recording is mandatory. The result is indicative and does not replace the assessment of the controller or processor.'
  },
  // Art. 30(5): results of the assessment, reasons and editor notes.
  obbligo: {
    esiti: {
      obbligatorio: 'Recording mandatory',
      prudenziale: 'Mandatory (as a precaution)',
      volontario: 'Recording voluntary (accountability)'
    },
    motivi: {
      org_250: 'organisation employing 250 persons or more',
      org_1000: 'organisation employing 1000 persons or more',
      pubblica: 'public authority or body',
      persone_non_indicate: 'number of persons employed not stated',
      natura_non_indicata: 'nature of the organisation not stated',
      rischio: 'risk to rights and freedoms',
      non_occasionale: 'processing not occasional',
      art9: 'special categories of data (Art. 9)',
      art10: 'data relating to criminal convictions and offences (Art. 10)',
      rischio_elevato: 'high risk (Art. 35)',
      art35_3: 'case of Art. 35(3)',
      dpo_37: 'core activity requiring a DPO (Art. 37(1)(b) or (c))',
      da_valutare: 'assessment not completed'
    },
    note: {
      omnibus4: 'Enterprises and organisations employing fewer than 1000 persons must record only the processing likely to result in a high risk to the rights and freedoms of data subjects within the meaning of Art. 35, in particular in the cases of paragraph 3, and in any event the processing constituting a core activity for which the designation of a DPO is mandatory (Art. 37(1)(b) or (c)). Public authorities and bodies remain obliged for all processing. Even where it is not mandatory, recording remains useful to demonstrate compliance (Art. 5(2) and Art. 24).',
      vigente: 'Organisations employing fewer than 250 persons must record the processing that is likely to result in a risk to the rights and freedoms of data subjects, is not occasional, or includes special categories of data (Art. 9) or data relating to criminal convictions and offences (Art. 10). Special categories and criminal data are taken from sections 3 and 4.'
    }
  }
};
