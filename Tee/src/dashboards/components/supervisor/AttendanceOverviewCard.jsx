import { Clock } from "lucide-react";

export default function AttendanceOverviewCard({ attendanceSummary, onNavigate }) {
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
          <Clock size={18} color="var(--color-primary)" />
          Attendance Overview
        </h3>
        <span className="badge-info">{attendanceSummary.attendance_percentage}% Present</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "var(--space-2)" }}>
        <div style={{ padding: "10px 8px", borderRadius: "var(--radius-sm)", background: "#ECFDF5", textAlign: "center" }}>
          <div style={{ fontSize: "var(--fs-xl)", fontWeight: 700, color: "#047857" }}>
            {attendanceSummary.present_today}
          </div>
          <div style={{ fontSize: "11px", color: "#065F46" }}>Present</div>
        </div>
        <div style={{ padding: "10px 8px", borderRadius: "var(--radius-sm)", background: "#FEF2F2", textAlign: "center" }}>
          <div style={{ fontSize: "var(--fs-xl)", fontWeight: 700, color: "#B91C1C" }}>
            {attendanceSummary.absent_today}
          </div>
          <div style={{ fontSize: "11px", color: "#991B1B" }}>Absent</div>
        </div>
        <div style={{ padding: "10px 8px", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", textAlign: "center" }}>
          <div style={{ fontSize: "var(--fs-xl)", fontWeight: 700, color: "#4B5563" }}>
            {attendanceSummary.unmarked_today}
          </div>
          <div style={{ fontSize: "11px", color: "#6B7280" }}>Unmarked</div>
        </div>
      </div>

      <div>
        <div className="flex-between" style={{ fontSize: "var(--fs-xs)", marginBottom: 6 }}>
          <span className="text-muted">Daily Check-in Progress</span>
          <span style={{ fontWeight: 600 }}>
            {attendanceSummary.present_today} / {attendanceSummary.total_workers}
          </span>
        </div>
        <div className="progress-bar" style={{ height: 8 }}>
          <div className="progress-bar-fill" style={{ width: `${attendanceSummary.attendance_percentage}%` }} />
        </div>
      </div>

      <button
        type="button"
        className="btn-ghost"
        onClick={() => onNavigate("attendance")}
        style={{ width: "100%", fontSize: "var(--fs-xs)", color: "var(--color-primary)" }}
      >
        Open Attendance Tracking →
      </button>
    </div>
  );
}
