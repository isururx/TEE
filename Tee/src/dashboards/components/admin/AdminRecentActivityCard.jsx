export default function AdminRecentActivityCard({ isLoading, recentLogs, onNavigate }) {
  return (
    <div className="card" style={{ padding: "var(--space-6)", borderRadius: "12px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-4)", gap: "12px" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: "var(--fs-lg)", fontWeight: 600 }}>Recent System Activity</h3>
          <p style={{ margin: "2px 0 0 0", fontSize: "var(--fs-xs)", color: "var(--color-text-secondary)" }}>
            Latest 6 system events
          </p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate("activityLogs")}>
          View All Logs
        </button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {isLoading ? (
          <div className="text-muted" style={{ fontSize: "var(--fs-sm)", padding: "12px 0" }}>Loading recent activity...</div>
        ) : recentLogs.length === 0 ? (
          <div className="text-muted" style={{ fontSize: "var(--fs-sm)", padding: "12px 0" }}>No recent system activity recorded.</div>
        ) : (
          recentLogs.slice(0, 6).map((log) => {
            const actionLower = (log.action || "").toLowerCase();
            const dotColor = actionLower.includes("attempt") ? "#D97706" : actionLower.includes("logout") ? "#6B7280" : "#16A34A";
            return (
              <div
                key={log.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "12px",
                  padding: "10px 14px",
                  background: "var(--color-bg)",
                  borderRadius: "10px",
                  border: "1px solid var(--color-border)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: dotColor, flexShrink: 0 }} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: "var(--fs-sm)", color: "var(--color-text-primary)" }}>{log.action}</div>
                    <div style={{ fontSize: "var(--fs-xs)", color: "var(--color-text-secondary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {log.user} · {log.role}
                    </div>
                  </div>
                </div>
                <span style={{ fontSize: "11px", color: "var(--color-text-tertiary)", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", flexShrink: 0 }}>
                  {log.time}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
