import { ImageResponse } from "next/og";

export const alt = "EM AI Tools, a directory of AI tools for emergency managers with a free HSEEP AAR builder";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f3f0e8",
          color: "#1b1916",
          padding: "72px",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 3 }}>EM AI TOOLS</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 64, lineHeight: 1.05, fontWeight: 650 }}>
            AI tools and prompts for emergency management
          </div>
          <div style={{ display: "flex", fontSize: 28, marginTop: 28 }}>
            Includes a browser-only HSEEP after-action report builder.
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 24 }}>emaitools.com</div>
      </div>
    ),
    { ...size },
  );
}
