import React, { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  Shield,
  Lock,
  Bell,
  Moon,
  Sun,
  Building2,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import Header from "../common components/header.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import Footer from "../common components/footer.jsx";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";

const THEME_KEY = "tee_theme";
const PREFS_KEY = "tee_notification_prefs";
const TWO_FA_KEY = "tee_preferred_2fa_method";
const ESTATE_KEY = "tee_estate_settings";

function readStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function Settings({ onNavigate = () => {} }) {
  const [user, setUser] = useState(readStoredUser);
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || "light");
  const [preferred2FA, setPreferred2FA] = useState(() => localStorage.getItem(TWO_FA_KEY) || "email");
  const [notifPrefs, setNotifPrefs] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
      return {
        diseaseAlerts: saved.diseaseAlerts ?? true,
        lowStockAlerts: saved.lowStockAlerts ?? true,
        taskAlerts: saved.taskAlerts ?? true,
      };
    } catch {
      return { diseaseAlerts: true, lowStockAlerts: true, taskAlerts: true };
    }
  });
  const [estateSettings, setEstateSettings] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(ESTATE_KEY) || "{}");
      return {
        estateName: saved.estateName || "TEE Tea Estate",
        location: saved.location || "Central Highlands, Sri Lanka",
      };
    } catch {
      return { estateName: "TEE Tea Estate", location: "Central Highlands, Sri Lanka" };
    }
  });

  // Password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  const isAdmin = (user?.role || localStorage.getItem("user_role") || "").toLowerCase().includes("admin");

  useEffect(() => {
    const loadMe = async () => {
      try {
        const res = await authFetch(`${API_BASE_URL}/api/auth/me`);
        if (res.ok) {
          const data = await res.json();
          setUser((prev) => ({ ...prev, ...data }));
        }
      } catch {
        // fallback to stored user
      }
    };
    loadMe();
  }, []);

  const showToast = (msg) => {
    setError("");
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const handleThemeChange = (nextTheme) => {
    setTheme(nextTheme);
    localStorage.setItem(THEME_KEY, nextTheme);
    const root = document.documentElement;
    root.classList.toggle("dark", nextTheme === "dark");
    root.setAttribute("data-theme", nextTheme);
    showToast(`Theme updated to ${nextTheme === "dark" ? "Dark" : "Light"} mode.`);
  };

  const handle2FAChange = (method) => {
    setPreferred2FA(method);
    localStorage.setItem(TWO_FA_KEY, method);
    showToast(`Default 2FA method set to ${method.toUpperCase()}.`);
  };

  const handleToggleNotif = (key) => {
    setNotifPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      return next;
    });
    showToast("Notification preferences updated.");
  };

  const handleSaveEstate = (e) => {
    e.preventDefault();
    localStorage.setItem(ESTATE_KEY, JSON.stringify(estateSettings));
    showToast("Estate settings saved.");
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError("");
    setToast("");

    const uid = user?.id || user?.user_id || Number(localStorage.getItem("user_id") || 0);
    if (!uid) {
      setError("Unable to identify current user.");
      return;
    }
    if (!currentPassword) {
      setError("Current password is required.");
      return;
    }
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    setIsSavingPassword(true);
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users/${uid}/change-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || "Unable to update password.");
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showToast("Password changed successfully.");
    } catch (err) {
      setError(err.message || "Unable to update password.");
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <div className="flex-col" style={{ minHeight: "100vh", background: "var(--color-bg)" }}>
      <Header
        title="Settings"
        crumbs={[{ label: "Home", href: "#" }, { label: "Account" }]}
        onProfile={() => onNavigate("profile")}
      />

      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        <RoleSidebar activeItem="settings" onNavigate={onNavigate} />

        <main style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <div style={{ flex: 1, padding: "var(--space-6)", maxWidth: 960, width: "100%", margin: "0 auto" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: "var(--space-5)" }}>
              <SettingsIcon size={24} color="var(--color-primary)" />
              <div>
                <h1 className="page-title" style={{ margin: 0 }}>Settings</h1>
                <p className="text-muted" style={{ margin: 0, fontSize: "0.875rem" }}>
                  Manage your account security, preferences, and system configuration
                </p>
              </div>
            </div>

            {toast && (
              <div className="alert alert-success" style={{ marginBottom: "var(--space-4)" }}>
                <CheckCircle2 size={18} />
                <span>{toast}</span>
              </div>
            )}
            {error && (
              <div className="alert alert-danger" style={{ marginBottom: "var(--space-4)" }}>
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <div style={{ display: "grid", gap: "var(--space-5)" }}>
              {/* 1. Account & Security */}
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

                {/* Default 2FA Method */}
                <div style={{ marginBottom: "var(--space-5)" }}>
                  <div style={{ fontWeight: 600, fontSize: "0.9rem", marginBottom: 8 }}>
                    Default 2FA Verification Method
                  </div>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    {["email", "sms"].map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => handle2FAChange(method)}
                        className={preferred2FA === method ? "btn-primary" : "btn-secondary"}
                        style={{ padding: "8px 16px", fontSize: "0.85rem" }}
                      >
                        {method === "email" ? "Email OTP" : "SMS OTP"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Change Password */}
                <form onSubmit={handleChangePassword}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 600, fontSize: "0.9rem" }}>
                      <Lock size={15} /> Change Password
                    </div>
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ padding: "4px 10px", fontSize: "0.75rem", display: "inline-flex", alignItems: "center", gap: 4 }}
                      onClick={() => setShowPasswords((p) => !p)}
                    >
                      {showPasswords ? <EyeOff size={13} /> : <Eye size={13} />}
                      {showPasswords ? "Hide" : "Show"}
                    </button>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "var(--space-3)" }}>
                    <input
                      type={showPasswords ? "text" : "password"}
                      className="input-primary"
                      placeholder="Current password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                    />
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

              {/* 2. Appearance & Notifications */}
              <section className="card" style={{ padding: "var(--space-5)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "var(--space-4)" }}>
                  <Bell size={18} color="var(--color-primary)" />
                  <h2 className="section-title" style={{ margin: 0 }}>Appearance & Notifications</h2>
                </div>

                <div style={{ marginBottom: "var(--space-4)" }}>
                  <div style={{ fontWeight: 600, fontSize: "0.9rem", marginBottom: 8 }}>Theme</div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button
                      type="button"
                      onClick={() => handleThemeChange("light")}
                      className={theme === "light" ? "btn-primary" : "btn-secondary"}
                      style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
                    >
                      <Sun size={15} /> Light Mode
                    </button>
                    <button
                      type="button"
                      onClick={() => handleThemeChange("dark")}
                      className={theme === "dark" ? "btn-primary" : "btn-secondary"}
                      style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
                    >
                      <Moon size={15} /> Dark Mode
                    </button>
                  </div>
                </div>

                <div style={{ display: "grid", gap: 10 }}>
                  {[
                    { key: "diseaseAlerts", label: "Disease detection alerts" },
                    { key: "lowStockAlerts", label: "Low-stock inventory warnings" },
                    { key: "taskAlerts", label: "Task assignment notifications" },
                  ].map((item) => (
                    <label
                      key={item.key}
                      style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: "0.9rem" }}
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(notifPrefs[item.key])}
                        onChange={() => handleToggleNotif(item.key)}
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              </section>

              {/* 3. Estate & System Settings (Admin Only) */}
              {isAdmin && (
                <section className="card" style={{ padding: "var(--space-5)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "var(--space-4)" }}>
                    <Building2 size={18} color="var(--color-primary)" />
                    <h2 className="section-title" style={{ margin: 0 }}>Estate & System Settings (Admin)</h2>
                  </div>

                  <form onSubmit={handleSaveEstate}>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "var(--space-3)" }}>
                      <div>
                        <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, marginBottom: 4 }}>
                          Estate Name
                        </label>
                        <input
                          type="text"
                          className="input-primary"
                          value={estateSettings.estateName}
                          onChange={(e) => setEstateSettings((p) => ({ ...p, estateName: e.target.value }))}
                        />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, marginBottom: 4 }}>
                          Estate Location
                        </label>
                        <input
                          type="text"
                          className="input-primary"
                          value={estateSettings.location}
                          onChange={(e) => setEstateSettings((p) => ({ ...p, location: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div
                      style={{
                        marginTop: "var(--space-4)",
                        padding: "var(--space-3)",
                        borderRadius: "var(--radius-md)",
                        background: "var(--color-bg)",
                        fontSize: "0.82rem",
                      }}
                    >
                      <strong>Security Policy:</strong> JWT Session Expiry: 60 mins &nbsp;|&nbsp; 2FA OTP Expiry: 5 mins &nbsp;|&nbsp; User Deletion: Soft Deactivate Only
                    </div>

                    <div style={{ marginTop: 12, display: "flex", justifyContent: "flex-end" }}>
                      <button type="submit" className="btn-primary">Save Estate Settings</button>
                    </div>
                  </form>
                </section>
              )}
            </div>
          </div>
          <Footer />
        </main>
      </div>
    </div>
  );
}
