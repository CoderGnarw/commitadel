# Commitadel Content Style Guide

Voice and quality bar for all course content (Sections 2.3, 5.1–5.4, 7.4, 13.3).

## Golden lesson structure ("Blend" model)
1. **Hook** — 2–3 sentences: what the learner will be able to DO.
2. **Concept** — the idea first, with a WHY.
3. **Worked example** — annotated, runnable where the track allows.
4. **Interactive step** — small action with instant verification.
5. **Exercise** — real code, run in the sandbox or guided external runner.
6. **Recap + micro-check** — 3–5 items.
7. Chapters end with a **checkpoint challenge**; courses end with mini projects + a capstone.

## Mandatory boxes
Every lesson needs **≥ 1 WHY box** and **≥ 1 common-mistake box** (lint enforces this). Use the others where they fit:
`why`, `what-breaks-if`, `common-mistake`, `deep-dive`, `try-it`.

## Voice
- Friendly-casual and lightly playful. Encouraging, direct. Never condescending.
- Max 1–2 emoji per lesson, natural placement.
- Errors never blame the user ("This one's tricky — here's what usually goes wrong.").
- No idioms that do not translate ("hit the ground running" ❌).

## Readability (lint checks)
- CEFR B1–B2 plain English: short sentences (aim < 20 words), common words, one idea per paragraph, active voice.
- Every technical term: explained inline on first use, wrapped as a glossary tooltip, present in the glossary.
- Consistent terminology: a "function" is never a "method routine".

## Anti-tutorial-hell (mandatory)
- **Teach-back steps** at defined points (gate completion, graded generously).
- **Debug challenges**: at least one per chapter; they gate the chapter checkpoint.
- **What-breaks-if experiments**: prediction first, then run and compare.
- Never write "copy this exact code" without an accompanying experiment or exercise (lint flags it).

## Hint ladders
Three tiers on every exercise/checkpoint: nudge → guide (pseudocode) → full solution.

## Frontmatter
Every lesson file starts with YAML frontmatter: `id`, `track`, `module`, `title`, `estMinutes`, `goals`, `reviewTags`, `achievementTriggers`, `media`. See `content/tracks/python/lessons/python-2-1.md` (the Section 17 quality bar).

## Localization
English first. Simple-language variants live next to the lesson as `<id>.simple.md`. German translations follow the pipeline in `docs/TRANSLATION.md`. Every content string is a resource — no hardcoded UI strings in lessons.
