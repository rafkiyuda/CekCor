import { ImageResponse } from "next/og";

export const alt = "CekCor: cek besi kolom sebelum dicor, cukup dari foto";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const bars = [0, 1, 2, 3, 4, 5, 6];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#0e1a2b",
          color: "#fff",
          padding: 72,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                background: "#f26b1d",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 36,
                fontWeight: 800,
              }}
            >
              C
            </div>
            <div style={{ display: "flex", fontSize: 44, fontWeight: 800 }}>
              Cek<span style={{ color: "#f26b1d" }}>Cor</span>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>Cek besi kolom</div>
            <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, color: "#f26b1d" }}>
              sebelum dicor.
            </div>
            <div style={{ fontSize: 30, marginTop: 24, color: "#c4cad2" }}>
              Foto tulangan kolom, CekCor mengukur dan memberi status yang jelas.
            </div>
          </div>
        </div>
        <div style={{ display: "flex", width: 260, justifyContent: "center", alignItems: "center", position: "relative" }}>
          <div style={{ display: "flex", position: "absolute", left: 70, top: 20, width: 12, height: 446, background: "#c4cad2", borderRadius: 6 }} />
          <div style={{ display: "flex", position: "absolute", left: 178, top: 20, width: 12, height: 446, background: "#c4cad2", borderRadius: 6 }} />
          {bars.map((i) => (
            <div
              key={i}
              style={{
                display: "flex",
                position: "absolute",
                left: 56,
                top: 40 + i * 66,
                width: 148,
                height: 8,
                background: "#f26b1d",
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
