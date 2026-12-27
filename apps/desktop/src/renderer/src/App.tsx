// SPDX-License-Identifier: MIT
// Commitadel app shell: sidebar nav, theme/accent, profile, routing, palette,
// toasts, mascot, update banner. All 11 screens per §11.1.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "./stores/store.js";
import { useI18n } from "./stores/i18n.js";
import { WelcomeScreen } from "./screens/Welcome.js";
import { TourScreen } from "./screens/Tour.js";
import { QuizScreen } from "./screens/Quiz.js";
import { RoadmapScreen } from "./screens/Roadmap.js";
import { LearnScreen } from "./screens/Learn.js";
import { PracticeScreen } from "./screens/Practice.js";
import { CitadelScreen } from "./screens/Citadel.js";
import { AchievementsScreen } from "./screens/Achievements.js";
import { GlossaryScreen } from "./screens/Glossary.js";
import { HelpScreen } from "./screens/Help.js";
import { SettingsScreen } from "./screens/Settings.js";
import { AboutScreen } from "./screens/About.js";
import { CoursesScreen } from "./screens/Courses.js";
import { CommandPalette } from "./components/CommandPalette.js";
import { Mascot } from "./components/Mascot.js";
import { ToastStack, type Toast } from "./components/Toast.js";
import { LEVELS, XP } from "@commitadel/gamification";

type Screen = "welcome" | "tour" | "quiz" | "roadmap" | "learn" | "courses" | "practice" | "citadel" | "achievements" | "glossary" | "help" | "settings" | "about";

const NAV: { id: Screen; icon: string; key: string }[] = [
  { id: "learn", icon: "🏰", key: "nav.learn" },
  { id: "courses", icon: "📚", key: "nav.courses" },
  { id: "practice", icon: "🎯", key: "nav.practice" },
  { id: "citadel", icon: "🗼", key: "nav.citadel" },
  { id: "achievements", icon: "🏅", key: "nav.achievements" },
  { id: "settings", icon: "⚙️", key: "nav.settings" },
];

export function App() {
  const store = useStore();
  const { t, lang, setLang } = useI18n();
  const [screen, setScreen] = useState<Screen>(() => (store.hasOnboarded() && store.profile ? "learn" : "welcome"));
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [updateInfo, setUpdateInfo] = useState<{ version: string; url: string } | null>(null);

  const pushToast = (title: string, body?: string) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((ts) => [...ts, { id, title, body }]);
    window.setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), 5000);
  };

  // Apply theme/accent/font settings to <html>.
  useEffect(() => {
    const s = store.settings;
    document.documentElement.dataset.theme = s.theme === "system" ? (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : s.theme;
    document.documentElement.style.setProperty("--accent", s.customAccent || s.accent);
    document.documentElement.style.fontSize = `${(16 * s.fontScale) / 100}px`;
    document.documentElement.dataset.dyslexia = String(s.dyslexiaFont);
    document.documentElement.dataset.reducedMotion = String(s.reducedMotion);
  }, [store.settings]);

  // Keyboard shortcuts (§11.6).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") { e.preventDefault(); setPaletteOpen(true); }
      else if ((e.ctrlKey || e.metaKey) && e.key === ",") { e.preventDefault(); setScreen("settings"); }
      else if (e.key === "F1") { e.preventDefault(); setScreen("help"); }
      else if (e.key === "Escape") setPaletteOpen(false);
      else if ((e.ctrlKey || e.metaKey) && e.key === "b") { e.preventDefault(); setSidebarCollapsed((c) => !c); }
      else if ((e.ctrlKey || e.metaKey) && /^[1-6]$/.test(e.key)) {
        const item = NAV[Number(e.key) - 1];
        if (item) setScreen(item.id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Update banner (H4).
  useEffect(() => {
    const w = window as unknown as { commitadel?: { onUpdateAvailable?: (cb: (info: { version: string; url: string }) => void) => { remove: () => void } } };
    const unsub = w.commitadel?.onUpdateAvailable?.((info) => setUpdateInfo(info));
    return () => { unsub?.remove(); };
  }, []);

  const xp = store.totalXp;
  const levelInfo = useMemo(() => {
    let cur: (typeof LEVELS)[number] = LEVELS[0];
    for (const l of LEVELS) if (xp >= l.xp) cur = l;
    const next: (typeof LEVELS)[number] | null = LEVELS[LEVELS.findIndex((l) => l.level === cur.level) + 1] ?? null;
    return { cur, next };
  }, [xp]);

  if (!store.profile && store.hasProfiles) return null;

  return (
    <div className="app">
      <aside className={`sidebar ${sidebarCollapsed ? "collapsed" : ""}`} aria-label={t("sidebar")}>
        <div className="brand">
          <img src="./logo.png" alt="Commitadel logo" />
          <span className="brand-text">Commitadel</span>
        </div>
        {NAV.map((n, i) => (
          <button
            key={n.id}
            className={`nav-item ${screen === n.id ? "active" : ""}`}
            onClick={() => setScreen(n.id)}
            title={`${t(n.key)} (${i + 1})`}
            aria-current={screen === n.id ? "page" : undefined}
          >
            <span aria-hidden>{n.icon}</span>
            <span className="nav-label">{t(n.key)}</span>
          </button>
        ))}
        <div style={{ flex: 1 }} />
        <button className="nav-item" onClick={() => setSidebarCollapsed((c) => !c)} title="Ctrl+B">
          <span aria-hidden>{sidebarCollapsed ? "▶" : "◀"}</span>
          <span className="nav-label">{t("collapse")}</span>
        </button>
        <div style={{ padding: "8px 12px" }}>
          <div className="small">{levelInfo.cur.name} · Lv {levelInfo.cur.level}</div>
          <div className="progress xp-bar" role="progressbar" aria-valuenow={xp} aria-valuemin={0} aria-valuemax={levelInfo.next?.xp ?? xp} aria-label="XP">
            <i style={{ width: levelInfo.next ? `${Math.min(100, ((xp - levelInfo.cur.xp) / (levelInfo.next.xp - levelInfo.cur.xp)) * 100)}%` : "100%" }} />
          </div>
          <div className="small">{xp} XP {levelInfo.next ? `/ ${levelInfo.next.xp}` : ""}</div>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <h1>{t(`screen.${screen}`)}</h1>
          <div style={{ display: "flex", gap: 8 }}>
            <select aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value)} style={{ padding: "6px 10px" }}>
              <option value="en">English</option>
              <option value="de">Deutsch</option>
            </select>
            <button className="icon-btn" onClick={() => setPaletteOpen(true)} title="Ctrl+K">🔍 <span className="kbd">Ctrl+K</span></button>
            <button className="icon-btn" onClick={() => setSidebarCollapsed((c) => !c)} title="Ctrl+B">{sidebarCollapsed ? "▶" : "◀"}</button>
          </div>
        </div>

        {updateInfo && (
          <div className="banner" role="status">
            <span>{t("update.banner", { version: updateInfo.version })}</span>
            <span style={{ display: "flex", gap: 8 }}>
              <a href="#" onClick={(e) => { e.preventDefault(); (window as unknown as { commitadel?: { shell?: { openExternal?: (u: string) => void } } }).commitadel?.shell?.openExternal?.(updateInfo.url); }}>{t("update.whatsNew")}</a>
              <button className="btn ghost sm" onClick={() => setUpdateInfo(null)}>{t("dismiss")}</button>
            </span>
          </div>
        )}

        {screen === "welcome" && <WelcomeScreen onDone={() => setScreen("tour")} />}
        {screen === "tour" && <TourScreen onDone={() => { store.setOnboarded(); setScreen("quiz"); }} />}
        {screen === "quiz" && <QuizScreen onDone={() => setScreen("roadmap")} toast={pushToast} />}
        {screen === "roadmap" && <RoadmapScreen onLearn={() => setScreen("learn")} onRetake={() => setScreen("quiz")} />}
        {screen === "learn" && <LearnScreen toast={pushToast} />}
        {screen === "courses" && <CoursesScreen onOpen={(track) => { store.setActiveTrack(track); setScreen("learn"); }} />}
        {screen === "practice" && <PracticeScreen toast={pushToast} />}
        {screen === "citadel" && <CitadelScreen />}
        {screen === "achievements" && <AchievementsScreen />}
        {screen === "glossary" && <GlossaryScreen />}
        {screen === "help" && <HelpScreen />}
        {screen === "settings" && <SettingsScreen toast={pushToast} />}
        {screen === "about" && <AboutScreen />}
      </main>

      {store.settings.showMascot && <Mascot message={store.mascotMessage} />}
      <ToastStack toasts={toasts} />
      {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} onNavigate={(s) => { setScreen(s as Screen); setPaletteOpen(false); }} />}
    </div>
  );
}
