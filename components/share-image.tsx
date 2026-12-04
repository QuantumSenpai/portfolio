import { ImageResponse } from "next/og";
import { ogSize } from "@/lib/seo";

export function shareImage(title: string, description: string, home = false) {
  const fontSize = home ? 112 : title.length > 46 ? 64 : title.length > 30 ? 79 : 102;
  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", padding: "54px 66px", width: "100%", height: "100%", background: "#edf3ff", color: "#112345", justifyContent: "space-between" }}>
      <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #bacbe7", paddingBottom: 16, fontSize: 20, fontWeight: 600 }}>
        <div>KISU / KYZENN</div><div>{home ? "SOFTWARE & MOTION" : "PROJECT CASE STUDY"}</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", fontSize, fontWeight: 760, maxWidth: 815, letterSpacing: -4, lineHeight: .93 }}>
          {home ? (
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div>KRISHNENDU</div>
              <div style={{ color: "#184de3" }}>ADAK</div>
            </div>
          ) : title}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 188, height: 188, flexShrink: 0, borderRadius: 29, background: "#184de3", color: "#fff" }}>
          <svg width="155" height="155" viewBox="0 0 96 96">
            <path d="M18 17h15v62H18zM43 47l27-30h17L60 47l28 32H68z" fill="#fff"/>
            <circle cx="47" cy="72" r="7" fill="#fff"/>
          </svg>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 24, alignItems: "center", borderTop: "1px solid #bacbe7", paddingTop: 18 }}>
        <div style={{ display: "flex", maxWidth: 770, fontSize: 24 }}>{description}</div>
        <div style={{ display: "flex", color: "#184de3", fontSize: 20 }}>www.getkisu.tech</div>
      </div>
    </div>,
    ogSize,
  );
}
