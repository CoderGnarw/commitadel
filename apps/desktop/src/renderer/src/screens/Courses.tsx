// SPDX-License-Identifier: MIT
// Courses screen: all nine tracks, on-demand pack download (§4.6), sizes.
import React from "react";
import { useState } from "react";
import { useStore } from "../stores/store.js";
import { useI18n } from "../stores/i18n.js";
import { CheatSheetModal } from "../components/CheatSheetModal.js";
import type { Course } from "shared/types.js";

export function CoursesScreen({ onOpen }: { onOpen: (trackId: string) => void }) {
  const store = useStore();
  const { t } = useI18n();
  const [downloading, setDownloading] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [sheet, setSheet] = useState<{ title: string; body: string } | null>(null);

  async function download(c: Course) {
    // Demo flow: real releases publish pack assets on GitHub Releases (§4.6).
    setDownloading(c.id);
    setProgress(0);
    // Simulated resumable progress; the real implementation calls
    // window.commitadel.packs.download(packId, url, sha256) with SHA256 verify.
    const timer = window.setInterval(() => setProgress((p) => Math.min(1, p + 0.1)), 300);
    await new Promise((r) => window.setTimeout(r, 3000));
    window.clearInterval(timer);
    setProgress(1);
    window.setTimeout(() => { setDownloading(null); setProgress(0); }, 800);
  }

  return (
    <div>
      <div className="grid grid-3">
        {store.courses.map((c) => (
          <div key={c.id} className="card">
            <h3 style={{ marginTop: 0 }}>{c.title}</h3>
            <div className="small">{c.estHours} h · {c.goalTags.join(", ")}</div>
            <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
              <button className="btn sm" onClick={() => onOpen(c.id)}>{t("courses.open")}</button>
              {!c.bundled && (
                downloading === c.id ? (
                  <div style={{ flex: 1, minWidth: 120 }}>
                    <div className="progress"><i style={{ width: `${progress * 100}%` }} /></div>
                    <div className="small">{Math.round(progress * 100)}%</div>
                  </div>
                ) : (
                  <button className="btn secondary sm" onClick={() => download(c)}>
                    {t("courses.download")} {c.downloadSizeMB ? `(${c.downloadSizeMB} MB)` : ""}
                  </button>
                )
              )}
              <button className="btn ghost sm" onClick={() => {
                const s = store.cheatSheets.find((x) => x.track === c.id);
                if (s) setSheet(s);
              }}>{t("courses.cheatSheet")}</button>
              {c.bundled && <span className="tag">{t("courses.bundled")}</span>}
            </div>
          </div>
        ))}
      </div>
      {sheet && <CheatSheetModal title={sheet.title} body={sheet.body} onClose={() => setSheet(null)} />}
    </div>
  );
}
