# Commitadel — PROGRESS

> Living status file (Section 0). Updated at every milestone.
> Tagline: “Learn to code. This time for real.” / “Programmieren lernen. Diesmal wirklich.”

## Build plan (Phases 1–3, ≤ 1 page)

**Stack (Section 4.1 default):** Electron + React + TypeScript + Vite, SQLite via
better-sqlite3, Monaco editor, Pyodide for Python, and youtube-nocookie embeds.
The repository uses npm workspaces: `apps/desktop`, `packages/*`, `content/`, `tools/`,
and `docs/`.

- **Phase 1 — The App:** scaffold and CI; app shell and theme system; content schemas
  and loader; lesson runtime; Monaco and isolated JS/Python runners; placement quiz;
  roadmap engine; local progress store; XP, levels, streaks, achievements, and citadel;
  EN/DE i18n; offline error help; optional BYOK AI; updater; installers.
  **Acceptance:** a toy course can be authored and validated, and quiz → roadmap →
  first chapter → XP works on Windows and Linux.
- **Phase 2 — The Content:** author all nine core paths to the Section 17 quality bar:
  lessons, micro-checks, checkpoints, three-tier hints, projects, capstones, glossaries,
  cheat sheets, review tags, explicit easy-language variants, diagrams, videos, and
  attribution. **Acceptance:** content lint has no errors, roadmap fixtures are sensible,
  and a beginner can complete a first chapter without outside help.
- **Phase 3 — Polish and v1.0:** finish Rising Citadel, achievement gallery, sound,
  accessibility and screen-reader audits, help/docs, performance checks, packaging
  matrix tests, on-demand packs, and the Section 16.3 release checklist.

Hard constraints H1–H24 are contract clauses. Blockers use Section 16.1
(`BLOCKERS.md` plus a report); no requirement is silently replaced. Zero telemetry,
ever.

## Verification — 2026-12-27

| Check | Verified result |
|---|---|
| `npm run typecheck` | ✅ all workspaces, 0 errors |
| `npm test` | ✅ 7 test files, **36 tests passed** (desktop 12; schema 3; gamification 4; quiz 5; roadmap 12) |
| Desktop UI smoke tests | ✅ 5/5, including cheat-sheet modal and chapter checkpoint |
| `npm run lint:content` | ✅ 0 errors; ⚠ 4 long-sentence warnings across 5 authored lessons |
| `npm run build` | ✅ renderer, main, and preload bundles built |
| Built main/preload syntax | ✅ `node --check` passed for both bundles |

The browser preview uses the same content loader and schema validation as the desktop
main process. It is a development aid, not a replacement for Electron packaging.

## Phase 1 — The App

### Implemented foundation
- [x] Monorepo, npm workspaces, MIT code / CC BY-SA 4.0 content licenses, CI and release workflow files.
- [x] `content-schema`: AJV schemas and validation, including lesson, course, quiz, achievement, glossary, and checkpoint schemas.
- [x] `quiz-engine`: two-stage placement quiz primitives and result building, with unit tests.
- [x] `roadmap-engine`: goal/skill roadmap generation and fixture tests.
- [x] `gamification`: Section 8.1 XP values, ten levels, streak/freeze logic, and achievement evaluator, with unit tests.
- [x] Electron main/preload/renderer scaffold with context isolation, ESM output, and a narrow IPC bridge.
- [x] App-local build outputs (`apps/desktop/dist`), packaged content resources, and generated icon set from the supplied logo masters.
- [x] React app shell: welcome, tour, quiz, roadmap, learn, courses, practice, citadel, achievements, glossary, help, settings, and about screens.
- [x] Content loader for Markdown/frontmatter lessons and course JSON; explicit `.simple.md` variants; checkpoint and cheat-sheet loading.
- [x] Lesson UI foundation: steps, boxes, micro-checks, hints, Monaco editor, JS worker runner, and local-only Pyodide loader.
- [x] SQLite progress-store source with JSON fallback, profiles, XP, reviews, cdx1 export/import, full-vault backups, and replay-safe completion XP.
- [x] EN/DE UI catalogs, glossary, achievements, offline error explanations, and optional BYOK AI bridge.
- [x] GitHub Releases updater/download allowlist and packaging configuration (NSIS/zip, AppImage/deb/rpm, x64).

### Phase 1 acceptance checks
| Check | Status |
|---|---|
| Typecheck and unit/UI tests | ✅ passing |
| Toy content authorable and schema-valid | ✅ Python and JavaScript/Node starter lessons validate |
| Quiz → roadmap → first chapter → XP | ⏳ integration flow needs a full desktop/browser acceptance run |
| Windows + Linux installers | ⏳ blocked by BL-001; CI/operator verification required |
| Offline Python execution | ⏳ local Pyodide runtime must be bundled or otherwise supplied; no CDN fallback |

### Next
- [ ] Run a complete first-launch-to-XP acceptance flow and fix integration defects found by it.
- [ ] Complete the four content readability warnings.
- [ ] Verify the packaged content path and native SQLite module in a real Electron runtime.
- [ ] Close BL-001 through CI or a networked machine.

## Phase 2 — The Content

### Present
- [x] Nine course catalog files (`content/tracks/*/course.json`).
- [x] Five authored lesson files: three Python (including one explicit German simple variant) and two JavaScript/Node.
- [x] One Python chapter checkpoint and two cheat sheets (Python and JavaScript/Node).
- [x] Global glossary, 32 achievement definitions, and JS/Python/Java error-explanation catalogs.
- [x] Content lint command and content style/translation documentation.

### Still required
- [ ] Deep lesson bodies and exercises for the remaining core-path modules, especially Java, C#, Godot, Unity, and Unreal.
- [ ] Checkpoints, cheat sheets, projects, capstones, diagrams, and easy-language variants across all nine tracks.
- [ ] Content review for Section 17 quality and complete EN/DE content coverage.

**Phase 2 acceptance:** lint errors remain at zero; all nine paths have usable core
content; roadmap fixtures and a beginner Python first chapter pass their acceptance runs.

## Phase 3 — Polish and v1.0

### Current state
- [x] Basic citadel rendering with a text report, achievement gallery scaffolding, plan export, and in-app help/docs.
- [x] Theme, accent, font-scale, reduced-motion, and EN/DE language controls exist.

### Pending verification and polish
- [ ] WCAG 2.1 AA contrast audit plus NVDA and Orca smoke tests.
- [ ] Cold-start/RAM measurements, sound polish, full citadel growth states, and keyboard/screen-reader audit.
- [ ] Windows 10 NSIS/zip and Linux AppImage/deb/rpm install/launch tests.
- [ ] Section 16.3 checklist, release assets, SHA256SUMS, and release notes.

## Risks / blockers
- **BL-001 (open):** the sandbox cannot download the Electron runtime, so installers and a real Electron launch are unverified. See `BLOCKERS.md`; this is not silently substituted.
- The Python sandbox currently reports a missing local runtime instead of fetching Pyodide from a CDN. Shipping the runtime is still required for offline Python.
- The repository currently contains starter content, not the complete nine-track course library. Phase 2 and Phase 3 remain active work.
- Operator-supplied 2000×2000 logo masters are in `assets/` and `apps/desktop/build/`; the UI copy is in `apps/desktop/src/renderer/public/logo.png`.
