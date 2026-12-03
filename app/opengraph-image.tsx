import { ImageResponse } from "next/og";
import { aboutSection, heroCopy } from "@/lib/data";

export const alt = `${aboutSection.portrait.name} — ${heroCopy.headline.first} ${heroCopy.headline.second}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "80px",
          background: "#07090D",
          color: "#F0F3F7",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 26, color: "#91BCDF" }}>
          <svg viewBox="0 0 64 64" width="32" height="32" style={{marginRight:16}}><path fill="#C3DDF0" d="M12 51 47 9 56 5 54 15 21 57 12 59zM9 40l9-11 9 7-7 9zM31 44l8-10 12 17-10 4z"/></svg>
          Through the Threshold
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              display: "flex",
              fontSize: 72,
              fontWeight: 500,
              letterSpacing: "-0.03em",
              lineHeight: 1,
            }}
          >
            {heroCopy.headline.first} {heroCopy.headline.second}
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "#A3ADBC" }}>
            {heroCopy.subcopy}
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 30, fontWeight: 700 }}>
          {aboutSection.portrait.name}
        </div>
      </div>
    ),
    { ...size }
  );
}
