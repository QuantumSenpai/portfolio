import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { aboutSection, heroCopy } from "@/lib/data";

export const alt = `${aboutSection.portrait.name} — ${heroCopy.headline.first} ${heroCopy.headline.second}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const postcard = await readFile(join(process.cwd(), "public/studio/social-landscape.jpg"));
  return new ImageResponse(
    <div style={{ display:"flex", alignItems:"center", width:"100%", height:"100%", gap:50, padding:55, background:"#f6f4ee", color:"#272b28", fontFamily:"sans-serif" }}>
      <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-start", width:475 }}>
        {/* eslint-disable @next/next/no-img-element -- ImageResponse renders static embedded sources. */}
        <svg viewBox="0 0 64 64" width="56" height="56">
          <rect x="2" y="2" width="60" height="60" rx="13" fill="#f4eddd" />
          <path d="M10 43C20 39 26 20 33 11c3-4 7-2 5 3-5 11-15 17-15 21s9 15 17 10l12-9" fill="none" stroke="#2e4234" strokeWidth="5" strokeLinecap="round" />
          <circle cx="49" cy="21" r="3" fill="#b45133" />
        </svg>
        <div style={{ display:"flex", flexDirection:"column", fontSize:48, letterSpacing:-2.4, lineHeight:1.06, margin:"21px 0 20px" }}>
          <div>{heroCopy.headline.first}</div><div>{heroCopy.headline.second}</div>
        </div>
        <p style={{ fontSize:23, color:"#365744", margin:0 }}>{aboutSection.portrait.name}</p>
      </div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"center", width:565, height:420, padding:10, border:"1px solid #d5d8ce", background:"#fffdf8" }}>
        <img alt="" src={`data:image/jpeg;base64,${postcard.toString("base64")}`} width="540" height="385" style={{ objectFit:"cover" }} />
        {/* eslint-enable @next/next/no-img-element */}
      </div>
    </div>,
    size,
  );
}
