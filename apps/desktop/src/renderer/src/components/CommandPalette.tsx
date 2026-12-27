// SPDX-License-Identifier: MIT
// Ctrl+K command palette (§11.1): searches lessons, glossary, achievements, settings.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "../stores/store.js";
import { useI18n } from "../stores/i18n.js";

type Entry = { label: string; hint: string; action: () => void; };

export function CommandPalette({ onClose, onNavigate }: { onClose: () => void; onNavigate: (s: string) => void }) {
  const store = useStore();
  const { t } = useI18n();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { inputRef.current?.focus(); }, []);

  const entries = useMemo<Entry[]>(() => {
    const list: Entry[] = [];
    for (const l of store.lessons) list.push({ label: l.meta.title, hint: t("nav.learn"), action: () => onNavigate("learn") });
    list.push({ label: t("screen.practice"), hint: t("nav.practice"), action: () => onNavigate("practice") });
    list.push({ label: t("screen.citadel"), hint: t("nav.citadel"), action: () => onNavigate("citadel") });
    list.push({ label: t("screen.achievements"), hint: t("nav.achievements"), action: () => onNavigate("achievements") });
    list.push({ label: t("screen.glossary"), hint: t("nav.learn"), action: () => onNavigate("glossary") });
    list.push({ label: t("screen.settings"), hint: t("nav.settings"), action: () => onNavigate("settings") });
    list.push({ label: t("screen.help"), hint: t("nav.learn"), action: () => onNavigate("help") });
    const needle = q.trim().toLowerCase();
    return needle ? list.filter((e) => e.label.toLowerCase().includes(needle)).slice(0, 9) : list;
  }, [q, store.lessons, t, onNavigate]);

  return (
    <div className="overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label={t("palette.title")}>
      <div className="palette" onClick={(e) => e.stopPropagation()}>
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => { setQ(e.target.value); setActive(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, entries.length - 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
            if (e.key === "Enter" && entries[active]) { entries[active].action(); onClose(); }
          }}
          placeholder={t("palette.placeholder")}
          aria-label={t("palette.placeholder")}
        />
        <ul>
          {entries.map((e, i) => (
            <li key={i}>
              <button className={i === active ? "active" : ""} onMouseEnter={() => setActive(i)} onClick={() => { e.action(); onClose(); }}>
                {e.label} <span className="small">· {e.hint}</span>
              </button>
            </li>
          ))}
          {entries.length === 0 && <li className="small" style={{ padding: 12 }}>{t("palette.empty")}</li>}
        </ul>
      </div>
    </div>
  );
}
