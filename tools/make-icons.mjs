#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// Generate the platform icon set from the operator-supplied transparent master.
// The ICO writer embeds PNG frames (the format supported by modern Windows), so
// no platform-specific ImageMagick dependency is needed.
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const master = join(root, "assets/logo-transparent.png");
const outDir = join(root, "apps/desktop/build");
const iconDir = join(outDir, "icons");
mkdirSync(iconDir, { recursive: true });

const sizes = [16, 24, 32, 48, 64, 128, 256, 512];

async function png(size) {
  return sharp(master)
    .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
}

/** Build a multi-resolution ICO containing PNG-compressed frames. */
function makeIco(frames) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // icon type
  header.writeUInt16LE(frames.length, 4);
  const entries = [];
  const images = [];
  let offset = 6 + frames.length * 16;
  for (const { size, data } of frames) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size === 256 ? 0 : size, 0);
    entry.writeUInt8(size === 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2); // palette colors (true color)
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // color planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    images.push(data);
    offset += data.length;
  }
  return Buffer.concat([header, ...entries, ...images]);
}

async function main() {
  const icoFrames = [];
  for (const size of sizes) {
    const data = await png(size);
    await sharp(data).toFile(join(iconDir, `${size}x${size}.png`));
    if (size <= 256) icoFrames.push({ size, data });
  }
  await sharp(await png(256)).toFile(join(outDir, "logo.png"));
  writeFileSync(join(outDir, "icon.ico"), makeIco(icoFrames));
  console.log(`icons written to ${iconDir} and ${join(outDir, "icon.ico")}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
