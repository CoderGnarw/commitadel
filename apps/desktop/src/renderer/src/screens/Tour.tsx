// SPDX-License-Identifier: MIT
// 3-step tour (§11.2), ≤ 90 s total, skippable, remembered.
import React, { useState } from "react";
import { useI18n } from "../stores/i18n.js";

const STEPS = [
  { icon: "🗺️", titleKey: "tour.s1.title", bodyKey: "tour.s1.body" },
  { icon: "⌨️", titleKey: "tour.s2.title", bodyKey: "tour.s2.body" },
  { icon: "🏰", titleKey: "tour.s3.title", bodyKey: "tour.s3.body" },
];

export function TourScreen({ onDone }: { onDone: () => void }) {
  const { t } = useI18n();
  const [i, setI] = useState(0);
  const s = STEPS[i];
  return (
    <div style={{ maxWidth: 520, margin: "60px auto" }} className="card">
      <div style={{ fontSize: 44 }} aria-hidden>{s.icon}</div>
      <h2>{t(s.titleKey)}</h2>
      <p>{t(s.bodyKey)}</p>
      <div className="progress" style={{ margin: "14px 0" }}><i style={{ width: `${((i + 1) / STEPS.length) * 100}%` }} /></div>
      <div style={{ display: "flex", gap: 10, justifyContent: "space-between" }}>
        <button className="btn ghost" onClick={onDone}>{t("tour.skip")}</button>
        <button className="btn" onClick={() => (i === STEPS.length - 1 ? onDone() : setI(i + 1))}>
          {i === STEPS.length - 1 ? t("tour.go") : t("tour.next")}
        </button>
      </div>
    </div>
  );
}
