import { Users } from "lucide-react";

export default function WorkerAttendanceCard({
  attendancePct,
  presentToday,
  absentToday,
  workers,
  onNavigate,
}) {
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
          Worker & Attendance
        </h3>
        <span className="badge-info">{attendancePct}% Today</span>
      </div>

      <div
        style={{
          padding: "var(--space-3)",
          background: "var(--color-bg)",
          borderRadius: "var(--radius-md)",
          border: "1px solid var(--color-border)",
        }}
      >
        <div className="flex-between" style={{ fontSize: "var(--fs-xs)", marginBottom: 6 }}>
          <span style={{ fontWeight: 600, color: "#059669" }}>Present: {presentToday}</span>
          <span style={{ fontWeight: 600, color: "#6B7280" }}>Absent: {absentToday}</span>
        </div>
        <div className="progress-bar" style={{ height: 8 }}>
          <div className="progress-bar-fill" style={{ width: `${attendancePct}%` }} />
        </div>
      </div>

      <div>
        <div className="section-title" style={{ fontSize: "11px", textTransform: "uppercase", marginBottom: "var(--space-2)" }}>
          Active Personnel Preview
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          {workers.length === 0 ? (
            <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>No workers registered yet.</div>
          ) : (
            workers.slice(0, 4).map((w) => (
              <div
                key={w.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "var(--space-2) var(--space-3)",
                  background: "var(--color-bg)",
                  borderRadius: "var(--radius-sm)",
                  fontSize: "var(--fs-xs)",
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, color: "var(--color-text-primary)" }}>{w.name}</div>
                  <div className="text-muted">{w.role} · {w.block}</div>
                </div>
                <span className={w.status === "Active" ? "badge-success" : "badge-warning"} style={{ fontSize: "10px" }}>
                  {w.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      <div style={{ display: "flex", gap: "var(--space-2)", marginTop: "auto" }}>
        <button type="button" className="btn-ghost" onClick={() => onNavigate("WorkerManagement")} style={{ flex: 1, fontSize: "var(--fs-xs)", color: "var(--color-primary)" }}>
          All Workers →
        </button>
        <button type="button" className="btn-ghost" onClick={() => onNavigate("attendance")} style={{ flex: 1, fontSize: "var(--fs-xs)", color: "var(--color-primary)" }}>
          Attendance →
        </button>
      </div>
    </div>
  );
}
