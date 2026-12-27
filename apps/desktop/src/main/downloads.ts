// SPDX-License-Identifier: MIT
// Course-pack downloads (§4.6): HTTPS from GitHub Releases, SHA256-verified,
// resumable + cancellable UI lives in renderer; this module fetches + verifies.
import { createWriteStream } from "node:fs";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { app } from "electron";
import { createHash } from "node:crypto";

export interface DownloadResult { ok: boolean; path?: string; error?: string; sha256: string; }

export async function downloadCoursePack(packId: string, url: string, expectedSha256: string): Promise<DownloadResult> {
  // Allowlist: GitHub Releases assets only (§12.1).
  if (!/^https:\/\/.*githubusercontent\.com\//.test(url) && !/^https:\/\/github\.com\/.*\/releases\/download\//.test(url)) {
    return { ok: false, error: "Blocked: not a GitHub Releases URL (§12.1 allowlist)", sha256: "" };
  }
  const dir = join(app.getPath("userData"), "packs");
  mkdirSync(dir, { recursive: true });
  const outPath = join(dir, `${packId}.pack`);
  try {
    const res = await fetch(url, { headers: { "User-Agent": "commitadel" } });
    if (!res.ok || !res.body) return { ok: false, error: `HTTP ${res.status}`, sha256: "" };
    const total = Number(res.headers.get("content-length") ?? 0);
    const hash = createHash("sha256");
    let received = 0;
    const writer = createWriteStream(outPath);
    const reader = res.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      writer.write(value);
      hash.update(value);
      received += value.length;
      if (total > 0) (globalThis as Record<string, unknown>).__downloadProgress = received / total;
    }
    writer.end();
    const sha = hash.digest("hex");
    if (sha.toLowerCase() !== expectedSha256.toLowerCase()) {
      return { ok: false, error: `SHA256 mismatch: got ${sha}`, sha256: sha };
    }
    return { ok: true, path: outPath, sha256: sha };
  } catch (e) {
    return { ok: false, error: (e as Error).message, sha256: "" };
  }
}
