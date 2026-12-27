# Contributing to Commitadel

Thanks for helping build the citadel. Two kinds of contributions: **code** (core-team review) and **content** (open to everyone).

## Setup
```bash
npm install
npm run typecheck
npm test
npm run lint:content
npm run dev        # Electron app with hot reload
```

## Content PRs
1. Read `docs/content-style-guide.md`.
2. Author lessons as Markdown + YAML frontmatter (see `content/tracks/python/lessons/python-2-1.md`).
3. Add glossary entries for new terms and achievement triggers that exist.
4. Run `npm run lint:content` — schema, boxes, readability, links, media sizes must pass.
5. Open a PR with the content template.

## Code PRs
- Conventional commits (`feat:`, `fix:`, `content:`, `docs:`).
- SPDX headers in new code files (`// SPDX-License-Identifier: MIT`).
- Tests for pure packages (`packages/*`).
- CI runs typecheck + tests + content validation + build matrix on every PR.

## Hard rules
- Zero telemetry. No new network endpoints beyond `docs/PRIVACY.md`.
- Never break offline-first behavior.
- Keep the app small: bundle policy per Section 4.6.
- Licenses: MIT for code, CC BY-SA 4.0 for content.
