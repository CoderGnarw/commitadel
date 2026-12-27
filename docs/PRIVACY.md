# Privacy — Commitadel

Local-first by design. No account required. No telemetry of any kind, ever.

## What is stored locally
Everything lives in a SQLite database in the platform app-data folder
(`%APPDATA%\Commitadel` on Windows, `~/.local/share/Commitadel` on Linux):
profiles, lesson progress, quiz results, roadmap, XP ledger, achievements,
streaks, review schedule, flashcards, media cache metadata, backups metadata.
Export/import uses a single versioned JSON file (format `cdx1`).

## Network connections — the complete list
1. GitHub Releases API — update check, throttled to at most once per 24 h.
2. GitHub Releases asset downloads — course packs, only when you download one.
3. `youtube-nocookie.com` — embedded video playback, only when you open a video.
4. Your configured AI endpoint — only when AI features are enabled and you use them.
5. Optional leaderboard backend — only when you opt in.

Nothing else. No analytics, no tracking pixels, no crash reporting, no fingerprinting. This list is also shown in-app (Settings → Privacy).

## AI features (opt-in, bring your own key)
"Ask the Tutor" and AI code review send data only to the provider you configure
(OpenAI-compatible base URL + key, Anthropic key, or a local Ollama endpoint).
Without a key, the app is fully functional via hint ladders and the offline
error-explanation database. Keys are stored only in local settings.

## Optional leaderboards (opt-in)
If enabled by the operator, a Supabase free-tier backend can host weekly and
all-time boards. Data: nickname, XP, country (optional) — pseudonymous.
Delete-anytime button in Settings. Off by default; the local implementation
(personal bests) is the default and the app is complete without it.

## GDPR posture
Local-by-default means no personal data is processed server-side. Where a
service is optional (leaderboards, AI), the user configures it explicitly and
can delete or disable it at any time.
