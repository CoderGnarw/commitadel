// SPDX-License-Identifier: MIT
// Practice screen (§8.7): katas by track, curated external links, flashcards.
import React, { useState } from "react";
import { useStore } from "../stores/store.js";
import { useI18n } from "../stores/i18n.js";
import { XP } from "@commitadel/gamification";

export function PracticeScreen({ toast }: { toast: (t: string, b?: string) => void }) {
  const store = useStore();
  const { t } = useI18n();
  const [tab, setTab] = useState<"katas" | "links" | "flashcards">("katas");
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {(["katas", "links", "flashcards"] as const).map((x) => (
          <button key={x} className={`btn sm ${tab === x ? "" : "secondary"}`} onClick={() => setTab(x)}>{t(`practice.${x}`)}</button>
        ))}
      </div>

      {tab === "katas" && (
        <div className="grid grid-2">
          {store.courses.map((c) => (
            <div key={c.id} className="card">
              <h3 style={{ marginTop: 0 }}>{c.title}</h3>
              <p className="small">{t("practice.kataHint")}</p>
              <button className="btn sm" onClick={() => { store.addXp(XP.miniProject, "miniProject", `kata-${c.id}`); toast(t("practice.kataDone"), `+${XP.miniProject} XP`); }}>
                {t("practice.kata")}
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === "links" && (
        <div className="card">
          <h2>{t("practice.external")}</h2>
          {[
            { name: "Codewars", url: "https://www.codewars.com", note: t("practice.cw") },
            { name: "Exercism", url: "https://exercism.org", note: t("practice.ex") },
            { name: "LeetCode Easy", url: "https://leetcode.com", note: t("practice.lc") },
          ].map((l) => (
            <div key={l.name} style={{ display: "flex", gap: 10, alignItems: "center", padding: "6px 0" }}>
              <a href="#" onClick={(e) => { e.preventDefault(); window.commitadel?.shell.openExternal(l.url); store.unlock("explorer"); }}>{l.name}</a>
              <span className="small">{l.note}</span>
            </div>
          ))}
        </div>
      )}

      {tab === "flashcards" && (
        <div>
          <p className="small">{t("practice.flashHint")}</p>
          <div className="grid grid-3">
            {["variable", "function", "loop", "object", "string", "assignment"].map((term) => (
              <button key={term} className="card" style={{ minHeight: 110, textAlign: "left" }} onClick={() => setFlipped((f) => ({ ...f, [term]: !f[term] }))}>
                <strong>{term}</strong>
                <div className="small">{flipped[term] ? t(`glossary.${term}`) : t("practice.tap")}</div>
                <div style={{ marginTop: 8 }}>
                  <button className="btn ghost sm" onClick={(e) => { e.stopPropagation(); store.starFlashcard(`glossary:${term}`); toast(t("practice.starred")); }}>★ {t("practice.star")}</button>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
