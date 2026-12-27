// SPDX-License-Identifier: MIT
// Settings (§11.3, §12.3, §10.3, §14.2): theme/accent/density/fonts, data
// export/import/backup, privacy, AI, update toggle, learning components.
import React, { useState } from "react";
import { useStore } from "../stores/store.js";
import { useI18n } from "../stores/i18n.js";

const ACCENTS = [
  { name: "Banner Green", value: "#4ADE80" },
  { name: "Crest Pink", value: "#F472B6" },
  { name: "Gilded Amber", value: "#FBBF24" },
  { name: "Turret Teal", value: "#2DD4BF" },
  { name: "Mage Lilac", value: "#A78BFA" },
  { name: "Forge Ember", value: "#FB923C" },
];

export function SettingsScreen({ toast }: { toast: (t: string, b?: string) => void }) {
  const store = useStore();
  const { t } = useI18n();
  const s = store.settings;
  const [tab, setTab] = useState<"appearance" | "data" | "privacy" | "ai" | "learning">("appearance");

  const patch = (p: Partial<typeof s>) => store.saveSettings(p);

  return (
    <div style={{ maxWidth: 760 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {(["appearance", "learning", "data", "privacy", "ai"] as const).map((x) => (
          <button key={x} className={`btn sm ${tab === x ? "" : "secondary"}`} onClick={() => setTab(x)}>{t(`settings.${x}`)}</button>
        ))}
      </div>

      {tab === "appearance" && (
        <div className="card">
          <table>
            <tbody className="settings">
              <tr><td>{t("settings.theme")}</td>
                <td>
                  <select value={s.theme} onChange={(e) => patch({ theme: e.target.value as typeof s.theme })}>
                    <option value="dark">{t("theme.dark")}</option>
                    <option value="light">{t("theme.light")}</option>
                    <option value="system">{t("theme.system")}</option>
                  </select>
                </td></tr>
              <tr><td>{t("settings.accent")}</td>
                <td style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {ACCENTS.map((a) => (
                    <button key={a.value} className="btn sm" style={{ background: a.value, color: "#0b0e14", outline: s.accent === a.value ? "3px solid #fff" : "none" }} onClick={() => patch({ accent: a.value })} aria-label={a.name}>{a.name}</button>
                  ))}
                  <input type="color" value={s.customAccent || s.accent} onChange={(e) => patch({ customAccent: e.target.value })} aria-label={t("settings.customAccent")} />
                </td></tr>
              <tr><td>{t("settings.density")}</td>
                <td>
                  <select value={s.density} onChange={(e) => patch({ density: e.target.value as typeof s.density })}>
                    <option value="comfortable">{t("density.comfortable")}</option>
                    <option value="compact">{t("density.compact")}</option>
                  </select>
                </td></tr>
              <tr><td>{t("settings.fontScale")}</td>
                <td><input type="range" min={90} max={150} step={5} value={s.fontScale} onChange={(e) => patch({ fontScale: Number(e.target.value) })} aria-label={t("settings.fontScale")} /> {s.fontScale}%</td></tr>
              <tr><td>{t("settings.uiFont")}</td>
                <td>
                  <select value={s.uiFont} onChange={(e) => patch({ uiFont: e.target.value })}>
                    <option value="system">System</option>
                    <option value="serif">Serif</option>
                    <option value="sans">Sans</option>
                  </select>
                </td></tr>
              <tr><td>{t("settings.dyslexia")}</td>
                <td><input type="checkbox" checked={s.dyslexiaFont} onChange={(e) => patch({ dyslexiaFont: e.target.checked })} /> {t("settings.dyslexiaHint")}</td></tr>
              <tr><td>{t("settings.mascot")}</td>
                <td><input type="checkbox" checked={s.showMascot} onChange={(e) => patch({ showMascot: e.target.checked })} /></td></tr>
              <tr><td>{t("settings.sound")}</td>
                <td><input type="checkbox" checked={s.soundEnabled} onChange={(e) => patch({ soundEnabled: e.target.checked })} /> <input type="range" min={0} max={100} value={s.soundVolume} onChange={(e) => patch({ soundVolume: Number(e.target.value) })} aria-label={t("settings.volume")} /></td></tr>
              <tr><td>{t("settings.reducedMotion")}</td>
                <td><input type="checkbox" checked={s.reducedMotion} onChange={(e) => patch({ reducedMotion: e.target.checked })} /></td></tr>
            </tbody>
          </table>
        </div>
      )}

      {tab === "learning" && (
        <div className="card">
          <h3>{t("settings.simpleLanguage")}</h3>
          <label><input type="checkbox" checked={s.simpleLanguage} onChange={(e) => patch({ simpleLanguage: e.target.checked })} /> {t("settings.simpleLanguageHint")}</label>
          <h3>{t("settings.weeklyGoal")}</h3>
          <input type="number" min={10} max={500} step={10} value={s.weeklyXpGoal} onChange={(e) => patch({ weeklyXpGoal: Number(e.target.value) })} />
          <h3>{t("settings.components")}</h3>
          <p className="small">{t("settings.pyodideHint")}</p>
          <button className="btn secondary sm" onClick={() => toast(t("settings.installing"))}>{t("settings.installPyodide")}</button>
        </div>
      )}

      {tab === "data" && (
        <div className="card">
          <h3>{t("settings.export")}</h3>
          <button className="btn sm" onClick={() => store.exportData()}>{t("settings.exportBtn")}</button>
          <h3>{t("settings.import")}</h3>
          <button className="btn secondary sm" onClick={async () => { const raw = (await window.commitadel?.fs.readImport?.()) as string | null; if (raw) { const ok = await store.importData(JSON.parse(raw)); toast(ok ? t("settings.importOk") : t("settings.importBad")); } }}>{t("settings.importBtn")}</button>
          <h3>{t("settings.backup")}</h3>
          <label><input type="checkbox" checked={s.autoBackup} onChange={(e) => patch({ autoBackup: e.target.checked })} /> {t("settings.autoBackup")}</label>
          <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
            <button className="btn ghost sm" onClick={async () => { const f = (await window.commitadel?.fs.pickBackupFolder?.()) as string | null; if (f) patch({ backupFolder: f }); }}>{t("settings.chooseFolder")}</button>
            <button className="btn secondary sm" onClick={async () => { const file = await store.backup(); toast(file ? t("settings.backupOk", { file }) : t("settings.backupFail")); }}>{t("settings.backupNow")}</button>
          </div>
        </div>
      )}

      {tab === "privacy" && (
        <div className="card">
          <h3>{t("privacy.title")}</h3>
          <p>{t("privacy.body")}</p>
          <ul>
            <li>GitHub Releases API (update check, max 1×/24 h)</li>
            <li>GitHub Releases assets (course packs)</li>
            <li>youtube-nocookie.com (only when you open a video)</li>
            <li>Your configured AI endpoint (only when AI is enabled)</li>
            <li>Optional leaderboard backend (only when opted in)</li>
          </ul>
          <label><input type="checkbox" checked={s.checkUpdates} onChange={(e) => patch({ checkUpdates: e.target.checked })} /> {t("settings.checkUpdates")}</label>
          <div style={{ marginTop: 8 }}>
            <button className="btn secondary sm" onClick={() => store.checkNow()}>{t("settings.checkNow")}</button>
          </div>
          <label style={{ marginTop: 10, display: "block" }}><input type="checkbox" checked={s.cloudLeaderboard} onChange={(e) => patch({ cloudLeaderboard: e.target.checked })} /> {t("settings.cloudLeaderboard")}</label>
        </div>
      )}

      {tab === "ai" && (
        <div className="card">
          <h3>{t("ai.title")}</h3>
          <p className="small">{t("ai.disclosure")}</p>
          <label><input type="checkbox" checked={s.aiEnabled} onChange={(e) => patch({ aiEnabled: e.target.checked })} /> {t("ai.enable")}</label>
          <div style={{ marginTop: 12 }}>
            <select value={s.aiProvider ?? ""} onChange={(e) => patch({ aiProvider: e.target.value as typeof s.aiProvider })} aria-label={t("ai.provider")}>
              <option value="">{t("ai.none")}</option>
              <option value="openai">OpenAI-compatible</option>
              <option value="anthropic">Anthropic</option>
              <option value="ollama">Ollama (local)</option>
            </select>
            <input type="text" placeholder={t("ai.baseUrl")} value={s.aiBaseUrl} onChange={(e) => patch({ aiBaseUrl: e.target.value })} style={{ marginLeft: 8, width: 300 }} />
            <input type="password" placeholder={t("ai.key")} value={s.aiApiKey} onChange={(e) => patch({ aiApiKey: e.target.value })} style={{ marginLeft: 8, width: 200 }} />
          </div>
        </div>
      )}
    </div>
  );
}
