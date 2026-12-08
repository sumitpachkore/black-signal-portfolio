import { ImageResponse } from "next/og";

export const alt = "BLACK / SIGNAL® — Sumit Pachkore, AI Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#050505", color: "#F5F5F0", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, letterSpacing: 4, color: "#777777" }}>
          <span style={{ color: "#F5F5F0" }}>
            BLACK <span style={{ color: "#C5FF43", margin: "0 10px" }}>/</span> SIGNAL®
          </span>
          <span>SUMIT PACHKORE · AI ENGINEER</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 112, lineHeight: 0.9, letterSpacing: -5, fontWeight: 700 }}>
          <span>I DON&apos;T JUST USE</span>
          <span>INTELLIGENCE.</span>
          <span style={{ display: "flex" }}>
            I BUILD&nbsp;<span style={{ color: "#C5FF43" }}>IT.</span>
          </span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, letterSpacing: 3, color: "#777777", borderTop: "1px solid #333", paddingTop: 20 }}>
          <span>GENERATIVE AI · AGENTIC AI · WORKFLOW AUTOMATION</span>
          <span style={{ color: "#C5FF43" }}>THINK IN SYSTEMS.</span>
        </div>
      </div>
    ),
    size,
  );
}
