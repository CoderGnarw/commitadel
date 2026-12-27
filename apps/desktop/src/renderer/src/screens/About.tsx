// SPDX-License-Identifier: MIT
// About screen: licenses, credits, Ko-fi support button (§13.5), shortcuts cheatsheet.
import React from "react";
import { useI18n } from "../stores/i18n.js";

export function AboutScreen() {
  const { t } = useI18n();
  return (
    <div style={{ maxWidth: 720 }}>
      <div className="card" style={{ textAlign: "center" }}>
        <img src="./logo.png" alt="Commitadel logo" style={{ width: 110, borderRadius: 22 }} />
        <h1>Commitadel</h1>
        <p>{t("tagline")}</p>
        <p className="small">v1.0.0 · MIT (code) · CC BY-SA 4.0 (content)</p>
        <a className="btn" href="#" onClick={(e) => { e.preventDefault(); window.commitadel?.shell.openExternal("https://ko-fi.com/YOUR_KOFI"); }}>Support Commitadel ♥</a>
      </div>
      <div className="card">
        <h2>{t("about.shortcuts")}</h2>
        <table className="settings"><tbody>
          <tr><td><span className="kbd">Ctrl+Enter</span></td><td>{t("shortcut.run")}</td></tr>
          <tr><td><span className="kbd">Ctrl+→</span> / <span className="kbd">Ctrl+←</span></td><td>{t("shortcut.steps")}</td></tr>
          <tr><td><span className="kbd">Ctrl+K</span></td><td>{t("shortcut.palette")}</td></tr>
          <tr><td><span className="kbd">Ctrl+,</span></td><td>{t("shortcut.settings")}</td></tr>
          <tr><td><span className="kbd">F1</span></td><td>{t("shortcut.help")}</td></tr>
          <tr><td><span className="kbd">Ctrl+1..6</span></td><td>{t("shortcut.sections")}</td></tr>
          <tr><td><span className="kbd">Ctrl+B</span></td><td>{t("shortcut.sidebar")}</td></tr>
          <tr><td><span className="kbd">Esc</span></td><td>{t("shortcut.close")}</td></tr>
        </tbody></table>
      </div>
      <div className="card">
        <h2>{t("about.credits")}</h2>
        <p className="small">{t("about.creditsBody")}</p>
      </div>
    </div>
  );
}
