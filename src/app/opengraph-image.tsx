import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "DEWORLD ROBLOX MUSIC — каталог музыки Roblox";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "linear-gradient(135deg, #121614 0%, #18211d 55%, #121614 100%)",
          color: "#eceeea",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 20,
              background: "#2f7a5a",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#f3f8f5",
              fontSize: 30,
              fontWeight: 700,
            }}
          >
            DW
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: 2 }}>DEWORLD</div>
            <div style={{ fontSize: 16, color: "#a3aca6", letterSpacing: 6, marginTop: 6 }}>ROBLOX MUSIC</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.05, letterSpacing: -1.5, maxWidth: 920 }}>
            Каталог музыки Roblox по жанрам
          </div>
          <div style={{ fontSize: 28, color: "#a3aca6", maxWidth: 900, lineHeight: 1.4 }}>
            Слушайте превью, копируйте ID и сохраняйте треки в избранное.
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", color: "#7fc8a3", fontSize: 24 }}>
          <span>rbmusic.de-world.net</span>
          <span style={{ color: "#a3aca6" }}>by DEWORLD</span>
        </div>
      </div>
    ),
    size,
  );
}
