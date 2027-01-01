import {
  CheckSquare,
  ClipboardList,
  Download,
  FileText,
  Plus,
  Send,
  Truck,
} from "lucide-react";
import LowStockAlertsCard from "../../../inventory/LowStockAlertsCard.jsx";
import { MOBILE_PILL_BTN_STYLE } from "./managerMobileData.js";

export default function ManagerMobileOpsCards({
  suppliers,
  assignedTasks,
  onOpenModal,
  onNavigate,
  onLowStockCountChange,
  onToast,
}) {
  return (
    <>
      <div className="card">
        <div className="flex-between" style={{ marginBottom: "var(--space-3)" }}>
          <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)", display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
            <Truck size={16} color="var(--color-primary)" />
            Manage Suppliers
          </h3>
          <span className="badge-info">{suppliers.length} Active</span>
        </div>
        <button type="button" className="btn-secondary" onClick={() => onOpenModal("manageSuppliers")} style={MOBILE_PILL_BTN_STYLE}>
          <Plus size={16} color="var(--color-primary)" />
          <span>Add / Remove Suppliers</span>
        </button>
      </div>

      <div className="card">
        <div className="flex-between" style={{ marginBottom: "var(--space-3)" }}>
          <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)", display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
            <CheckSquare size={16} color="var(--color-primary)" />
            Manage Tasks
          </h3>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          <button type="button" className="btn-secondary" onClick={() => onOpenModal("assignSupervisor")} style={MOBILE_PILL_BTN_STYLE}>
            <Send size={16} color="var(--color-primary)" />
            <span>Assign Tasks To Supervisor</span>
          </button>
          <button type="button" className="btn-secondary" onClick={() => onOpenModal("assignWorker")} style={MOBILE_PILL_BTN_STYLE}>
            <Send size={16} color="var(--color-primary)" />
            <span>Assign Tasks To workers</span>
          </button>
        </div>
      </div>

      <div className="card">
        <div className="flex-between" style={{ marginBottom: "var(--space-3)" }}>
          <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)", display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
            <FileText size={16} color="var(--color-primary)" />
            Reports
          </h3>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          {[
            ["Weekly Estate Yield Audit", "Exporting Estate Report..."],
            ["AI Disease Diagnosis Log", "Exporting AI Disease Logs..."],
          ].map(([label, msg]) => (
            <div
              key={label}
              onClick={() => onToast(msg)}
              style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "10px 12px", background: "var(--color-bg)",
                borderRadius: "var(--radius-md)", fontSize: "12px", cursor: "pointer",
              }}
            >
              <span>{label}</span>
              <Download size={14} color="var(--color-primary)" />
            </div>
          ))}
        </div>
      </div>

      <LowStockAlertsCard
        compact
        onNavigate={onNavigate}
        onCountChange={onLowStockCountChange}
        onToast={onToast}
      />

      <div className="card">
        <div className="flex-between" style={{ marginBottom: "var(--space-3)" }}>
          <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: "var(--fw-bold)", display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
            <ClipboardList size={16} color="var(--color-primary)" />
            Assigned Tasks
          </h3>
          <span className="badge-info">{assignedTasks.length} Tasks</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          {assignedTasks.map((t) => (
            <div
              key={t.id}
              style={{
                padding: "8px 10px",
                borderRadius: "var(--radius-md)",
                background: "var(--color-bg)",
                border: "1px solid var(--color-border)",
              }}
            >
              <div className="flex-between" style={{ marginBottom: 2 }}>
                <strong style={{ fontSize: "11px" }}>{t.title}</strong>
                <span className={t.priority === "High" ? "badge-danger" : "badge-info"} style={{ fontSize: "9px" }}>
                  {t.priority}
                </span>
              </div>
              <div className="text-muted" style={{ fontSize: "10px", marginBottom: 4 }}>
                Assigned: {t.assignee}
              </div>
              <div className="progress-bar" style={{ height: 4 }}>
                <div className="progress-bar-fill" style={{ width: `${t.progress}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
