// SPDX-License-Identifier: MIT
// Learn screen (§11.1): course → module → lesson, resume point, step dots,
// chapter checkpoints, progress per module.
import React, { useEffect, useMemo, useState } from "react";
import { useStore } from "../stores/store.js";
import { useI18n } from "../stores/i18n.js";
import { LessonView } from "../components/LessonView.js";
import { CheckpointModal, type Checkpoint } from "../components/CheckpointModal.js";
import type { Lesson } from "shared/types.js";

export function LearnScreen({ toast }: { toast: (t: string, b?: string) => void }) {
  const store = useStore();
  const { t } = useI18n();
  const [trackId, setTrackId] = useState(store.activeTrack);
  const [moduleId, setModuleId] = useState<string | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [checkpoint, setCheckpoint] = useState<Checkpoint | null>(null);

  const track = store.courses.find((c) => c.id === trackId);
  const lessons = useMemo(() => {
    const inTrack = store.lessons.filter((l) => l.meta.track === trackId);
    if (!moduleId) return inTrack;
    const mod = track?.modules.find((m) => m.id === moduleId);
    return mod ? inTrack.filter((l) => l.meta.module === moduleId) : inTrack;
  }, [store.lessons, trackId, moduleId, track]);

  useEffect(() => { setLesson(null); }, [trackId, moduleId]);

  if (lesson) {
    return <LessonView lesson={lesson} onComplete={() => { setLesson(null); toast(t("lesson.done"), ""); }} toast={toast} />;
  }

  const progressFor = (modId: string) => {
    const mod = track?.modules.find((m) => m.id === modId);
    if (!mod) return 0;
    const total = mod.lessons.length;
    const completed = new Set(store.completedLessons);
    const done = mod.lessons.filter((id) => completed.has(id)).length;
    return total ? Math.round((done / total) * 100) : 0;
  };

  return (
    <div style={{ maxWidth: 860 }}>
      <div className="card">
        <h2>{t("learn.resume")}</h2>
        {store.lessons.length === 0 ? (
          <p className="small">{t("learn.noContent")}</p>
        ) : (
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <strong>{track?.title ?? t("learn.chooseTrack")}</strong>
            <select value={trackId} onChange={(e) => setTrackId(e.target.value)} aria-label={t("learn.track")}>
              {store.courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
            {moduleId && <button className="btn ghost sm" onClick={() => setModuleId(null)}>{t("learn.allModules")}</button>}
          </div>
        )}
      </div>

      <div className="grid grid-2" style={{ marginTop: 16 }}>
        {track?.modules.map((m) => {
          const pct = progressFor(m.id);
          return (
            <div key={m.id} className="card" style={{ cursor: "pointer" }} onClick={() => setModuleId(m.id)} role="button" tabIndex={0}
              onKeyDown={(e) => { if (e.key === "Enter") setModuleId(m.id); }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <strong>{m.title}</strong>
                <span className="tag">{m.pro ? t("module.pro") : `${m.estMinutes ?? 0} min`}</span>
              </div>
              <div className="progress" style={{ marginTop: 10 }} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={m.title}>
                <i style={{ width: `${pct}%` }} />
              </div>
              <div className="small" style={{ marginTop: 6 }}>{m.lessons.length} {t("lesson.lessons")}</div>
            </div>
          );
        })}
      </div>

      {moduleId && (
        <div className="card" style={{ marginTop: 16, display: "flex", gap: 10, alignItems: "center", justifyContent: "space-between" }}>
          <strong>{t("checkpoint.title")}</strong>
          <button className="btn secondary sm" onClick={() => {
            const cp = (store.checkpoints as Checkpoint[]).find((c) => c.module === moduleId);
            if (cp) setCheckpoint(cp); else toast(t("checkpoint.none"));
          }}>{t("checkpoint.open")}</button>
        </div>
      )}

      {checkpoint && <CheckpointModal checkpoint={checkpoint} onClose={() => setCheckpoint(null)} toast={toast} />}

      {lessons.length > 0 && (
        <div className="card" style={{ marginTop: 16 }}>
          <h2>{t("learn.lessons")}</h2>
          {lessons.map((l) => (
            <button key={l.meta.id} className="quiz-option" onClick={() => setLesson(l)}>
              {l.meta.title} <span className="small">· {l.meta.estMinutes ?? 0} min</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
