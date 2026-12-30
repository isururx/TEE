import { useMemo } from "react";
import { Bug, CheckCircle2 } from "lucide-react";
import { formatShortTime } from "../common/dashboardFormatters.js";

export default function DiseaseAlertsCard({ diseaseAlerts, onNavigate }) {
  const summaryBars = useMemo(() => {
    const counts = new Map();
    diseaseAlerts.forEach((det) => {
      const name = det.disease_name || "Unknown Disease";
      counts.set(name, (counts.get(name) || 0) + 1);
    });
    return [...counts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);
  }, [diseaseAlerts]);

  const maxCount = Math.max(1, ...summaryBars.map((d) => d.count));

  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
      <div className="flex-between" style={{ flexWrap: "wrap", gap: 8 }}>
        <h3
          style={{
            fontSize: "var(--fs-md)",
            fontWeight: "var(--fw-semibold)",
            color: "var(--color-text-primary)",
            display: "flex",
            alignItems: "center",
            gap: "var(--space-2)",
            margin: 0,
          }}
        >
          <Bug size={18} color="#B91C1C" />
          Disease Alerts
        </h3>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => onNavigate("detection")}
          style={{ fontSize: "var(--fs-xs)", color: "var(--color-primary)", padding: "2px 6px" }}
        >
          Scan Leaf →
        </button>
      </div>

      {diseaseAlerts.length === 0 ? (
        <div
          style={{
            padding: "var(--space-4)",
            borderRadius: "var(--radius-md)",
            background: "#ECFDF5",
            border: "1px solid #A7F3D0",
            display: "flex",
            alignItems: "center",
            gap: "var(--space-2)",
            fontSize: "var(--fs-xs)",
            color: "#065F46",
          }}
        >
          <CheckCircle2 size={16} />
          <span>No disease detections reported in your assigned blocks for this period.</span>
        </div>
      ) : (
        <>
          <div
            style={{
              padding: "var(--space-3)",
              borderRadius: "var(--radius-md)",
              background: "var(--color-bg)",
              border: "1px solid var(--color-border)",
              display: "flex",
              flexDirection: "column",
              gap: "var(--space-2)",
            }}
          >
            <div className="section-title" style={{ fontSize: "10px", textTransform: "uppercase", margin: 0 }}>
              Disease Breakdown (My Blocks)
            </div>
            {summaryBars.map((item) => (
              <div key={item.name}>
                <div className="flex-between" style={{ fontSize: "11px", marginBottom: 3 }}>
                  <span style={{ fontWeight: 600, color: "var(--color-text-primary)" }}>{item.name}</span>
                  <span className="text-muted">
                    {item.count} case{item.count > 1 ? "s" : ""}
                  </span>
                </div>
                <div className="progress-bar" style={{ height: 6 }}>
                  <div
                    className="progress-bar-fill"
                    style={{ width: `${Math.round((item.count / maxCount) * 100)}%`, background: "#DC2626" }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
            {diseaseAlerts.slice(0, 4).map((det) => (
              <div
                key={det.id}
                style={{
                  padding: "var(--space-3)",
                  borderRadius: "var(--radius-md)",
                  background: "#FEF2F2",
                  border: "1px solid #FECACA",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "var(--space-3)",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <div style={{ fontSize: "var(--fs-xs)", fontWeight: 600, color: "#111827" }}>
                    {det.disease_name}
                    <span className="badge-info" style={{ fontSize: "10px", marginLeft: 8 }}>
                      {det.block_label}
                    </span>
                  </div>
                  <div className="text-muted" style={{ fontSize: "11px", marginTop: 2 }}>
                    Confidence: {Math.round(det.confidence_score <= 1 ? det.confidence_score * 100 : det.confidence_score)}% · {formatShortTime(det.timestamp)}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => onNavigate("blockHealth")}
                  style={{ fontSize: "10px", padding: "3px 8px", background: "#FFFFFF" }}
                >
                  Inspect
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
