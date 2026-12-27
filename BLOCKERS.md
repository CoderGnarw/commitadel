# BLOCKERS — Commitadel

Per Section 16.1. A blocker is logged when a requirement cannot be verified in
this environment. Work on non-affected requirements continues.

---

## BL-001 — Electron binary cannot be downloaded inside this sandbox

**Affected requirements:** H2 (distribution artifacts), H5 (release assets),
H14.3 (packaging matrix), Section 16.3 packaging/release checklist rows.
**Not affected:** the app source, all engines, content, CI configuration, and
`electron-builder` configuration. The ESM entry point, app-local build paths,
packaged content resource, and generated icon set are included in the source;
installer execution itself remains unverified.

**What failed:** `electron-builder` needs the Electron runtime zip, which
Electron's installer downloads from GitHub release assets. That host is outside
this sandbox's outbound allowlist (`github.com`, `codeload.github.com`,
`api.github.com`, `registry.npmjs.org`, `pypi.org`, `files.pythonhosted.org`).

**Exact errors (2 documented attempts):**

1. `node node_modules/electron/install.js`
   → `FetchError: request to https://github.com/electron/electron/releases/... failed`
   (redirect to `release-assets.githubusercontent.com` blocked).
2. `curl -L https://github.com/electron/electron/releases/download/v33.4.11/electron-v33.4.11-linux-x64.zip`
   → `HTTP 302` → `curl: (35) OpenSSL SSL_connect: SSL_ERROR_SYSCALL in
   connection to release-assets.githubusercontent.com:443`.

**Also encountered (resolved, not a blocker):** `better-sqlite3` could not
fetch Node headers from `nodejs.org`. Resolved by building from source against
the system headers (`npm_config_nodedir=/usr/local npm rebuild better-sqlite3
--build-from-source`) — see DECISIONS.md.

**Consequence:** `npm run dist` (NSIS/zip/AppImage/deb/rpm) cannot be executed
in this sandbox, and the Electron app cannot be launched here. The renderer,
main and preload bundles all build cleanly (`npm run build` ✅), and the UI is
fully runnable in a browser via the built-in mock bridge (`npm run dev:web`).

**Recommendation:**
1. Run `npm run dist` in GitHub Actions — `release.yml` already builds the full
   Windows + Linux matrix and publishes artifacts + SHA256SUMS on a `v*` tag.
2. Or run `npm run dist` on a machine with normal network access.
3. Verify the 16.3 packaging rows there and record results in PROGRESS.md.

**Status:** open — operator/CI action required. No silent substitution made.
