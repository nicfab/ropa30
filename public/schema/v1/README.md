# ROPA30 data specification — version 1.2

Machine-readable description of the data handled by [ROPA30](https://ropa30.eu), the local-first application for the record of processing activities under Article 30 of the GDPR (Regulation (EU) 2016/679).

**Status: stable, version 1.2 (`1.2.1`).** Changes follow the compatibility rules below. The earlier draft remains available under [`v0`](../v0/README.md) and is no longer updated.

The specification describes the data as ROPA30 actually stores and exports it. Its purposes are:

- to document the format of backups and templates;
- to let other tools read and produce compatible data;
- to verify automatically that the application's data remain consistent.

## Files

All schemas follow [JSON Schema 2020-12](https://json-schema.org/draft/2020-12/schema). They are published at `https://ropa30.eu/schema/v1/<file>`.

| File | Describes |
|---|---|
| `common.schema.json` | Shared types: bilingual text, dates, code lists |
| `settings.schema.json` | Settings of the record: the organisation keeping the record, its representative, the DPO, the languages of the record |
| `processing-activity.schema.json` | One processing activity, for either the controller's or the processor's record, including joint controllers (controller's record) and the controllers on whose behalf the processor acts (processor's record) |
| `audit-entry.schema.json` | One entry of the activity log |
| `backup.schema.json` | Plain backup file |
| `backup-encrypted.schema.json` | Password-encrypted backup file (PBKDF2-SHA-256 and AES-256-GCM) |
| `template-catalog.schema.json` | Template catalogue (`public/data/templates.json`) |
| `document-metadata.schema.json` | Metadata block of a record exported as a Markdown document |

## Versions

Three version numbers evolve independently:

| Version | Current value | Where it appears |
|---|---|---|
| Specification | `1.2.1` | `x-spec-version` in every schema |
| Data model | `5` | `schemaVersion` in settings and processing activities |
| Backup format | `1` | `_meta.exportFormatVersion` in backups |

Version 1.2.1 corrects descriptions only: the register under Article 30 is called "record" throughout, each of its elements "processing activity", and "e-mail" is written "email". It also records version 1.0.1 of the Markdown document format, whose labels distinguish the revision of a processing activity from the version of its source template. The descriptions of the template catalogue also state the versioning rule of templates: every change to the text of a template, substantive or editorial, creates a new version, so that a version identifies a single text; `modified` is the date of the last changelog entry. Field names, codes and validation are unchanged.

Version 1.2 describes data model 5 and backup format 1. Compared with version 1.1, it adds the schema of the metadata block of records exported as Markdown documents (`document-metadata.schema.json`); the other schemas are unchanged, and data valid under versions 1.0 and 1.1 remains valid.

Version 1.1 added, compared with version 1.0, optional fields for the indicative assessment of the obligation to keep the record under Art. 30(5): `obbligoRegistro` and `dpo.baseDesignazione` in the settings, `obbligoRegistrazione` in each processing activity. Data valid under version 1.0 remains valid. Backups produced by earlier versions with an older data model are migrated by the application when restored, and are outside the scope of these schemas.

## Compatibility

The specification follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html):

- **Patch** versions (1.0.x) only correct descriptions and annotations; validation does not change.
- **Minor** versions (1.x) only add: new optional fields, new codes, new annotations. Data valid under an earlier 1.x version remains valid. Because unknown fields and codes are rejected, a validator using an earlier 1.x version may reject data that uses the additions.
- Any other change, such as removing or renaming a field or a code, or making validation stricter, requires a new major version, published under a new path (`v2`).
- Legacy values marked `deprecated` remain accepted for the whole of version 1, because they can occur in stored data.

## Conventions

- **Field names** are those actually stored by ROPA30. They follow Italian GDPR terminology, for example `finalita` (purposes) and `categorieInteressati` (categories of data subjects). The schema descriptions are in English.
- **Free text** is bilingual: `{ "it": "…", "en": "…" }`. Either language may be empty, and no automatic translation is performed.
- **Codes** are language-neutral identifiers, such as `contratto` for Art. 6(1)(b). The application supplies their labels, which are never stored. Each code is documented in `common.schema.json`.
- **Empty values are valid.** A processing activity may be incomplete while it is being drafted. `required` means that a field is always present, not that it has been filled in. Legal completeness is expressed by `x-gdpr`.
- **Strictness.** Unknown fields and unknown codes are rejected (`additionalProperties: false`).
- **Legacy values.** Values written by earlier versions are accepted where they can still occur in stored data, and are marked `deprecated`. The application never writes them and never rewrites existing data or log entries.

## Annotations

The schemas use four annotation keywords. They document the data and do not affect validation.

### `x-gdpr`

`x-gdpr` links a field to the GDPR. It is a list of entries of the form:

```json
{ "register": "controller", "provision": "Art. 30(1)(f)", "requirement": "where-possible" }
```

- `register` is `controller` (record under Art. 30(1)) or `processor` (record under Art. 30(2)). If the annotation does not mention a record, Art. 30 does not require the field for that record.
- `requirement` is one of:

| Value | Meaning |
|---|---|
| `mandatory` | Content required by Art. 30 |
| `where-applicable` | Required "where applicable" |
| `where-possible` | Required "where possible" |
| `supplementary` | Not required by Art. 30; recorded for accountability (Art. 5(2)). `provision` names the related provision, if any. |

To print the complete mapping, run `node tests/schema.test.mjs --x-gdpr`.

The mapping is informative and does not constitute legal advice. The controller or processor remains responsible for the content and completeness of its record.

### `x-dcat`

`x-dcat` maps the versioning fields of templates to [W3C DCAT 3](https://www.w3.org/TR/vocab-dcat-3/) and Dublin Core terms:

- `dcat:version`
- `dcterms:issued`
- `dcterms:modified`
- `adms:versionNotes`

### `x-ropa30`

`x-ropa30` holds information specific to the application:

- the data model version;
- fields required by the user interface (`requiredInUI`);
- fields that are reserved or not yet editable;
- the version of the Markdown document format (`documentFormatVersion`).

### `x-spec-version`

`x-spec-version` gives the version of the specification.

## Exported Markdown documents

ROPA30 can export a record as a Markdown document (CommonMark with GitHub Flavored Markdown tables), encoded in UTF-8 with LF line endings. The document opens with a YAML front matter that contains:

- the standard keys used by document tools such as Pandoc (`title`, `subtitle`, `author`, `date`, `lang`, `keywords`), whose values are in the language of the document;
- the `ropa30` block, described by `document-metadata.schema.json`, whose keys are language-neutral identifiers. Each key is followed by a comment with its label in the language of the document.

The body contains the same information as the other exports and a completeness check based on the `x-gdpr` mapping. A field counts as empty when it has no text in either language, or when its text consists only of a placeholder in square brackets left by a template (for example "[Insert the name of the provider]"). The check is informative and does not constitute legal advice.

### Integrity fingerprint

`improntaSha256` is the SHA-256 of the text that follows the closing `---` line of the front matter. Any change made after the export makes it no longer match. To verify a document:

```sh
awk 'f; /^---$/ && ++n == 2 { f = 1 }' record.md | shasum -a 256   # macOS
awk 'f; /^---$/ && ++n == 2 { f = 1 }' record.md | sha256sum       # Linux
```

The result must be equal to the value of `improntaSha256`.

## Validation

From the repository root:

```sh
npm run test:schema                                 # all checks
node tests/schema.test.mjs path/to/backup.json      # also validate one or more backup files
node tests/schema.test.mjs --x-gdpr                 # print the GDPR mapping
```

The test suite checks that:

- the schemas compile;
- the code lists match the application's constants;
- the objects produced by the application are valid;
- the template catalogue is valid and internally consistent (versions, dates, scenarios);
- invalid data is rejected.

## Licence

Part of ROPA30. © Nicola Fabiano. Licensed under AGPL-3.0-or-later.
