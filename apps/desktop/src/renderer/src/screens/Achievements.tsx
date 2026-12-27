// SPDX-License-Identifier: MIT
// Achievements gallery (§8.3): categories, secrets as "???", progress hints.
import React from "react";
import { useStore } from "../stores/store.js";
import { useI18n } from "../stores/i18n.js";
import defs from "content/achievements/achievements.json";

export function AchievementsScreen() {
  const store = useStore();
  const { t } = useI18n();
  const categories: { id: string; key: string }[] = [
    { id: "skill", key: "ach.skill" },
    { id: "fun", key: "ach.fun" },
    { id: "consistency", key: "ach.consistency" },
  ];
  const unlocked = new Set<string>(); // progress-store unlocked ids live on the profile; gallery shows definitions + locked state
  return (
    <div>
      <p className="small">{t("ach.progress", { done: unlocked.size, total: defs.length })}</p>
      {categories.map((c) => (
        <div key={c.id} style={{ marginTop: 18 }}>
          <h2>{t(c.key)}</h2>
          <div className="grid grid-3">
            {(defs as { id: string; title: string; description: string; category: string; secret?: boolean }[])
              .filter((d) => d.category === c.id)
              .map((d) => {
                const got = unlocked.has(d.id);
                return (
                  <div key={d.id} className="card" style={{ opacity: got ? 1 : 0.65 }}>
                    <div style={{ fontSize: 26 }} aria-hidden>{got ? "🏅" : d.secret ? "❓" : "🔒"}</div>
                    <strong>{d.secret && !got ? "???" : d.title}</strong>
                    <div className="small">{d.secret && !got ? t("ach.secretHint") : d.description}</div>
                    {got && <span className="tag">{t("ach.unlocked")}</span>}
                  </div>
                );
              })}
          </div>
        </div>
      ))}
    </div>
  );
}
