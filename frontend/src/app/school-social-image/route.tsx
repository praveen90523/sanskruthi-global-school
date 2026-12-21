import { ImageResponse } from "next/og";
import { school } from "@/config/site";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 88, background: "#03053F", color: "#fff", borderBottom: "22px solid #00A0A4" }}>
      <div style={{ display: "flex", width: 130, height: 12, background: "#FDCF30", marginBottom: 34 }} />
      <div style={{ fontSize: 76, fontWeight: 700 }}>{school.name}</div>
      <div style={{ fontSize: 37, color: "#EEF7FA", marginTop: 22 }}>CBSE school in Visakhapatnam</div>
    </div>,
    { width: 1200, height: 630 },
  );
}
