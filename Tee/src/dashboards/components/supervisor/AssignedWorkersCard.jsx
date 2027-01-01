import { Users } from "lucide-react";

export default function AssignedWorkersCard({ workers, onNavigate }) {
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
          <Users size={18} color="var(--color-primary)" />
          Worker Overview
        </h3>
        <span className="badge-info">{workers.length} Assigned</span>
      </div>

      {workers.length === 0 ? (
        <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>
          No workers are assigned to your blocks yet.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          {workers.slice(0, 5).map((w) => {
            const attBadge =
              w.attendance_status === "Present"
                ? "badge-success"
                : w.attendance_status === "Absent"
                  ? "badge-danger"
                  : "badge-warning";
            return (
              <div
                key={w.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "var(--space-2)",
                  padding: "var(--space-2) var(--space-3)",
                  background: "var(--color-bg)",
                  borderRadius: "var(--radius-sm)",
                  fontSize: "var(--fs-xs)",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, color: "var(--color-text-primary)" }}>{w.name}</div>
                  <div className="text-muted" style={{ fontSize: "11px" }}>
                    {w.block}
                    {w.check_in_time ? ` · In: ${w.check_in_time}` : ""}
                  </div>
                </div>
                <span className={attBadge} style={{ fontSize: "10px", flexShrink: 0 }}>
                  {w.attendance_status}
                </span>
              </div>
            );
          })}
        </div>
      )}

      <button
        type="button"
        className="btn-ghost"
        onClick={() => onNavigate("WorkerManagement")}
        style={{ width: "100%", fontSize: "var(--fs-xs)", color: "var(--color-primary)" }}
      >
        View All Assigned Workers →
      </button>
    </div>
  );
}
