import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Settings as SettingsIcon } from "lucide-react";
import Header from "../common components/header.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import Footer from "../common components/footer.jsx";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";
import SettingsSecuritySection from "./components/settings/SettingsSecuritySection.jsx";
import SettingsPreferencesSection from "./components/settings/SettingsPreferencesSection.jsx";
import SettingsEstateSection from "./components/settings/SettingsEstateSection.jsx";

const THEME_KEY = "tee-theme";
const PREFS_KEY = "tee_notification_prefs";
const TWO_FA_KEY = "tee_preferred_2fa_method";
const ESTATE_KEY = "tee_estate_settings";

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

export default function Settings({ onNavigate = () => {} }) {
  const [user, setUser] = useState(() => readJson("user", {}));
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || "light");
  const [preferred2FA, setPreferred2FA] = useState(() => localStorage.getItem(TWO_FA_KEY) || "email");
  const [notifPrefs, setNotifPrefs] = useState(() => readJson(PREFS_KEY, { diseaseAlerts: true, lowStockAlerts: true, taskAlerts: true }));
  const [estateSettings, setEstateSettings] = useState(() => readJson(ESTATE_KEY, { estateName: "TEE Tea Estate", location: "Central Highlands, Sri Lanka" }));
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  const isAdmin = (user?.role || localStorage.getItem("user_role") || "").toLowerCase().includes("admin");

  useEffect(() => {
    let active = true;
    authFetch(`${API_BASE_URL}/api/auth/me`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => { if (active && data) setUser((prev) => ({ ...prev, ...data })); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const showToast = (msg) => { setError(""); setToast(msg); setTimeout(() => setToast(""), 3500); };

  const handleThemeChange = (nextTheme) => {
    setTheme(nextTheme);
    localStorage.setItem(THEME_KEY, nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
    document.documentElement.setAttribute("data-theme", nextTheme);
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
    setError(""); setToast("");
    const uid = user?.id || user?.user_id || Number(localStorage.getItem("user_id") || 0);
    if (!uid) { setError("Unable to identify current user."); return; }
    if (newPassword.length < 6) { setError("New password must be at least 6 characters."); return; }
    if (newPassword !== confirmPassword) { setError("New passwords do not match."); return; }
    setIsSavingPassword(true);
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users/${uid}/change-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ new_password: newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Unable to update password.");
      setNewPassword(""); setConfirmPassword("");
      showToast("Password changed successfully.");
    } catch (err) {
      setError(err.message || "Unable to update password.");
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <div className="flex-col" style={{ minHeight: "100vh", background: "var(--color-bg)" }}>
      <Header title="Settings" crumbs={[{ label: "Home", href: "#" }, { label: "Account" }]} onProfile={() => onNavigate("profile")} />
      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        <RoleSidebar activeItem="settings" onNavigate={onNavigate} />
        <main style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <div style={{ flex: 1, padding: "var(--space-6)", maxWidth: 960, width: "100%", margin: "0 auto" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: "var(--space-5)" }}>
              <SettingsIcon size={24} color="var(--color-primary)" />
              <div>
                <h1 className="page-title" style={{ margin: 0 }}>Settings</h1>
                <p className="text-muted" style={{ margin: 0, fontSize: "0.875rem" }}>Manage your account security, preferences, and system configuration</p>
              </div>
            </div>
            {toast && <div className="alert alert-success" style={{ marginBottom: "var(--space-4)" }}><CheckCircle2 size={18} /><span>{toast}</span></div>}
            {error && <div className="alert alert-danger" style={{ marginBottom: "var(--space-4)" }}><AlertCircle size={18} /><span>{error}</span></div>}
            <div style={{ display: "grid", gap: "var(--space-5)" }}>
              <SettingsSecuritySection user={user} preferred2FA={preferred2FA} on2FAChange={handle2FAChange} newPassword={newPassword} setNewPassword={setNewPassword} confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword} showPasswords={showPasswords} onToggleShowPasswords={() => setShowPasswords((p) => !p)} isSavingPassword={isSavingPassword} onChangePassword={handleChangePassword} />
              <SettingsPreferencesSection theme={theme} onThemeChange={handleThemeChange} notifPrefs={notifPrefs} onToggleNotif={handleToggleNotif} />
              {isAdmin && <SettingsEstateSection estateSettings={estateSettings} setEstateSettings={setEstateSettings} onSave={handleSaveEstate} />}
            </div>
          </div>
          <Footer />
        </main>
      </div>
    </div>
  );
}
