import { ImageResponse } from "next/og";
import { publicConfig as config } from "@/lib/public-config";

// Share preview used by every public page (Open Graph and Twitter cards).
export const alt = `${config.appName}: Amazon listing SEO and FSSAI label checks`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#FFFFFF", padding: 72, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 72, height: 72, borderRadius: 16, background: "#E8590C", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg viewBox="0 0 24 24" width="48" height="48" fill="none"><path d="M4 17.5 9.2 12.3l3.5 3.1L20 7.5" stroke="#123B5D" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /><path d="M14.8 7.5H20v5.2" stroke="#123B5D" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <div style={{ fontSize: 44, fontWeight: 700, color: "#123B5D", letterSpacing: 2 }}>{config.appName.toUpperCase()}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 68, fontWeight: 800, color: "#111827", lineHeight: 1.1 }}>Amazon listing SEO and FSSAI label checks</div>
          <div style={{ fontSize: 32, color: "#4B5563" }}>Free listing score for any ASIN. Rule-wise findings and fixes.</div>
        </div>
        <div style={{ display: "flex", height: 10, background: "#E8590C", borderRadius: 5 }} />
      </div>
    ),
    size,
  );
}
