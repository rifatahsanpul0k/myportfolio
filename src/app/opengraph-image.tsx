import { ImageResponse } from "next/og";
export const alt = "Rifat Pulock — An engineer. An explorer. Always curious.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        background: "#f7f8f2",
        color: "#23402e",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: "65px 80px",
        justifyContent: "space-between",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 24,
        }}
      >
        <span>rifat.pulock</span>
        <span>ENGINEERING + CURIOSITY</span>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          fontSize: 83,
          lineHeight: 1.08,
          letterSpacing: -4,
        }}
      >
        <span>An engineer. An explorer.</span>
        <span style={{ color: "#69805b" }}>Always curious.</span>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 20,
        }}
      >
        <span>Backend systems · CSE @ UIU</span>
        <span>Dhaka, Bangladesh</span>
      </div>
    </div>,
    size,
  );
}
