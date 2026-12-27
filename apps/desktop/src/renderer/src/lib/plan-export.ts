// SPDX-License-Identifier: MIT
// Shareable learning plan (§6.7): PNG rendered from an SVG template + JSON export.
export interface PlanData {
  name?: string;
  goals: string[];
  entries: { title: string; estMinutes: number; decision: string }[];
  streakGoal: number;
}

export function planSvg(data: PlanData): string {
  const rows = data.entries.map((e, i) => `
    <text x="60" y="${150 + i * 30}" font-family="sans-serif" font-size="16" fill="#141821">${escapeXml(e.title)} — ${e.estMinutes} min (${e.decision})</text>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="${Math.max(420, 200 + data.entries.length * 30)}">
    <rect width="100%" height="100%" fill="#ffffff"/>
    <rect x="0" y="0" width="100%" height="90" fill="#4ADE80"/>
    <text x="40" y="55" font-family="sans-serif" font-size="30" font-weight="bold" fill="#0b0e14">Commitadel — My Learning Plan</text>
    <text x="60" y="120" font-family="sans-serif" font-size="15" fill="#55607a">Goals: ${escapeXml(data.goals.join(", ") || "—")} · Streak goal: ${data.streakGoal} XP/day${data.name ? ` · ${escapeXml(data.name)}` : ""}</text>
    ${rows}
  </svg>`;
}

function escapeXml(s: string): string { return s.replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c] as string)); }

export function downloadPlan(data: PlanData) {
  const blob = new Blob([planSvg(data)], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = Math.max(420, 200 + data.entries.length * 30);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    URL.revokeObjectURL(url);
    const a = document.createElement("a");
    a.download = "commitadel-plan.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
  };
  img.src = url;
  // JSON export alongside.
  const j = document.createElement("a");
  j.download = "commitadel-plan.json";
  j.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  j.click();
}
