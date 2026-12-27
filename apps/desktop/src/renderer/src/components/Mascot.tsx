// SPDX-License-Identifier: MIT
// Patch the wyrm (§2.2): decorative, toggleable, never blocks content.
// Pixel-art style drawn with crisp rects; gulp animation on bug fix is a CSS
// keyframe on the mouth (reduced-motion respected via global CSS).
import React, { useEffect, useState } from "react";

export function Mascot({ message }: { message: string }) {
  const [speech, setSpeech] = useState<string | null>(message || null);
  useEffect(() => { if (message) { setSpeech(message); const id = window.setTimeout(() => setSpeech(null), 8000); return () => window.clearTimeout(id); } }, [message]);
  return (
    <>
      {speech && <div className="speech" role="status">{speech}</div>}
      <div className="mascot" aria-hidden="true" title="Patch the wyrm">
        <svg viewBox="0 0 64 64" shapeRendering="crispEdges">
          <rect x="14" y="22" width="36" height="30" fill="#4ADE80" />
          <rect x="10" y="26" width="8" height="18" fill="#4ADE80" />
          <rect x="14" y="16" width="28" height="8" fill="#4ADE80" />
          <rect x="20" y="20" width="6" height="6" fill="#0b0e14" />
          <rect x="36" y="20" width="6" height="6" fill="#0b0e14" />
          <rect x="24" y="34" width="16" height="4" fill="#0b0e14" />
          <rect x="28" y="40" width="8" height="4" fill="#0b0e14" opacity=".45" />
          <rect x="44" y="26" width="10" height="4" fill="#FBBF24" />
          <rect x="52" y="22" width="4" height="12" fill="#0b0e14" />
          <rect x="16" y="52" width="8" height="6" fill="#2DD4BF" />
          <rect x="40" y="52" width="8" height="6" fill="#2DD4BF" />
        </svg>
      </div>
    </>
  );
}
