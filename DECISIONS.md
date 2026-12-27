# Commitadel — DECISIONS

> Every technical decision the spec did not explicitly dictate, with a one-line rationale.
> Spec-mandated choices (Electron default, SQLite, Monaco, Pyodide, H1–H24) are not repeated here.

## Stack & repo
- **Electron + React + TS + Vite (spec default §4.1)** — Monaco/video/sandbox maturity; Tauri rejected (webview sandbox + Monaco risk).
- **npm workspaces monorepo** — zero-extra-tooling package sharing; pnpm/yarn unnecessary for v1.
- **Vitest for pure packages** — fast TS unit tests without Electron harness.
- **AJV for content-schema validation** — JSON Schema standard, shared by app + CI + tools.

## Content format (§4.5 choice)
- **Markdown + YAML frontmatter for prose; ```yaml fenced blocks for quizzes/exercises/hints** — human-readable, PR-diffable, schema-validated; sidecar `.quiz.json` reserved for generated banks.
- **Loader accepts any content dir on disk** — future community packs without import UI (§4.5).

## Data & sandbox
- **better-sqlite3 with JSON fallback** — native module can fail to build on exotic setups; fallback keeps app functional (documented, logged) instead of crashing.
- **JS sandbox = dedicated Web Worker (no Node integration)** — spec §7.5; timeout 10 s, no net/fs.
- **Python = local-only Pyodide loader** — offline-first (§4.6); no CDN fallback is allowed. The renderer reports a missing runtime when the local WASM files are not packaged; bundling/supplying those files remains a release task, not a silent network substitution.
- **Java/C# = guided external runner (no in-app JVM/.NET)** — spec §7.5; detection via `java -version` / `dotnet --version` probes.

## UI / i18n / media
- **i18n via JSON catalogs + `t(key)`; content strings are resources from day 1** — §5.9; DE UI complete, content DE via pipeline.
- **YouTube via youtube-nocookie.com iframe** — privacy-enhanced (§9.1); offline card + transcript placeholder when offline.
- **SVG diagrams use `currentColor` + theme classes** — dark/light aware (§2.2).
- **Rising Citadel = SVG isometric-lite pixel-art (crisp rects, no raster)** — zoom/pan, screen-reader text report (§8.5).

## Privacy / network
- **Network allowlist enforced in code (§12.1)** — only Releases API, Releases assets, youtube-nocookie, user AI endpoint, opt-in leaderboard; no telemetry SDKs anywhere.
- **Leaderboard: LocalLeaderboard default; SupabaseAdapter behind interface (stub)** — §12.5; cloud is enhancement, not dependency.

## Brand / assets
- **Logo master = operator-supplied 2000×2000 transparent PNG** (`assets/logo-transparent.png`); black-bg variant for README/docs light backgrounds; icon sizes (16–512) + Linux hicolor generated from transparent master via `tools/make-icons.mjs` (sharp) — pixel-art style per §2.2 (operator art is the brand; no AI-regenerated logo).
- **Ko-fi URL placeholder `https://ko-fi.com/YOUR_KOFI`** — §13.5; operator replaces at launch.

## Release
- **electron-builder (NSIS per-user + zip; AppImage/deb/rpm)** — §14.3; x64 only (H3).
- **Conventional commits → generated release notes** — §14.4; semver; `-rc.N` pre-releases allowed.
- **Electron installers are configuration, not a verified artifact here** — the sandbox cannot download the Electron runtime; BL-001 remains open and CI/operator verification is required.

## Browser preview and tests (2026-12-27)
- **Vite raw-glob mock bridge for development only** — the browser preview loads the same authored content through the pure loader and keeps demo persistence in localStorage; production Electron continues to use IPC + SQLite.
- **Vitest + jsdom + Testing Library for UI smoke tests** — jsdom is scoped to `App.test.tsx`; node remains the default for engine/content tests, and React cleanup runs between tests.
- **Authored simple-language variants stay explicit** — `<id>.simple.md` is parsed and attached to its base lesson; the app never machine-simplifies content silently.
- **Checkpoints are schema-validated; cheat sheets are loaded as content resources** — both main-process and browser paths expose them to the same store contract.
- **The small YAML reader is intentionally a subset parser** — it supports the nested maps/sequences used by the authored lesson format; it is not presented as a general-purpose YAML implementation.
- **ESM Electron bundle + app-local `dist`** — `createRequire` is used only for the external CommonJS `better-sqlite3` module; renderer/main/preload outputs live under `apps/desktop/dist` to match Electron's entry point and electron-builder.
- **Packaged content is an `extraResource`; icons are generated from the supplied transparent master** — `tools/make-icons.mjs` uses `sharp` and writes PNG sizes plus a multi-frame ICO without regenerating the brand artwork.
- **cdx1 import replaces validated tables in either SQLite or JSON fallback; backups include all profiles** — replaying an already-completed lesson does not award duplicate completion XP.
