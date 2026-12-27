// SPDX-License-Identifier: MIT
// Cheat sheet viewer (§5.8): schema-validated content file rendered in-app;
// print-friendly via the browser print dialog.
import React from "react";
import { renderMarkdown } from "./LessonView.js";

export function CheatSheetModal({ title, body, onClose }: { title: string; body: string; onClose: () => void }) {
  return (
    <div className="overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className="card" style={{ width: "min(780px, 94vw)", maxHeight: "86vh", overflow: "auto" }} onClick={(e) => e.stopPropagation()}>
        <h2 style={{ marginTop: 0 }}>{title}</h2>
        <div dangerouslySetInnerHTML={{ __html: renderMarkdown(body) }} />
        <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
          <button className="btn" onClick={() => window.print()}>Print / PDF</button>
          <button className="btn ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
