import { Camera, Sparkles, Upload } from "lucide-react";

export default function WorkerDiseaseScannerCard({ onLaunchScanner, onQuickUpload }) {
  return (
    <div
      className="card"
      style={{
        background: "linear-gradient(135deg, #1B5E20 0%, #2E7D32 60%, #388E3C 100%)",
        color: "#FFFFFF",
        padding: "var(--space-4)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            background: "rgba(255, 255, 255, 0.2)",
            padding: "2px 8px",
            borderRadius: "12px",
            fontSize: "10px",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.04em",
          }}
        >
          <Sparkles size={12} />
          <span>AI Tea Leaf Scanner</span>
        </div>
        <span style={{ fontSize: "10px", opacity: 0.9 }}>Real-Time AI</span>
      </div>
      <h3 style={{ fontSize: "var(--fs-md)", fontWeight: "var(--fw-bold)", margin: "4px 0 6px", color: "#FFF" }}>
        Scan & Detect Tea Bush Diseases
      </h3>
      <p style={{ margin: "0 0 14px 0", fontSize: "11px", opacity: 0.92, lineHeight: 1.4 }}>
        Spot abnormal spots or fungal blister bubbles? Take a live photo or upload from phone. The AI diagnoses Blister Blight, Grey Blight, or Black Rot in seconds.
      </p>
      <div style={{ display: "flex", gap: "var(--space-2)" }}>
        <button
          type="button"
          onClick={onLaunchScanner}
          style={{
            flex: 1,
            background: "#FFFFFF",
            color: "var(--color-primary)",
            border: "none",
            padding: "10px 12px",
            borderRadius: "var(--radius-md)",
            fontWeight: "var(--fw-bold)",
            fontSize: "12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            cursor: "pointer",
            boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
          }}
        >
          <Camera size={16} />
          <span>Launch Scanner</span>
        </button>
        <button
          type="button"
          onClick={onQuickUpload}
          style={{
            background: "rgba(255, 255, 255, 0.2)",
            color: "#FFFFFF",
            border: "1px solid rgba(255, 255, 255, 0.4)",
            padding: "10px 14px",
            borderRadius: "var(--radius-md)",
            fontWeight: "var(--fw-semibold)",
            fontSize: "12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            cursor: "pointer",
          }}
        >
          <Upload size={15} />
          <span>Snap / Upload</span>
        </button>
      </div>
      <div style={{ marginTop: 10, display: "flex", gap: 4, flexWrap: "wrap", fontSize: "9px" }}>
        <span style={{ background: "rgba(255,255,255,0.2)", padding: "1px 6px", borderRadius: 8 }}>🍃 Healthy Leaf</span>
        <span style={{ background: "rgba(255,255,255,0.2)", padding: "1px 6px", borderRadius: 8 }}>🔴 Blister Blight</span>
        <span style={{ background: "rgba(255,255,255,0.2)", padding: "1px 6px", borderRadius: 8 }}>⚪ Grey Blight</span>
      </div>
    </div>
  );
}
