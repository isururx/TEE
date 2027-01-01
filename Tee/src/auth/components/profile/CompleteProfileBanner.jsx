import { Leaf, LogOut } from "lucide-react";

export default function CompleteProfileBanner({ role, onLogout }) {
  return (
    <div
      style={{
        background: "linear-gradient(135deg, #1B5E20 0%, #2E7D32 100%)",
        padding: "24px 28px",
        color: "#FFFFFF",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: 16,
      }}
    >
      <div>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Leaf size={18} color="#FFFFFF" />
          </div>
          <span style={{ fontWeight: 700, fontSize: "0.9rem", letterSpacing: "0.03em" }}>TEE ESTATE SYSTEM</span>
        </div>
        <h1 style={{ margin: 0, fontSize: "1.45rem", fontWeight: 700 }}>Complete Your Profile</h1>
        <p style={{ margin: "6px 0 0", fontSize: "0.875rem", opacity: 0.9 }}>
          Please provide your mandatory details for the <strong>{role}</strong> role before entering your dashboard.
        </p>
      </div>

      <button
        type="button"
        onClick={onLogout}
        style={{
          background: "rgba(255,255,255,0.16)",
          color: "#FFFFFF",
          border: "1px solid rgba(255,255,255,0.28)",
          borderRadius: 8,
          padding: "6px 12px",
          fontSize: "0.8rem",
          fontWeight: 600,
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          flexShrink: 0,
        }}
      >
        <LogOut size={14} /> Logout
      </button>
    </div>
  );
}
