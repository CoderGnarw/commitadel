// SPDX-License-Identifier: MIT
// Glossary screen + tooltip data (§5.4–5.5). EN + DE.
import React, { useState } from "react";
import { useStore } from "../stores/store.js";
import { useI18n } from "../stores/i18n.js";
import entries from "content/glossary/glossary.json";

export function GlossaryScreen() {
  const store = useStore();
  const { lang } = useI18n();
  const [q, setQ] = useState("");
  const list = (entries as { term: string; definition: string; definitionDe?: string }[]).filter(
    (e) => e.term.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <div style={{ maxWidth: 720 }}>
      <input type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search terms…" aria-label="Search glossary" style={{ width: "100%" }} />
      <div style={{ marginTop: 16 }}>
        {list.map((e) => (
          <div key={e.term} className="card">
            <strong>{e.term}</strong>
            <div>{lang === "de" && e.definitionDe ? e.definitionDe : e.definition}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
