import { formatOverviewNumber } from "./overviewValidators.js";

export default function OverviewAlertsSection({ data, alerts }) {
  return (
    <div className="card" style={{ padding: "var(--space-4)", marginTop: "var(--space-3)" }}>
      <h3 style={{ margin: "0 0 var(--space-3)", fontSize: "var(--fs-md)", fontWeight: 600 }}>
        Estate Alerts & Items to Review
      </h3>
      {alerts.length === 0 ? (
        <p className="text-muted" style={{ margin: 0, fontSize: "var(--fs-sm)" }}>
          No alert conditions were identified from the available overview data for this period.
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          {alerts.map((item) => (
            <div key={item.key} style={{ padding: "var(--space-3)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)" }}>
              <div style={{ fontSize: "var(--fs-sm)", fontWeight: 600, color: "var(--color-text-primary)" }}>{item.title}</div>
              <div className="text-muted" style={{ fontSize: "var(--fs-xs)", marginTop: 4 }}>{item.detail}</div>
            </div>
          ))}
        </div>
      )}
      {data.inventory_alert_items?.length > 0 && (
        <div style={{ marginTop: "var(--space-3)" }}>
          <div className="text-muted" style={{ fontSize: "var(--fs-xs)", marginBottom: "var(--space-2)" }}>
            Stock items requiring attention · {formatOverviewNumber(data.inventory_out_of_stock_count)} out of stock · {formatOverviewNumber(data.inventory_low_stock_count)} low stock
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
            {data.inventory_alert_items.map((item) => (
              <div key={item.item_id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-3)", padding: "var(--space-2) var(--space-3)", background: "var(--color-bg)", borderRadius: "var(--radius-md)" }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "var(--fs-sm)", fontWeight: 600, color: "var(--color-text-primary)" }}>{item.name}</div>
                  <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>Minimum: {formatOverviewNumber(item.minimum_threshold)} {item.unit}</div>
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <div style={{ fontSize: "var(--fs-sm)", fontWeight: 700, color: item.severity === "critical" ? "var(--color-danger)" : "var(--color-warning, #B7791F)" }}>
                    {formatOverviewNumber(item.quantity)} {item.unit}
                  </div>
                  <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>
                    {item.severity === "critical" ? "Out of stock" : "Low stock"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {data.inventory_alerts == null && (
        <p className="text-muted" style={{ margin: "var(--space-2) 0 0", fontSize: "var(--fs-xs)" }}>
          Inventory alert details are unavailable for this role or selected block because stock records are not linked to individual blocks.
        </p>
      )}
    </div>
  );
}
