import { Camera, CheckSquare, Home, Settings } from "lucide-react";

const baseBtnStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 2,
  background: "none",
  border: "none",
  fontSize: "10px",
};

export default function ManagerMobileBottomNav({
  activeMobileTab,
  onSelectDashboard,
  onNavigateDetection,
  onOpenTasks,
  onOpenSettings,
}) {
  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        height: 60,
        background: "#FFFFFF",
        borderTop: "1px solid var(--color-border)",
        display: "flex",
        justifyContent: "space-around",
        alignItems: "center",
        zIndex: 900,
        boxShadow: "0 -2px 10px rgba(0,0,0,0.05)",
      }}
    >
      <button
        type="button"
        onClick={onSelectDashboard}
        style={{
          ...baseBtnStyle,
          color: activeMobileTab === "dashboard" ? "var(--color-primary)" : "var(--color-text-secondary)",
          fontWeight: activeMobileTab === "dashboard" ? "var(--fw-semibold)" : "normal",
        }}
      >
        <Home size={20} />
        <span>Dashboard</span>
      </button>

      <button type="button" onClick={onNavigateDetection} style={{ ...baseBtnStyle, color: "var(--color-text-secondary)" }}>
        <Camera size={20} />
        <span>Detect AI</span>
      </button>

      <button type="button" onClick={onOpenTasks} style={{ ...baseBtnStyle, color: "var(--color-text-secondary)" }}>
        <CheckSquare size={20} />
        <span>Tasks</span>
      </button>

      <button type="button" onClick={onOpenSettings} style={{ ...baseBtnStyle, color: "var(--color-text-secondary)" }}>
        <Settings size={20} />
        <span>Settings</span>
      </button>
    </div>
  );
}
