import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "CekCor: cek besi kolom sebelum dicor, cukup dari foto";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const logo = await readFile(join(process.cwd(), "public/logo-cekcor.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;
  const ties = [0, 1, 2, 3, 4, 5, 6];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#ffffff",
          padding: 72,
          fontFamily: "sans-serif",
          borderBottom: "16px solid #003d93",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={330} height={70} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, color: "#0e1a2b" }}>
              Cek besi kolom
            </div>
            <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, color: "#d30001" }}>
              sebelum dicor.
            </div>
            <div style={{ fontSize: 30, marginTop: 24, color: "#3a4a63" }}>
              Foto tulangan kolom, CekCor mengukur dan memberi status yang jelas.
            </div>
          </div>
        </div>
        <div style={{ display: "flex", width: 260, position: "relative" }}>
          <div style={{ display: "flex", position: "absolute", left: 70, top: 20, width: 12, height: 430, background: "#9aa3af", borderRadius: 6 }} />
          <div style={{ display: "flex", position: "absolute", left: 178, top: 20, width: 12, height: 430, background: "#9aa3af", borderRadius: 6 }} />
          {ties.map((i) => (
            <div
              key={i}
              style={{
                display: "flex",
                position: "absolute",
                left: 56,
                top: 40 + i * 64,
                width: 148,
                height: 8,
                background: "#0a4cb0",
                borderRadius: 4,
              }}
            />
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
