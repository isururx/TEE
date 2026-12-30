import { Camera, ClipboardList, Clock, Leaf, ShieldCheck, User } from "lucide-react";

export default function WorkerHeroBanner({ workerInfo, activeTaskCount, onNavigate, onOpenTasks }) {
  const shortcuts = [
    { id: "scan", label: "AI Disease Scan", icon: Camera, color: "var(--color-primary)", badge: "AI Ready", action: () => onNavigate("detection") },
    { id: "tasks", label: "My Assigned Tasks", icon: ClipboardList, color: "#D97706", badge: `${activeTaskCount} Active`, action: onOpenTasks },
    { id: "profile", label: "My Profile", icon: User, color: "#2563EB", badge: "Account", action: () => onNavigate("profile") },
  ];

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
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Leaf size={18} color="var(--color-primary)" />
            <h1 style={{ fontSize: "var(--fs-lg)", fontWeight: "var(--fw-bold)", color: "#111827", margin: 0 }}>
              Worker Dashboard
            </h1>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("profile")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              padding: "4px 10px",
              borderRadius: 14,
              border: "1px solid var(--color-primary)",
              background: "rgba(46, 125, 50, 0.08)",
              color: "var(--color-primary)",
              fontSize: "11px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            <User size={13} />
            <span>My Profile</span>
          </button>
        </div>
        <p style={{ fontSize: "var(--fs-xs)", color: "#374151", margin: "0 0 10px 0" }}>
          Ayubowan, <strong>{workerInfo.name || "Worker"}</strong> ({workerInfo.workerId || "ID unavailable"}) • {workerInfo.assignedBlock || "Block not assigned"}
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <span className="status-chip" style={{ fontSize: "10px", background: "#FFF", color: "var(--color-primary)", fontWeight: 600 }}>
            <ShieldCheck size={12} color="var(--color-primary)" /> {workerInfo.status || "Attendance unavailable"}{workerInfo.clockInTime ? ` (In at ${workerInfo.clockInTime})` : ""}
          </span>
          <span className="status-chip" style={{ fontSize: "10px", background: "#FFF", color: "#111827" }}>
            <Clock size={12} /> Shift: {workerInfo.shiftTime || "Not available"}
          </span>
        </div>
      </div>

      <div style={{ marginBottom: "var(--space-5)" }}>
        <div className="flex-between" style={{ marginBottom: "var(--space-2)" }}>
          <h2 style={{ fontSize: "var(--fs-md)", fontWeight: "var(--fw-semibold)", margin: 0 }}>Shortcuts At Glance</h2>
          <span className="text-muted" style={{ fontSize: "11px" }}>Quick Actions</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "var(--space-3)" }}>
          {shortcuts.map((sc) => {
            const IconComp = sc.icon;
            return (
              <div
                key={sc.id}
                onClick={sc.action}
                className="card"
                style={{ padding: "var(--space-3)", display: "flex", alignItems: "center", gap: "var(--space-3)", cursor: "pointer", position: "relative" }}
              >
                <div style={{ width: 40, height: 40, borderRadius: "var(--radius-md)", background: "var(--color-hover-green)", display: "flex", alignItems: "center", justifyContent: "center", color: sc.color, flexShrink: 0 }}>
                  <IconComp size={20} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: "var(--fs-xs)", fontWeight: "var(--fw-semibold)", color: "var(--color-text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {sc.label}
                  </div>
                  <span className="badge-info" style={{ fontSize: "9px", padding: "1px 4px" }}>{sc.badge}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
