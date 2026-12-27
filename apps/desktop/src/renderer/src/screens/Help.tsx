// SPDX-License-Identifier: MIT
// Help Center (§11.7): searchable FAQ + troubleshooting; GitHub issue template links.
import React, { useState } from "react";
import { useI18n } from "../stores/i18n.js";

const FAQ = [
  { q: "How do I install Commitadel?", a: "Download the installer for your system from GitHub Releases. Windows: NSIS .exe or portable .zip. Linux: AppImage, .deb, or .rpm. No account needed." },
  { q: "Does it work offline?", a: "Yes. Everything works offline except embedded YouTube videos and optional course-pack downloads. Downloaded packs work offline forever." },
  { q: "How do updates work?", a: "The app checks GitHub Releases at most once per 24 hours and shows a small banner. It never downloads or installs by itself." },
  { q: "The Python sandbox is missing.", a: "Open Settings → Learning components to install the Python runtime once. It then works offline." },
  { q: "Java/.NET/engines are not detected.", a: "Use the guided setup wizard in the course: it detects installed toolchains and walks you through OS-specific installs." },
  { q: "How do I export my data?", a: "Settings → Data → Export. You get a single JSON file (format cdx1). Import restores or merges." },
];

export function HelpScreen() {
  const { t } = useI18n();
  const [q, setQ] = useState("");
  const list = FAQ.filter((f) => (f.q + f.a).toLowerCase().includes(q.toLowerCase()));
  return (
    <div style={{ maxWidth: 720 }}>
      <input type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("help.search")} aria-label={t("help.search")} style={{ width: "100%" }} />
      <div style={{ marginTop: 16 }}>
        {list.map((f) => (
          <details key={f.q} className="card">
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <h2>{t("help.report")}</h2>
        <p className="small">{t("help.reportHint")}</p>
        <a href="#" onClick={(e) => { e.preventDefault(); window.commitadel?.shell.openExternal("https://github.com/commitadel/commitadel/issues/new?template=bug.md"); }}>{t("help.bug")}</a>
        <a href="#" style={{ marginLeft: 16 }} onClick={(e) => { e.preventDefault(); window.commitadel?.shell.openExternal("https://github.com/commitadel/commitadel/issues/new?template=content.md"); }}>{t("help.content")}</a>
      </div>
    </div>
  );
}
