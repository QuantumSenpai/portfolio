import visor from "@/lib/visor.json";
import { ImageResponse } from "next/og";
import { ogSize } from "@/lib/seo";

export function shareImage(description: string) {
  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", padding: "54px 66px", width: "100%", height: "100%", background: "#edf3ff", color: "#112345", justifyContent: "space-between" }}>
      <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #bacbe7", paddingBottom: 16, fontSize: 20, fontWeight: 600 }}>
        <div>KISU / KYZENN</div><div>SOFTWARE & MOTION</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 112, fontWeight: 760, maxWidth: 815, letterSpacing: -4, lineHeight: .93 }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div>KRISHNENDU</div>
              <div style={{ color: "#184de3" }}>ADAK</div>
            </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 188, height: 188, flexShrink: 0, borderRadius: 29, background: "#205aff", color: "#fff" }}>
          <svg width="141" height="118" viewBox="0 0 120 100">
            <path d={visor.path} fillRule="evenodd" fill="#fff" />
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
