![ropa30 — The GDPR Article 30 register, simplified.](public/og-image.jpg)

# ropa30

> The GDPR Article 30 register, simplified.

[![DOI](https://zenodo.org/badge/1252698280.svg)](https://doi.org/10.5281/zenodo.21720639)
[![Software Heritage](https://archive.softwareheritage.org/badge/origin/https://codeberg.org/nicfab/ropa30.git/)](https://archive.softwareheritage.org/browse/origin/?origin_url=https://codeberg.org/nicfab/ropa30.git)

**ropa30** is a free and open-source web application that helps small businesses,
freelancers, associations, and Data Protection Officers (DPOs) maintain their
**Record of Processing Activities (ROPA)** as required by Article 30 of the EU
General Data Protection Regulation (Regulation 2016/679).

It is designed to be radically simple — usable by people with no technical
background — while remaining rigorous from a legal and security standpoint.

🇮🇹 [Leggi questa pagina in italiano](README.it.md)

> **Repository policy.** Primary development happens on **Codeberg**
> ([codeberg.org/nicfab/ropa30](https://codeberg.org/nicfab/ropa30)).
> This GitHub repository is a read-only mirror provided for discoverability.
> Please open issues on Codeberg.

---

## Documentation

📖 **User guide (IT/EN):** [codeberg.org/nicfab/ropa30/wiki](https://codeberg.org/nicfab/ropa30/wiki)

---

## Why ropa30?

Most ROPA tools on the market are either:

- **Expensive proprietary SaaS** (OneTrust, Openli, Captain Compliance), or
- **Complex open-source server applications** that require Linux, Docker, Apache,
  MySQL, or comparable expertise to install and run, or
- **Static spreadsheet templates** that are error-prone and quickly become outdated.

**ropa30 takes a different path**: it is a _local-first Progressive Web App_.
You open it in your browser and it just works. There is no server, no database
to configure, no account to create, no cloud to trust.

---

## Core principles

- **🔒 Privacy by design, not by promise.** The data of your record never leaves
  your device. No telemetry, no tracking scripts, no third-party requests, no
  cloud sync. Everything is stored locally in your browser using IndexedDB.

- **🌍 Open source — AGPL-3.0-or-later.** Free to use, study, modify, and share. Any
  derivative work — including web services built on top of ropa30 — must
  remain open source. The same spirit as Nextcloud, Mastodon, and Bitwarden.

- **🧭 Standards-aligned.** The data model follows Article 30 GDPR field by
  field. Dates use ISO 8601, and the template catalogue uses W3C DCAT / Dublin
  Core terms for versioning (`version`, `issued`, `modified`). Data can be
  exported as JSON, and the data format is documented by a public data
  specification (JSON Schema, version 1.2): see [`public/schema/v1`](public/schema/v1/README.md).

- **🌱 Steve Jobs simplicity.** No installation, no account, no configuration
  beyond a short initial setup of the controller's details. Ready-made
  templates let you create a complete processing activity in a few clicks,
  and plain-language GDPR guidance is available for each field.

- **🇪🇺 European, sovereign infrastructure.** Primary development happens on
  [Codeberg](https://codeberg.org/nicfab/ropa30), a non-profit Forgejo
  instance based in Berlin. A GitHub mirror exists for discoverability only.

---

## Features

### Available

- Records of processing activities for controllers (Art. 30(1)) and processors (Art. 30(2))
- Bilingual interface and data model (Italian / English)
- Organisation sheet with the details of the controller or processor, its representative in the Union (Art. 27) and the DPO
- Form-based editor for each processing activity
- Contextual GDPR guidance for each editor field and each section of the organisation sheet
- Catalogue of 35 ready-to-use templates (12 general-purpose, 23 for law firms), to be adapted to each organisation, with versioning and update notices
- Organisational units, with filtering in the activity list and in exports
- Export to PDF, XLSX, ODS and Markdown; the Markdown document includes a completeness check against Article 30 and an integrity fingerprint (SHA-256)
- Full JSON backup and restore, with optional password-based encryption (AES-256)
- Local-first: all data stays in the browser (IndexedDB), with no backend and no external connections
- Installable, offline-capable Progressive Web App
- Dark theme, following the operating system setting
- Indicative assessment, for each processing activity, of the obligation to record it under Art. 30(5), in the text in force and as amended by the Omnibus IV Regulation, with a filter in the list and in the exports
- Joint controllers for each processing activity (Art. 30(1)(a)) and, in the processor's record, the controllers on whose behalf the processor acts, with their representative and DPO where applicable (Art. 30(2)(a))
- Accessibility towards WCAG 2.2 AA (accessible names, contrast, keyboard focus in dialogs, target size), checked by automated tests, by an axe-core audit of the main screens, by keyboard-only use and by a virtual screen reader: see the [accessibility statement](https://codeberg.org/nicfab/ropa30/wiki/Accessibility)
- Public data specification, version 1.2 (JSON Schema 2020-12), with the GDPR reference of each field: [`public/schema/v1`](public/schema/v1/README.md)

### Roadmap

No open items. Proposals and bug reports are welcome on [Codeberg](https://codeberg.org/nicfab/ropa30/issues).

---

## Status

✅ **Released and in active development.** See the [CHANGELOG](CHANGELOG.md) for releases; the app is live at [ropa30.eu](https://ropa30.eu). Watch this repository or follow [@nicfab@fosstodon.org](https://fosstodon.org/@nicfab) for updates.

---

## Citation and archiving

- **Cite ROPA30 (all versions):** DOI [10.5281/zenodo.21720639](https://doi.org/10.5281/zenodo.21720639). This DOI always resolves to the latest release; citation metadata are in [`CITATION.cff`](CITATION.cff).
- **Source code archive:** ROPA30 is preserved in the [Software Heritage archive](https://archive.softwareheritage.org/browse/origin/?origin_url=https://codeberg.org/nicfab/ropa30.git), which assigns each version an intrinsic, verifiable identifier (SWHID, ISO/IEC 18670).
- Version-specific DOIs and SWHIDs are listed for each release in the [CHANGELOG](CHANGELOG.md).

## License

ropa30 is released under the **GNU Affero General Public License v3.0 or later**
(AGPL-3.0-or-later). See [LICENSE](LICENSE) for the full text.

Additional terms under Section 7 of the AGPL-3.0 apply (no legal advice,
author attribution, marking of modified versions, use of the author's name,
names and trademarks, indemnification): see
[ADDITIONAL-TERMS.md](ADDITIONAL-TERMS.md). The author's moral rights and his
rights to his name and to the distinctive signs of ropa30 are reserved for
every version.

---

## Author

**Nicola Fabiano** — Italian lawyer, founding partner of
[Studio Legale Fabiano](https://fabiano.law), certified DPO, ForHumanity
AI Act Certified Auditor, contributor to CEN-CENELEC JTC 21 (prEN 18274),
and member of the EDPB Support Pool of Experts.

- Blog: [nicfab.eu](https://nicfab.eu)
- Mastodon: [@nicfab@fosstodon.org](https://fosstodon.org/@nicfab)
- arXiv: [author page](https://arxiv.org/a/fabiano_n_2.html)

---

## Contributing

The project does not accept external contributions. Bug reports and
suggestions are welcome in the [issues on Codeberg](https://codeberg.org/nicfab/ropa30/issues):
see [CONTRIBUTING.md](docs/CONTRIBUTING.md).

For security issues, please refer to [SECURITY.md](docs/SECURITY.md) and do
**not** open public issues.
