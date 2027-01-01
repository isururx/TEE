import {
  CheckSquare,
  ClipboardList,
  Clock,
  Download,
  FileText,
  Plus,
  Send,
  Truck,
  UserPlus,
  Users,
} from "lucide-react";
import LowStockAlertsCard from "../../../inventory/LowStockAlertsCard.jsx";
import { SUPERVISOR_MOBILE_PILL_STYLE } from "./supervisorMobileData.js";

export default function SupervisorMobileCards({
  workers,
  suppliers,
  assignedTasks,
  onOpenModal,
  onNavigate,
  onLowStockCountChange,
  onToast,
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
      <div className="card">
        <div className="flex-between" style={{ marginBottom: "var(--space-3)" }}>
          <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)", display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
            <Users size={16} color="var(--color-primary)" /> User Controlling
          </h3>
          <span className="badge-info">{workers.length} Workers</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", marginBottom: "var(--space-4)" }}>
          <button type="button" className="btn-secondary" onClick={() => onOpenModal("newWorker")} style={SUPERVISOR_MOBILE_PILL_STYLE}>
            <UserPlus size={16} color="var(--color-primary)" />
            <span>New Worker registration</span>
          </button>
          <button type="button" className="btn-secondary" onClick={() => onNavigate("attendance")} style={SUPERVISOR_MOBILE_PILL_STYLE}>
            <Clock size={16} color="var(--color-primary)" />
            <span>Attendance Tracking</span>
          </button>
        </div>
        <div style={{ borderTop: "1px solid var(--color-border)", paddingTop: "var(--space-2)" }}>
          <div className="text-muted" style={{ fontSize: "10px", textTransform: "uppercase", marginBottom: 6 }}>
            Active Workers List
          </div>
          {workers.map((w) => (
            <div key={w.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 8px", background: "var(--color-bg)", borderRadius: "var(--radius-sm)", marginBottom: 4, fontSize: "11px" }}>
              <div><strong>{w.name}</strong> <span className="text-muted">({w.role})</span></div>
              <span className={w.status === "Active" ? "badge-success" : "badge-warning"} style={{ fontSize: "9px" }}>{w.status}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="flex-between" style={{ marginBottom: "var(--space-3)" }}>
          <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)", display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
            <Truck size={16} color="var(--color-primary)" /> Manage Suppliers
          </h3>
          <span className="badge-info">{suppliers.length} Active</span>
        </div>
        <button type="button" className="btn-secondary" onClick={() => onOpenModal("manageSuppliers")} style={SUPERVISOR_MOBILE_PILL_STYLE}>
          <Plus size={16} color="var(--color-primary)" />
          <span>Add / Remove Suppliers</span>
        </button>
      </div>

      <div className="card">
        <div className="flex-between" style={{ marginBottom: "var(--space-3)" }}>
          <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)", display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
            <CheckSquare size={16} color="var(--color-primary)" /> Manage Tasks
          </h3>
        </div>
        <button type="button" className="btn-secondary" onClick={() => onOpenModal("assignWorker")} style={SUPERVISOR_MOBILE_PILL_STYLE}>
          <Send size={16} color="var(--color-primary)" />
          <span>Assign Tasks To workers</span>
        </button>
      </div>

      <div className="card">
        <div className="flex-between" style={{ marginBottom: "var(--space-3)" }}>
          <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)", display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
            <FileText size={16} color="var(--color-primary)" /> Reports
          </h3>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          {[
            ["Daily Field Shift & Harvest Log", "Exporting Field Shift Report..."],
            ["AI Disease Diagnosis Monthly Log", "Exporting AI Disease Logs..."],
          ].map(([label, msg]) => (
            <div key={label} onClick={() => onToast(msg)} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", background: "var(--color-bg)", borderRadius: "var(--radius-md)", fontSize: "12px", cursor: "pointer" }}>
              <span>{label}</span>
              <Download size={14} color="var(--color-primary)" />
            </div>
          ))}
        </div>
      </div>

      <LowStockAlertsCard compact onNavigate={onNavigate} onCountChange={onLowStockCountChange} onToast={onToast} />

      <div className="card">
        <div className="flex-between" style={{ marginBottom: "var(--space-3)" }}>
          <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)", display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
            <ClipboardList size={16} color="var(--color-primary)" /> Assigned Tasks
          </h3>
          <span className="badge-info">{assignedTasks.length} Tasks</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          {assignedTasks.map((t) => (
            <div key={t.id} style={{ padding: "8px 10px", borderRadius: "var(--radius-md)", background: "var(--color-bg)", border: "1px solid var(--color-border)" }}>
              <div className="flex-between" style={{ marginBottom: 2 }}>
                <strong style={{ fontSize: "11px" }}>{t.title}</strong>
                <span className={t.priority === "High" ? "badge-danger" : "badge-info"} style={{ fontSize: "9px" }}>{t.priority}</span>
              </div>
              <div className="text-muted" style={{ fontSize: "10px", marginBottom: 4 }}>Assigned: {t.assignee}</div>
              <div className="progress-bar" style={{ height: 4 }}>
                <div className="progress-bar-fill" style={{ width: `${t.progress}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
