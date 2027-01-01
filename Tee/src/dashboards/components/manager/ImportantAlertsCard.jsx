import { AlertTriangle, Bell, CheckCircle2, Download } from "lucide-react";

export default function ImportantAlertsCard({
  notifications,
  suppliersCount,
  exportingReport,
  onExportBlockHealth,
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
          <Bell size={18} color="var(--color-primary)" />
          Important Alerts & Notifications
        </h3>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => onNavigate("notifications")}
          style={{ fontSize: "var(--fs-xs)", color: "var(--color-primary)", padding: "2px 6px" }}
        >
          View All →
        </button>
      </div>

      {notifications.length === 0 ? (
        <div
          style={{
            padding: "var(--space-4)",
            borderRadius: "var(--radius-md)",
            background: "#ECFDF5",
            border: "1px solid #A7F3D0",
            display: "flex",
            alignItems: "center",
            gap: "var(--space-2)",
            fontSize: "var(--fs-xs)",
            color: "#065F46",
          }}
        >
          <CheckCircle2 size={16} />
          <span>All estate operations, stock levels, and tasks are healthy.</span>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
          {notifications.map((notif) => (
            <div
              key={notif.id}
              style={{
                padding: "var(--space-3)",
                borderRadius: "var(--radius-md)",
                background: notif.severity === "danger" ? "#FEF2F2" : "#FFFBEB",
                border: `1px solid ${notif.severity === "danger" ? "#FECACA" : "#FDE68A"}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "var(--space-3)",
                flexWrap: "wrap",
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: "var(--space-2)", flex: "1 1 200px" }}>
                <AlertTriangle
                  size={16}
                  color={notif.severity === "danger" ? "#DC2626" : "#D97706"}
                  style={{ marginTop: 2, flexShrink: 0 }}
                />
                <div>
                  <div style={{ fontSize: "var(--fs-xs)", fontWeight: 600, color: "#111827" }}>{notif.title}</div>
                  <div className="text-muted" style={{ fontSize: "11px", marginTop: 2 }}>{notif.detail}</div>
                </div>
              </div>
              <button
                type="button"
                className="btn-outline"
                onClick={() => onNavigate(notif.target)}
                style={{ fontSize: "11px", padding: "4px 10px", background: "#FFFFFF" }}
              >
                {notif.actionLabel}
              </button>
            </div>
          ))}
        </div>
      )}

      <div
        style={{
          marginTop: "auto",
          paddingTop: "var(--space-2)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <span className="text-muted" style={{ fontSize: "11px" }}>
          Active suppliers: {suppliersCount}
        </span>
        <div style={{ display: "flex", gap: "var(--space-2)" }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onNavigate("suppliers")}
            style={{ fontSize: "11px", padding: "5px 10px" }}
          >
            Suppliers
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={onExportBlockHealth}
            disabled={exportingReport !== null}
            style={{ fontSize: "11px", padding: "5px 10px" }}
          >
            <Download size={12} />
            <span>{exportingReport === "block_health" ? "Exporting..." : "Block Health PDF"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
