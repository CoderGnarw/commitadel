// SPDX-License-Identifier: MIT
// Welcome screen (§11.2): logo, tagline, Patch hi, language picker, profile create.
import React, { useState } from "react";
import { useStore } from "../stores/store.js";
import { useI18n } from "../stores/i18n.js";

export function WelcomeScreen({ onDone }: { onDone: () => void }) {
  const store = useStore();
  const { t, lang, setLang } = useI18n();
  const [name, setName] = useState("");
  return (
    <div style={{ maxWidth: 560, margin: "40px auto" }} className="card">
      <div style={{ textAlign: "center" }}>
        <img src="./logo.png" alt="Commitadel logo" style={{ width: 120, borderRadius: 24 }} />
        <h1 style={{ margin: "14px 0 4px" }}>Commitadel</h1>
        <p className="small">{t("tagline")}</p>
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "center", margin: "18px 0" }}>
        <button className={`btn sm ${lang === "en" ? "" : "secondary"}`} onClick={() => setLang("en")}>English</button>
        <button className={`btn sm ${lang === "de" ? "" : "secondary"}`} onClick={() => setLang("de")}>Deutsch</button>
      </div>
      {!store.profile ? (
        <div>
          <label htmlFor="profile-name">{t("welcome.name")}</label>
          <input id="profile-name" type="text" value={name} onChange={(e) => setName(e.target.value)} style={{ width: "100%", marginTop: 8 }} placeholder={t("welcome.namePlaceholder")} />
          <button className="btn" style={{ width: "100%", marginTop: 14 }} disabled={name.trim().length < 2} onClick={async () => { await store.createProfile(name.trim()); onDone(); }}>
            {t("welcome.start")}
          </button>
        </div>
      ) : (
        <button className="btn" style={{ width: "100%" }} onClick={onDone}>{t("welcome.continue", { name: store.profile.name })}</button>
      )}
    </div>
  );
}
