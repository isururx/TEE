import { Camera, ClipboardList, Home, User } from "lucide-react";

export default function WorkerBottomNav({ activeTab, onHome, onDetect, onTasks, onProfile }) {
  const baseBtn = { display: "flex", flexDirection: "column", alignItems: "center", gap: 2, background: "none", border: "none", fontSize: "10px", cursor: "pointer" };

  return (
    <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, height: 60, background: "#FFFFFF", borderTop: "1px solid var(--color-border)", display: "flex", justifyContent: "space-around", alignItems: "center", zIndex: 900, boxShadow: "0 -2px 10px rgba(0,0,0,0.05)" }}>
      <button type="button" onClick={onHome} style={{ ...baseBtn, color: activeTab === "dashboard" ? "var(--color-primary)" : "var(--color-text-secondary)", fontWeight: activeTab === "dashboard" ? "var(--fw-semibold)" : "normal" }}>
        <Home size={20} /><span>Dashboard</span>
      </button>
      <button type="button" onClick={onDetect} style={{ ...baseBtn, color: "var(--color-primary)", fontWeight: "var(--fw-semibold)" }}>
        <div style={{ width: 34, height: 34, borderRadius: "50%", background: "var(--color-primary)", color: "#FFF", display: "flex", alignItems: "center", justifyContent: "center", marginTop: -10, boxShadow: "0 2px 8px rgba(46, 125, 50, 0.4)" }}>
          <Camera size={18} />
        </div>
        <span>Detect AI</span>
      </button>
      <button type="button" onClick={onTasks} style={{ ...baseBtn, color: activeTab === "tasks" ? "var(--color-primary)" : "var(--color-text-secondary)", fontWeight: activeTab === "tasks" ? "var(--fw-semibold)" : "normal" }}>
        <ClipboardList size={20} /><span>My Tasks</span>
      </button>
      <button type="button" onClick={onProfile} style={{ ...baseBtn, color: "var(--color-text-secondary)" }}>
        <User size={19} /><span>Profile</span>
      </button>
    </div>
  );
}
