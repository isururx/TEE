export default function AdminPendingUsersCard({ isLoading, pendingUsers, onNavigate }) {
  return (
    <div className="card" style={{ padding: "var(--space-5)", borderRadius: "12px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", gap: "12px", flexWrap: "wrap" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: "var(--fs-lg)", fontWeight: 600 }}>New Pending Users</h3>
          <p style={{ margin: "2px 0 0 0", fontSize: "var(--fs-xs)", color: "var(--color-text-secondary)" }}>
            Accounts awaiting administrator approval
          </p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate("users")}>
          Manage Approvals
        </button>
      </div>
      {isLoading ? (
        <div className="text-muted" style={{ fontSize: "var(--fs-sm)", padding: "6px 0" }}>Loading pending users...</div>
      ) : pendingUsers.length === 0 ? (
        <div className="text-muted" style={{ fontSize: "var(--fs-sm)", padding: "6px 0" }}>No pending user registrations at the moment.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {pendingUsers.slice(0, 4).map((user) => (
            <div
              key={user.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "10px",
                padding: "10px 12px",
                background: "var(--color-bg)",
                borderRadius: "10px",
                border: "1px solid var(--color-border)",
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <span style={{ fontWeight: 600, fontSize: "var(--fs-sm)", color: "var(--color-text-primary)" }}>
                    {user.full_name || user.name}
                  </span>
                  <span style={{ fontSize: "11px", fontWeight: 600, padding: "2px 8px", borderRadius: "999px", background: "#FEF3C7", color: "#92400E" }}>
                    {user.role}
                  </span>
                </div>
                <div style={{ fontSize: "var(--fs-xs)", color: "var(--color-text-secondary)", marginTop: "2px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  @{user.name} · {user.email}
                </div>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate("users")} style={{ flexShrink: 0 }}>
                Review
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
