# Commitadel

**Learn to code. This time for real.** · *Programmieren lernen. Diesmal wirklich.*

Commitadel is a free, open-source, local-first desktop app that teaches programming
from absolute zero to professional level — with a personal roadmap, real exercises,
and a citadel that rises as you learn.

![Commitadel logo](assets/logo-black.png)

## Why Commitadel
- **Understanding first** — every concept has a WHY before a HOW; anti-tutorial-hell mechanics (teach-backs, debug challenges, what-breaks-if experiments).
- **Goal-driven** — a two-stage placement quiz builds a personal roadmap; irrelevant topics are visibly skipped with reasons.
- **Zero to professional** — nine tracks (Python, JavaScript/Node, Java, C#, Web Literacy, Developer Toolbox, Godot 4, Unity, Unreal Engine 5), each with a ~30 h core path plus pro extensions.
- **Learning through play** — XP, levels, badges, streaks, a mascot (Patch the wyrm), and the Rising Citadel. Subtle, never grindy.
- **Local-first and private** — no account, no telemetry, works offline. Optional opt-in AI (bring your own key).
- **Free and open source forever** — MIT code, CC BY-SA 4.0 content.

## Install
Download from [GitHub Releases](https://github.com/commitadel/commitadel/releases):
- **Windows:** NSIS installer (`.exe`) or portable `.zip`.
- **Linux:** AppImage, `.deb` (Debian 12+/Ubuntu 22.04+), `.rpm` (Fedora).

x64 only. No account needed.

## Build from source
```bash
npm install
npm run dev:web    # browser preview (uses the local mock bridge)
npm run build      # build renderer + main + preload into apps/desktop/dist
npm start          # launch the built Electron app
npm run icons      # regenerate icon derivatives from the supplied logo master
npm run dist       # produce installers (requires the Electron runtime/network)
```

## Repository layout
```
apps/desktop/     Electron app (main / preload / renderer)
content/          all course content (tracks, glossary, achievements, i18n, errors)
packages/         content-schema · quiz-engine · roadmap-engine · gamification
tools/            content lint, icon generator
docs/             PRIVACY, ATTRIBUTION, BRAND, TRANSLATION, style guide
```

## Contribute
Content PRs are open to everyone; code PRs are reviewed by the core team.
See [CONTRIBUTING.md](CONTRIBUTING.md) and the [content style guide](docs/content-style-guide.md).

## Support
Support Commitadel on Ko-fi: https://ko-fi.com/YOUR_KOFI (placeholder — maintainer URL).

## Licenses
- Code: [MIT](LICENSE)
- Content: [CC BY-SA 4.0](LICENSE-CONTENT)
- Third-party: see [docs/ATTRIBUTION.md](docs/ATTRIBUTION.md)
