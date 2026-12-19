/*
 * ropa30 — tests/dexie-stub.mjs
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Copyright (C) 2026 Nicola Fabiano
 * Additional terms under Section 7 of the AGPL-3.0 apply: see ADDITIONAL-TERMS.md
 *
 * Dexie stub shared by the tests that import public/js/db.js without a
 * browser: db.js only declares versions/stores/upgrades at import time.
 * Import this module before db.js (a static import placed earlier is
 * evaluated first).
 */

const chain = new Proxy(function () {}, { get: () => chain, apply: () => chain, construct: () => chain });
globalThis.window = { Dexie: chain };
