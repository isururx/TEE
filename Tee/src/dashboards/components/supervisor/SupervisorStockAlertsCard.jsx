import { AlertTriangle, CheckCircle2, Download } from "lucide-react";

export default function SupervisorStockAlertsCard({
  inventoryAlerts,
  exportingReport,
  onExportShiftLog,
}) {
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
          <AlertTriangle size={18} color="#D97706" />
          Inventory Alerts
        </h3>
        <div style={{ display: "flex", gap: "var(--space-2)" }}>
          <span className="badge-danger" style={{ fontSize: "10px" }}>
            {inventoryAlerts.out_of_stock_count} Out
          </span>
          <span className="badge-warning" style={{ fontSize: "10px" }}>
            {inventoryAlerts.low_stock_count} Low
          </span>
        </div>
      </div>

      {inventoryAlerts.items.length === 0 ? (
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
          <span>All required field supplies are sufficiently stocked.</span>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          {inventoryAlerts.items.slice(0, 5).map((item) => {
            const isCritical = item.severity === "Critical";
            return (
              <div
                key={item.id}
                style={{
                  padding: "var(--space-3)",
                  borderRadius: "var(--radius-md)",
                  background: isCritical ? "#FEF2F2" : "#FFFBEB",
                  border: `1px solid ${isCritical ? "#FECACA" : "#FDE68A"}`,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "var(--space-3)",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <div style={{ fontSize: "var(--fs-xs)", fontWeight: 600, color: "#111827" }}>
                    {item.name}
                  </div>
                  <div className="text-muted" style={{ fontSize: "11px", marginTop: 2 }}>
                    {item.category} · Current: {item.quantity} {item.unit} (Min: {item.min_threshold} {item.unit})
                  </div>
                </div>
                <span className={isCritical ? "badge-danger" : "badge-warning"} style={{ fontSize: "10px" }}>
                  {item.severity}
                </span>
              </div>
            );
          })}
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
          Notify your Estate Manager to reorder critical supplies.
        </span>
        <button
          type="button"
          className="btn-secondary"
          disabled={exportingReport !== null}
          onClick={onExportShiftLog}
          style={{ fontSize: "11px", padding: "5px 10px" }}
        >
          <Download size={12} />
          <span>{exportingReport === "yield" ? "Exporting..." : "Shift Log PDF"}</span>
        </button>
      </div>
    </div>
  );
}
