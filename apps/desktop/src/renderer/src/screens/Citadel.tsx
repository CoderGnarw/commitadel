// SPDX-License-Identifier: MIT
// Rising Citadel (§8.5): pixel-art fortress that grows with lessons; towers per
// module, roofs + banners on completion, wall repair on reviews. Decorative,
// never gating; text report for screen readers.
import React, { useMemo, useRef, useState } from "react";
import { useStore } from "../stores/store.js";
import { useI18n } from "../stores/i18n.js";

const TRACK_MATERIALS: Record<string, { wall: string; banner: string }> = {
  python: { wall: "#8a94a6", banner: "#4ADE80" },
  "javascript-node": { wall: "#b07a4f", banner: "#FBBF24" },
  java: { wall: "#7f8ea8", banner: "#60A5FA" },
  csharp: { wall: "#b09a7a", banner: "#A78BFA" },
  godot: { wall: "#9aa8bd", banner: "#2DD4BF" },
  unity: { wall: "#9aa8bd", banner: "#FB923C" },
  unreal: { wall: "#9aa8bd", banner: "#F472B6" },
  toolbox: { wall: "#a8906a", banner: "#FBBF24" },
  "web-literacy": { wall: "#8aa8a0", banner: "#F472B6" },
};

export function CitadelScreen() {
  const store = useStore();
  const { t } = useI18n();
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);

  // Count actually completed lessons per track to size towers.
  const completedByTrack = useMemo(() => {
    const map: Record<string, number> = {};
    const completed = new Set(store.completedLessons);
    for (const l of store.lessons) {
      if (completed.has(l.meta.id)) map[l.meta.track] = (map[l.meta.track] ?? 0) + 1;
    }
    return map;
  }, [store.lessons, store.completedLessons]);

  const tracks = store.courses;
  const towers = tracks.slice(0, 9);
  const towerW = 90;
  const gap = 26;
  const baseY = 300;

  const report = tracks.map((c) => {
    const done = completedByTrack[c.id] ?? 0;
    return `${c.title}: ${done} lesson${done === 1 ? "" : "s"} completed`;
  });

  return (
    <div>
      <div className="card" style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <strong>{t("citadel.title")}</strong>
        <button className="btn secondary sm" onClick={() => setZoom((z) => Math.min(2, z + 0.2))} aria-label="Zoom in">+</button>
        <button className="btn secondary sm" onClick={() => setZoom((z) => Math.max(0.6, z - 0.2))} aria-label="Zoom out">−</button>
        <button className="btn ghost sm" onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}>{t("citadel.reset")}</button>
        <span className="small">{t("citadel.hint")}</span>
      </div>

      <div
        className="citadel"
        style={{ marginTop: 16, cursor: "grab", overflow: "hidden" }}
        onMouseDown={(e) => { drag.current = { x: e.clientX - pan.x, y: e.clientY - pan.y }; }}
        onMouseMove={(e) => { if (drag.current) setPan({ x: e.clientX - drag.current.x, y: e.clientY - drag.current.y }); }}
        onMouseUp={() => { drag.current = null; }}
        onMouseLeave={() => { drag.current = null; }}
        role="img"
        aria-label={t("citadel.title")}
      >
        <div style={{ transform: `scale(${zoom}) translate(${pan.x / zoom}px, ${pan.y / zoom}px)`, transformOrigin: "center", transition: "transform .15s ease" }}>
          <svg viewBox="0 0 1100 420" width="1100" height="420" shapeRendering="crispEdges" aria-hidden="true">
            {/* sky stars */}
            {Array.from({ length: 40 }).map((_, i) => (
              <rect key={i} x={(i * 97) % 1080} y={(i * 53) % 180} width="2" height="2" fill="#e8ecf4" opacity=".5" />
            ))}
            {/* ground */}
            <rect x="0" y={baseY + 60} width="1100" height="120" fill="#2a3346" />
            <rect x="0" y={baseY + 56} width="1100" height="6" fill="#3d4a63" />
            {/* curtain wall */}
            <rect x="20" y={baseY} width="1060" height="60" fill="#55617a" />
            {Array.from({ length: 26 }).map((_, i) => <rect key={i} x={28 + i * 41} y={baseY - 12} width="26" height="14" fill="#55617a" />)}
            {/* towers */}
            {towers.map((c, i) => {
              const mat = TRACK_MATERIALS[c.id] ?? { wall: "#8a94a6", banner: "#4ADE80" };
              const done = completedByTrack[c.id] ?? 0;
              const height = 40 + Math.min(180, done * 26);
              const x = 60 + i * (towerW + gap);
              const top = baseY - height;
              const finished = done >= 5;
              return (
                <g key={c.id}>
                  <rect x={x} y={top} width={towerW} height={height} fill={mat.wall} />
                  {/* stone courses */}
                  {Array.from({ length: Math.floor(height / 16) }).map((_, r) => (
                    <rect key={r} x={x} y={top + r * 16} width={towerW} height="2" fill="#000" opacity=".18" />
                  ))}
                  {finished && <rect x={x - 8} y={top - 22} width={towerW + 16} height="24" fill="#7a5b3a" />}
                  {finished && <rect x={x + towerW / 2 - 2} y={top - 52} width="4" height="30" fill="#3a2f22" />}
                  {finished && <rect x={x + towerW / 2 + 2} y={top - 52} width="20" height="14" fill={mat.banner} />}
                  <rect x={x + 8} y={baseY - 14} width="14" height="14" fill="#3a2f22" opacity=".7" />
                </g>
              );
            })}
            {/* keep at the heart */}
            <rect x="480" y={baseY - 120} width="140" height="120" fill="#6b7590" />
            <rect x="470" y={baseY - 140} width="160" height="24" fill="#8a6a45" />
            <rect x="545" y={baseY - 180} width="10" height="40" fill="#3a2f22" />
            <rect x="555" y={baseY - 180} width="26" height="16" fill="#FBBF24" />
          </svg>
        </div>
      </div>

      {/* Text alternative for screen readers (H18) */}
      <div className="card" style={{ marginTop: 16 }}>
        <h2>{t("citadel.report")}</h2>
        <ul>{report.map((r, i) => <li key={i}>{r}</li>)}</ul>
      </div>
    </div>
  );
}
