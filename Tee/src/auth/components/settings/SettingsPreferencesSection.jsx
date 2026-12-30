import { Bell, Moon, Sun } from "lucide-react";

const NOTIF_ITEMS = [
  { key: "diseaseAlerts", label: "Disease detection alerts" },
  { key: "lowStockAlerts", label: "Low-stock inventory warnings" },
  { key: "taskAlerts", label: "Task assignment notifications" },
];

export default function SettingsPreferencesSection({ theme, onThemeChange, notifPrefs, onToggleNotif }) {
  return (
    <section className="card" style={{ padding: "var(--space-5)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "var(--space-4)" }}>
        <Bell size={18} color="var(--color-primary)" />
        <h2 className="section-title" style={{ margin: 0 }}>Appearance & Notifications</h2>
      </div>

      <div style={{ marginBottom: "var(--space-4)" }}>
        <div style={{ fontWeight: 600, fontSize: "0.9rem", marginBottom: 8 }}>Theme</div>
        <div style={{ display: "flex", gap: 10 }}>
          <button type="button" onClick={() => onThemeChange("light")} className={theme === "light" ? "btn-primary" : "btn-secondary"} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <Sun size={15} /> Light Mode
          </button>
          <button type="button" onClick={() => onThemeChange("dark")} className={theme === "dark" ? "btn-primary" : "btn-secondary"} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <Moon size={15} /> Dark Mode
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        {NOTIF_ITEMS.map((item) => (
          <label key={item.key} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: "0.9rem" }}>
            <input type="checkbox" checked={Boolean(notifPrefs[item.key])} onChange={() => onToggleNotif(item.key)} />
            <span>{item.label}</span>
          </label>
        ))}
      </div>
    </section>
  );
}
