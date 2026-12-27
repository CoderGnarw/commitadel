// SPDX-License-Identifier: MIT
// updater: GitHub Releases API check, 24 h throttle, banner only (H4, §14.2).
// Only endpoint from the §12.1 allowlist.
export interface UpdateInfo { version: string; url: string; notes: string; }

export async function checkForUpdate(currentVersion = appVersion()): Promise<UpdateInfo | null> {
  const url = "https://api.github.com/repos/commitadel/commitadel/releases/latest";
  try {
    const res = await fetch(url, { headers: { Accept: "application/vnd.github+json", "User-Agent": "commitadel-updater" } });
    if (!res.ok) return null;
    const data = (await res.json()) as { tag_name: string; html_url: string; body: string };
    const latest = data.tag_name.replace(/^v/, "");
    if (semverGt(latest, currentVersion)) {
      return { version: latest, url: data.html_url, notes: data.body };
    }
    return null;
  } catch {
    return null; // offline is fine — never nag
  }
}

function appVersion(): string {
  try { return (globalThis as Record<string, unknown>).__COMMITADEL_VERSION__ as string ?? "1.0.0"; } catch { return "1.0.0"; }
}

export function semverGt(a: string, b: string): boolean {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] ?? 0) > (pb[i] ?? 0)) return true;
    if ((pa[i] ?? 0) < (pb[i] ?? 0)) return false;
  }
  return false;
}
