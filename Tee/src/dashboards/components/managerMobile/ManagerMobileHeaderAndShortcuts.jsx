import { Calendar, ShieldCheck } from "lucide-react";

export default function ManagerMobileHeaderAndShortcuts({ username, shortcuts, onNavigate }) {
  return (
    <>
      <div
        className="card"
        style={{
          marginBottom: "var(--space-4)",
          padding: "var(--space-4)",
          background: "linear-gradient(135deg, #EDF7ED 0%, #D8EED9 100%)",
          border: "1px solid #BFE0C1",
        }}
      >
        <div className="flex-between" style={{ marginBottom: 6 }}>
          <h1 style={{ fontSize: "var(--fs-lg)", fontWeight: "var(--fw-bold)", color: "#111827", margin: 0 }}>
            Manager Dashboard
          </h1>
          <span className="badge-info" style={{ fontSize: "10px" }}>Mobile Edition</span>
        </div>
        <p style={{ fontSize: "var(--fs-xs)", fontWeight: "var(--fw-medium)", color: "#1B5E20", margin: "0 0 10px 0" }}>
          Welcome, {username}!
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <span className="status-chip" style={{ fontSize: "10px", background: "#FFF", color: "#111827" }}>
            <ShieldCheck size={12} color="var(--color-primary)" /> System Optimal
          </span>
          <span className="status-chip" style={{ fontSize: "10px", background: "#FFF", color: "#111827" }}>
            <Calendar size={12} color="#374151" /> Today
          </span>
        </div>
      </div>

      <div style={{ marginBottom: "var(--space-5)" }}>
        <div className="flex-between" style={{ marginBottom: "var(--space-2)" }}>
          <h2 style={{ fontSize: "var(--fs-md)", fontWeight: "var(--fw-semibold)", margin: 0 }}>
            Shortcuts At Glance
          </h2>
          <span className="text-muted" style={{ fontSize: "11px" }}>Quick Access</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "var(--space-3)" }}>
          {shortcuts.map((sc) => {
            const IconComp = sc.icon;
            return (
              <div
                key={sc.id}
                onClick={() => onNavigate(sc.id)}
                className="card"
                style={{
                  padding: "var(--space-3)",
                  display: "flex",
                  alignItems: "center",
                  gap: "var(--space-3)",
                  cursor: "pointer",
                  position: "relative",
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: "var(--radius-md)",
                    background: "var(--color-hover-green)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: sc.color,
                    flexShrink: 0,
                  }}
                >
                  <IconComp size={20} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: "var(--fs-xs)",
                      fontWeight: "var(--fw-semibold)",
                      color: "var(--color-text-primary)",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {sc.label}
                  </div>
                  {sc.badge && (
                    <span className="badge-info" style={{ fontSize: "9px", padding: "1px 4px" }}>
                      {sc.badge}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
