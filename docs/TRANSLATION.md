# Translation Pipeline

UI and content localization (Sections 5.9, 13.3).

## UI strings
- Catalogs: `content/i18n/en.json`, `content/i18n/de.json` (complete at launch).
- Placeholders: `es.json`, `fr.json` — contribution namespaces with this header.
- Keys must stay in sync across catalogs; `npm run lint:content` warns on drift.
- In code, always use `t("key")` — never hardcode UI strings.

## Course content
English ships in v1.0. German rolls out per track via this pipeline:

1. **Quality machine translation** (DeepL-class; explicitly NOT low-grade raw MT).
2. **Human review** by a native speaker (terminology per the glossary).
3. **Schema re-validation** (`npm run lint:content`) — the translation must pass the same lint as English.
4. **Ship** as a content pack under `content/tracks/<track>/de/` (or `content/i18n/de/` for strings).

Community translations mirror the same pipeline: fork, translate, run lint, open a content PR. `CODEOWNERS` maps content to reviewers.

## Glossary
`content/glossary/glossary.json` carries `definition` (EN) and `definitionDe` (DE). Add both when adding a term.
