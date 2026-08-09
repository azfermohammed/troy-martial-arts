import { ImageResponse } from "next/og";
import { BIZ } from "@/lib/data";

// Generated once at build time into a static PNG. `output: "export"` requires
// metadata routes to opt into static generation, same as sitemap/robots.
export const dynamic = "force-static";

export const alt =
  "Troy Martial Arts — Kukkiwon-certified Taekwondo in Troy, Michigan since 1980";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Satori (the renderer behind ImageResponse) supports a flexbox-only subset of
// CSS, so every container below sets an explicit `display: flex`.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #d7263d 0%, #7c0d1f 100%)",
          padding: "72px 80px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 84,
              height: 84,
              borderRadius: 22,
              background: "#f5b301",
              color: "#101f38",
              fontSize: 30,
              fontWeight: 800,
            }}
          >
            TMA
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginLeft: 24 }}>
            <div style={{ fontSize: 40, fontWeight: 800, color: "#ffffff" }}>
              {BIZ.name}
            </div>
            <div
              style={{
                fontSize: 21,
                color: "#f5b301",
                letterSpacing: 3,
                textTransform: "uppercase",
              }}
            >
              {`Taekwondo · Since ${BIZ.founded}`}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 76,
              fontWeight: 800,
              color: "#ffffff",
              lineHeight: 1.1,
            }}
          >
            Confident kids.
          </div>
          <div
            style={{
              fontSize: 76,
              fontWeight: 800,
              color: "#ffffff",
              lineHeight: 1.1,
            }}
          >
            Strong families.
          </div>
          <div style={{ display: "flex", marginTop: 28 }}>
            <div
              style={{
                display: "flex",
                background: "#f5b301",
                color: "#101f38",
                fontSize: 26,
                fontWeight: 800,
                padding: "14px 30px",
                borderRadius: 999,
              }}
            >
              {`${BIZ.trial.headline} · ${BIZ.trial.sub}`}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", fontSize: 24, color: "rgba(255,255,255,0.85)" }}>
            {BIZ.address}
          </div>
          <div style={{ display: "flex", fontSize: 24, color: "#f5b301", marginLeft: 24 }}>
            {BIZ.phone}
          </div>
        </div>
      </div>
    ),
    size
  );
}
