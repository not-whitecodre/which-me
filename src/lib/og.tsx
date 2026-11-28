/** The picture that shows when the link is shared on WhatsApp, X, LinkedIn and so on. It never says which design is which. */
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_ALT = "Which Me? A 30-second hiring test, then a developer portfolio. A live Flagsmith A/B test.";

const ink = "#14130f";

export function OgCard() {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#efeee8", padding: 56, color: ink }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", position: "relative", width: 84, height: 84, background: ink, borderRadius: 20 }}>
            <div style={{ position: "absolute", left: 11, top: 11, width: 28, height: 62, background: "#f5efe3", borderRadius: 8 }} />
            <div style={{ position: "absolute", left: 45, top: 11, width: 28, height: 62, background: "#c8ff3d", borderRadius: 8 }} />
            <div style={{ position: "absolute", left: 26, top: 26, width: 32, height: 32, background: "#ff5a36", border: `4px solid ${ink}`, borderRadius: 32, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 700 }}>?</div>
          </div>
          <div style={{ display: "flex", marginLeft: 22, fontSize: 40, fontWeight: 700 }}>Which Me?</div>
        </div>
        <div style={{ display: "flex", padding: "12px 26px", border: `3px solid ${ink}`, borderRadius: 40, background: "#ff5a36", fontSize: 30, fontWeight: 700 }}>30 seconds</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 92, fontWeight: 700, lineHeight: 1.02, letterSpacing: -2 }}>What kind of hiring manager are you?</div>
        <div style={{ display: "flex", marginTop: 26, fontSize: 36, color: "#5d5a50", lineHeight: 1.25 }}>
          Take the test, then judge a developer&apos;s portfolio. You are part of a live experiment.
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 28 }}>
        <div style={{ display: "flex" }}>Live A/B test built with Flagsmith</div>
        <div style={{ display: "flex", fontWeight: 700 }}>which-me.vercel.app</div>
      </div>
    </div>
  );
}
