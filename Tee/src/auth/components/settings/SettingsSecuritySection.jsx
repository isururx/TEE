import { Eye, EyeOff, Lock, Shield } from "lucide-react";

export default function SettingsSecuritySection({
  user,
  preferred2FA,
  on2FAChange,
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword,
  showPasswords,
  onToggleShowPasswords,
  isSavingPassword,
  onChangePassword,
}) {
  return (
    <section className="card" style={{ padding: "var(--space-5)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "var(--space-4)" }}>
        <Shield size={18} color="var(--color-primary)" />
        <h2 className="section-title" style={{ margin: 0 }}>Account & Security</h2>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "var(--space-3)",
          padding: "var(--space-3)",
          borderRadius: "var(--radius-md)",
          background: "var(--color-bg)",
          marginBottom: "var(--space-4)",
        }}
      >
        <div>
          <div className="text-muted" style={{ fontSize: "0.75rem" }}>Username</div>
          <div style={{ fontWeight: 600 }}>{user?.name || "—"}</div>
        </div>
        <div>
          <div className="text-muted" style={{ fontSize: "0.75rem" }}>Email</div>
          <div style={{ fontWeight: 600 }}>{user?.email || "—"}</div>
        </div>
        <div>
          <div className="text-muted" style={{ fontSize: "0.75rem" }}>Role</div>
          <div style={{ fontWeight: 600 }}>{user?.role || "—"}</div>
        </div>
        <div>
          <div className="text-muted" style={{ fontSize: "0.75rem" }}>Status</div>
          <span className="badge badge-success" style={{ textTransform: "capitalize" }}>
            {user?.status || "active"}
          </span>
        </div>
      </div>

      <div style={{ marginBottom: "var(--space-5)" }}>
        <div style={{ fontWeight: 600, fontSize: "0.9rem", marginBottom: 8 }}>Default 2FA Verification Method</div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {["email", "sms"].map((method) => (
            <button
              key={method}
              type="button"
              onClick={() => on2FAChange(method)}
              className={preferred2FA === method ? "btn-primary" : "btn-secondary"}
              style={{ padding: "8px 16px", fontSize: "0.85rem" }}
            >
              {method === "email" ? "Email OTP" : "SMS OTP"}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={onChangePassword}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 600, fontSize: "0.9rem" }}>
            <Lock size={15} /> Change Password
          </div>
          <button
            type="button"
            className="btn-secondary"
            style={{ padding: "4px 10px", fontSize: "0.75rem", display: "inline-flex", alignItems: "center", gap: 4 }}
            onClick={onToggleShowPasswords}
          >
            {showPasswords ? <EyeOff size={13} /> : <Eye size={13} />}
            {showPasswords ? "Hide" : "Show"}
          </button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "var(--space-3)" }}>
          <input
            type={showPasswords ? "text" : "password"}
            className="input-primary"
            placeholder="New password (min 6 chars)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <input
            type={showPasswords ? "text" : "password"}
            className="input-primary"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>
        <div style={{ marginTop: 12, display: "flex", justifyContent: "flex-end" }}>
          <button type="submit" className="btn-primary" disabled={isSavingPassword}>
            {isSavingPassword ? "Updating..." : "Update Password"}
          </button>
        </div>
      </form>
    </section>
  );
}
