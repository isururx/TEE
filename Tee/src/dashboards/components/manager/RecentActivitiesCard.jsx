import { Activity } from "lucide-react";
import { formatShortTime } from "../common/dashboardFormatters.js";

export default function RecentActivitiesCard({ activities, onNavigate }) {
  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
      <div className="flex-between">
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
          <Activity size={18} color="var(--color-primary)" />
          Recent Activities
        </h3>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => onNavigate("activityLogs")}
          style={{ fontSize: "var(--fs-xs)", color: "var(--color-primary)", padding: "2px 6px" }}
        >
          View All Logs →
        </button>
      </div>

      {!activities || activities.length === 0 ? (
        <div
          className="text-muted"
          style={{
            fontSize: "var(--fs-xs)",
            padding: "var(--space-4)",
            background: "var(--color-bg)",
            borderRadius: "var(--radius-md)",
          }}
        >
          No estate activities recorded in the selected date range.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          {activities.slice(0, 6).map((act) => (
            <div
              key={act.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "var(--space-3)",
                padding: "var(--space-3)",
                background: "var(--color-bg)",
                borderRadius: "var(--radius-sm)",
                fontSize: "var(--fs-xs)",
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 600, color: "var(--color-text-primary)" }}>{act.action}</div>
                <div className="text-muted" style={{ fontSize: "11px", marginTop: 2 }}>
                  {act.actor || "System"}
                  {act.block_id ? ` · Block ${act.block_id}` : ""}
                  {act.details ? ` — ${act.details}` : ""}
                </div>
              </div>
              <span className="text-muted" style={{ fontSize: "10px", whiteSpace: "nowrap", flexShrink: 0 }}>
                {formatShortTime(act.timestamp)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
