import { ClipboardList } from "lucide-react";

export default function SupervisorTaskCard({ taskSummary, assignedTasks, onAssign, onNavigate }) {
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
          <ClipboardList size={18} color="var(--color-primary)" />
          Task Overview
        </h3>
        <button
          type="button"
          className="btn-outline"
          onClick={onAssign}
          style={{ fontSize: "11px", padding: "3px 10px" }}
        >
          + Assign
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "var(--space-2)" }}>
        <div style={{ padding: "8px 6px", borderRadius: "var(--radius-sm)", background: "#FFFBEB", textAlign: "center" }}>
          <div style={{ fontSize: "var(--fs-lg)", fontWeight: 700, color: "#B45309" }}>{taskSummary.pending}</div>
          <div style={{ fontSize: "11px", color: "#92400E" }}>Pending</div>
        </div>
        <div style={{ padding: "8px 6px", borderRadius: "var(--radius-sm)", background: "#ECFDF5", textAlign: "center" }}>
          <div style={{ fontSize: "var(--fs-lg)", fontWeight: 700, color: "#047857" }}>{taskSummary.completed}</div>
          <div style={{ fontSize: "11px", color: "#065F46" }}>Completed</div>
        </div>
        <div style={{ padding: "8px 6px", borderRadius: "var(--radius-sm)", background: taskSummary.overdue > 0 ? "#FEF2F2" : "var(--color-bg)", textAlign: "center" }}>
          <div style={{ fontSize: "var(--fs-lg)", fontWeight: 700, color: taskSummary.overdue > 0 ? "#B91C1C" : "#4B5563" }}>
            {taskSummary.overdue}
          </div>
          <div style={{ fontSize: "11px", color: taskSummary.overdue > 0 ? "#991B1B" : "#6B7280" }}>Overdue</div>
        </div>
      </div>

      {assignedTasks.length === 0 ? (
        <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>
          No tasks scheduled for your blocks yet.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          {assignedTasks.slice(0, 4).map((t) => (
            <div
              key={t.id}
              style={{
                padding: "var(--space-3)",
                borderRadius: "var(--radius-md)",
                background: t.is_overdue ? "#FEF2F2" : "var(--color-bg)",
                border: `1px solid ${t.is_overdue ? "#FECACA" : "var(--color-border)"}`,
              }}
            >
              <div className="flex-between" style={{ marginBottom: 4, gap: 8 }}>
                <span style={{ fontWeight: 600, fontSize: "var(--fs-xs)", color: "var(--color-text-primary)" }}>
                  {t.title}
                </span>
                <span
                  className={t.is_overdue || t.priority === "High" || t.priority === "Critical" ? "badge-danger" : "badge-info"}
                  style={{ fontSize: "10px", flexShrink: 0 }}
                >
                  {t.is_overdue ? "Overdue" : t.priority}
                </span>
              </div>
              <div className="text-muted" style={{ fontSize: "11px", marginBottom: 6 }}>
                {t.block} · {t.assignee} · {t.status}
              </div>
              <div className="progress-bar" style={{ height: 5 }}>
                <div className="progress-bar-fill" style={{ width: `${t.progress}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        className="btn-ghost"
        onClick={() => onNavigate("TaskManagement")}
        style={{ width: "100%", fontSize: "var(--fs-xs)", color: "var(--color-primary)" }}
      >
        Open Task Management →
      </button>
    </div>
  );
}
