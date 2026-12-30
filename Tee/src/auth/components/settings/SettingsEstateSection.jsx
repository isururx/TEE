import { Building2 } from "lucide-react";

export default function SettingsEstateSection({ estateSettings, setEstateSettings, onSave }) {
  return (
    <section className="card" style={{ padding: "var(--space-5)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "var(--space-4)" }}>
        <Building2 size={18} color="var(--color-primary)" />
        <h2 className="section-title" style={{ margin: 0 }}>Estate & System Settings (Admin)</h2>
      </div>

      <form onSubmit={onSave}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "var(--space-3)" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, marginBottom: 4 }}>Estate Name</label>
            <input
              type="text"
              className="input-primary"
              value={estateSettings.estateName}
              onChange={(e) => setEstateSettings((p) => ({ ...p, estateName: e.target.value }))}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, marginBottom: 4 }}>Estate Location</label>
            <input
              type="text"
              className="input-primary"
              value={estateSettings.location}
              onChange={(e) => setEstateSettings((p) => ({ ...p, location: e.target.value }))}
            />
          </div>
        </div>

        <div style={{ marginTop: "var(--space-4)", padding: "var(--space-3)", borderRadius: "var(--radius-md)", background: "var(--color-bg)", fontSize: "0.82rem" }}>
          <strong>Security Policy:</strong> JWT Session Expiry: 60 mins &nbsp;|&nbsp; 2FA OTP Expiry: 5 mins &nbsp;|&nbsp; User Deletion: Soft Deactivate Only
        </div>

        <div style={{ marginTop: 12, display: "flex", justifyContent: "flex-end" }}>
          <button type="submit" className="btn-primary">Save Estate Settings</button>
        </div>
      </form>
    </section>
  );
}
