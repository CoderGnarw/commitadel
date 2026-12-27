// SPDX-License-Identifier: MIT
// Roadmap screen (§6.4): ordered plan, skipped items greyed with reasons,
// shareable export (§6.7), edit-via-retake.
import React, { useState } from "react";
import { useStore } from "../stores/store.js";
import { useI18n } from "../stores/i18n.js";
import { downloadPlan } from "../lib/plan-export.js";

export function RoadmapScreen({ onLearn, onRetake }: { onLearn: () => void; onRetake: () => void }) {
  const store = useStore();
  const { t } = useI18n();
  const entries = store.roadmap;
  const [name, setName] = useState("");
  const total = entries.filter((e) => e.decision === "include").reduce((a, e) => a + e.estMinutes, 0);
  const hours = Math.round((total / 60) * 10) / 10;

  return (
    <div style={{ maxWidth: 760 }}>
      <div className="card">
        <h2>{t("roadmap.title")}</h2>
        <p>{t("roadmap.summary", { hours })}</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn" onClick={onLearn}>{t("roadmap.start")}</button>
          <button className="btn secondary" onClick={onRetake}>{t("roadmap.retake")}</button>
          <button
            className="btn secondary"
            onClick={() => downloadPlan({ name: name || undefined, goals: [], entries: entries.map((e) => ({ title: e.title, estMinutes: e.estMinutes, decision: e.decision })), streakGoal: store.settings.weeklyXpGoal })}
          >
            {t("roadmap.share")}
          </button>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("roadmap.namePlaceholder")} aria-label={t("roadmap.namePlaceholder")} />
        </div>
      </div>
      {entries.map((e, i) => (
        <div key={`${e.trackId}-${e.moduleId}-${i}`} className={`roadmap-entry ${e.decision === "skip" ? "skip" : ""} ${e.decision === "optional" ? "optional" : ""}`}>
          <span className={`badge ${e.decision}`}>{t(`decision.${e.decision}`)}</span>
          <span style={{ flex: 1 }}>{e.title}</span>
          <span className="small">{e.estMinutes} min</span>
          {e.decision === "skip" && <span className="small">{e.reason}</span>}
          {e.decision === "optional" && <span className="small">{e.reason}</span>}
        </div>
      ))}
    </div>
  );
}
