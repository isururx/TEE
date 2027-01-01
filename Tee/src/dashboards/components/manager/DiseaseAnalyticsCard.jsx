import { Bug } from "lucide-react";

export default function DiseaseAnalyticsCard({ diseaseTrends, affectedBlocks, onNavigate }) {
  const maxDiseaseFreq = Math.max(1, ...diseaseTrends.map((d) => Number(d.frequency) || 0));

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
          Disease Analytics
        </h3>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => onNavigate("blockHealth")}
          style={{ fontSize: "var(--fs-xs)", color: "var(--color-primary)", padding: "2px 6px" }}
        >
          Block Health →
        </button>
      </div>

      <div>
        <div className="section-title" style={{ fontSize: "11px", textTransform: "uppercase", marginBottom: "var(--space-2)" }}>
          Disease Trends (Selected Period)
        </div>
        {diseaseTrends.length === 0 ? (
          <div
            className="text-muted"
            style={{
              fontSize: "var(--fs-xs)",
              padding: "var(--space-4)",
              background: "var(--color-bg)",
              borderRadius: "var(--radius-md)",
            }}
          >
            No disease outbreaks recorded in this date range.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
            {diseaseTrends.map((item) => {
              const pct = Math.round(((Number(item.frequency) || 0) / maxDiseaseFreq) * 100);
              return (
                <div key={item.disease_name}>
                  <div className="flex-between" style={{ fontSize: "var(--fs-xs)", marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, color: "var(--color-text-primary)" }}>{item.disease_name}</span>
                    <span className="text-muted">
                      {item.frequency} cases · {item.affected_blocks ?? 0} block(s)
                    </span>
                  </div>
                  <div className="progress-bar" style={{ height: 7 }}>
                    <div className="progress-bar-fill" style={{ width: `${pct}%`, background: "#DC2626" }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div style={{ marginTop: "auto", paddingTop: "var(--space-2)" }}>
        <div className="section-title" style={{ fontSize: "11px", textTransform: "uppercase", marginBottom: "var(--space-2)" }}>
          Affected Blocks
        </div>
        {affectedBlocks.length === 0 ? (
          <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>
            All plantation blocks are clear of active disease detections in this period.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
            {affectedBlocks.map((blk) => (
              <div
                key={blk.block_id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "8px 12px",
                  background: "#FEF2F2",
                  border: "1px solid #FECACA",
                  borderRadius: "var(--radius-sm)",
                  fontSize: "var(--fs-xs)",
                }}
              >
                <div>
                  <strong style={{ color: "#111827" }}>{blk.block_name}</strong>
                  {blk.topDisease && (
                    <span className="text-muted" style={{ marginLeft: 8 }}>· {blk.topDisease}</span>
                  )}
                </div>
                <span className="badge-danger" style={{ fontSize: "10px" }}>
                  {blk.diseasedCount} alert{blk.diseasedCount > 1 ? "s" : ""}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
