import { Clock, RotateCcw, UserPlus, Users } from "lucide-react";
import { MOBILE_PILL_BTN_STYLE } from "./managerMobileData.js";

export default function ManagerMobileUsersCard({ workers, onOpenModal, onNavigate }) {
  return (
    <div className="card">
      <div className="flex-between" style={{ marginBottom: "var(--space-3)" }}>
        <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)", display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
          <Users size={16} color="var(--color-primary)" />
          User Controlling
        </h3>
        <span className="badge-info">{workers.length} Workers</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", marginBottom: "var(--space-4)" }}>
        <button type="button" className="btn-secondary" onClick={() => onOpenModal("newWorker")} style={MOBILE_PILL_BTN_STYLE}>
          <UserPlus size={16} color="var(--color-primary)" />
          <span>New Worker registration</span>
        </button>

        <button type="button" className="btn-secondary" onClick={() => onNavigate("attendance")} style={MOBILE_PILL_BTN_STYLE}>
          <Clock size={16} color="var(--color-primary)" />
          <span>Attendance Tracking</span>
        </button>

        <button type="button" className="btn-secondary" onClick={() => onOpenModal("clearHistory")} style={MOBILE_PILL_BTN_STYLE}>
          <RotateCcw size={16} color="var(--color-danger)" />
          <span>Clear Disease history of a block</span>
        </button>
      </div>

      <div style={{ borderTop: "1px solid var(--color-border)", paddingTop: "var(--space-2)" }}>
        <div className="text-muted" style={{ fontSize: "10px", textTransform: "uppercase", marginBottom: 6 }}>
          Active Workers List
        </div>
        {workers.map((w) => (
          <div
            key={w.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "6px 8px",
              background: "var(--color-bg)",
              borderRadius: "var(--radius-sm)",
              marginBottom: 4,
              fontSize: "11px",
            }}
          >
            <div>
              <strong>{w.name}</strong> <span className="text-muted">({w.role})</span>
            </div>
            <span className={w.status === "Active" ? "badge-success" : "badge-warning"} style={{ fontSize: "9px" }}>
              {w.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
