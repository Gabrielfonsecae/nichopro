import { ImageResponse } from "next/og";

export const alt = "NichoPro — Sua foto. Design nível agência.";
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
          justifyContent: "center",
          padding: "72px",
          backgroundColor: "#170b24",
          color: "#fff7ea",
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 54, fontWeight: 900 }}>
          <span>Nicho</span>
          <span style={{ color: "#ff7a1a" }}>Pro</span>
        </div>
        <div
          style={{
            marginTop: 36,
            fontSize: 84,
            fontWeight: 900,
            lineHeight: 1.05,
            letterSpacing: -2,
          }}
        >
          Sua foto. Design nível agência.
        </div>
        <div style={{ marginTop: 32, fontSize: 34, color: "#d8cbe8" }}>
          630 prompts prontos por nicho · novos comandos toda semana
        </div>
        <div
          style={{
            marginTop: 48,
            display: "flex",
            alignSelf: "flex-start",
            borderRadius: 999,
            padding: "14px 28px",
            backgroundColor: "#ff7a1a",
            color: "#2a1400",
            fontSize: 28,
            fontWeight: 900,
          }}
        >
          nichopro.com.br
        </div>
      </div>
    ),
    size,
  );
}
