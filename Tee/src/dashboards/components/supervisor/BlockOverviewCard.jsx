import { Map as MapIcon } from "lucide-react";

export default function BlockOverviewCard({ assignedBlocks, onNavigate }) {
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
          <MapIcon size={18} color="var(--color-primary)" />
          Block Overview
        </h3>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => onNavigate("BlockManagement")}
          style={{ fontSize: "var(--fs-xs)", color: "var(--color-primary)", padding: "2px 6px" }}
        >
          View Blocks →
        </button>
      </div>

      {assignedBlocks.length === 0 ? (
        <div
          className="text-muted"
          style={{
            fontSize: "var(--fs-xs)",
            padding: "var(--space-4)",
            background: "var(--color-bg)",
            borderRadius: "var(--radius-md)",
          }}
        >
          No plantation blocks are currently assigned to your account.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
          {assignedBlocks.map((blk) => {
            const badgeClass =
              blk.health_status === "Attention Needed"
                ? "badge-danger"
                : blk.health_status === "Low Coverage"
                  ? "badge-warning"
                  : "badge-success";
            return (
              <div
                key={blk.id}
                style={{
                  padding: "var(--space-3) var(--space-4)",
                  background: "var(--color-bg)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "var(--radius-md)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "var(--space-3)",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <div style={{ fontSize: "var(--fs-sm)", fontWeight: 600, color: "var(--color-text-primary)" }}>
                    {blk.label}
                    <span className="text-muted" style={{ fontSize: "var(--fs-xs)", fontWeight: 400, marginLeft: 8 }}>
                      {blk.tea_variety}
                    </span>
                  </div>
                  <div className="text-muted" style={{ fontSize: "11px", marginTop: 3 }}>
                    {Number(blk.area || 0).toFixed(1)} ha · {blk.worker_count} worker{blk.worker_count === 1 ? "" : "s"} · {blk.disease_alert_count} alert{blk.disease_alert_count === 1 ? "" : "s"}
                  </div>
                </div>
                <span className={badgeClass} style={{ fontSize: "10px", flexShrink: 0 }}>
                  {blk.health_status}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
