import { ImageResponse } from "next/og";

export const alt = "Meet Lilly, a private mental wellness companion for chat, journaling, and mood tracking";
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
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
          background: "linear-gradient(135deg, #f8fbf7 0%, #ffffff 54%, #fff5f8 100%)",
          color: "#24392a",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ position: "absolute", width: 500, height: 500, borderRadius: 250, right: -100, top: -180, background: "rgba(204, 132, 157, 0.12)" }} />
        <div style={{ position: "absolute", width: 400, height: 400, borderRadius: 200, left: -120, bottom: -180, background: "rgba(130, 173, 137, 0.14)" }} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", padding: "64px 100px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, color: "#8c4560", fontFamily: "Arial, sans-serif", fontSize: 22, fontWeight: 600, letterSpacing: 3, textTransform: "uppercase" }}>
            <span style={{ width: 9, height: 9, borderRadius: 5, background: "#84a987" }} />A private space to check in
          </div>
          <div style={{ marginTop: 24, fontSize: 104, fontWeight: 600, letterSpacing: -4, color: "#923c5b" }}>Meet Lilly</div>
          <div style={{ marginTop: 18, maxWidth: 850, fontFamily: "Arial, sans-serif", fontSize: 30, lineHeight: 1.45, color: "#435348" }}>
            Empathetic chat, personal journaling, and mood tracking in one gentle space.
          </div>
          <div style={{ display: "flex", gap: 18, marginTop: 34, fontFamily: "Arial, sans-serif", fontSize: 20, color: "#55765b" }}>
            <span>Chat</span><span>·</span><span>Journal</span><span>·</span><span>Moodboard</span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
