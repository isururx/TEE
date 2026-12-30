import React, { useState, useEffect } from "react";
import { Bell, Search, ChevronDown, User, Settings, LogOut, Menu, Leaf } from "lucide-react";
import { API_BASE_URL, getAuthHeaders, clearStoredAuthSession } from "../services/authFetch.js";

const THEME_KEY = "tee-theme";
const AUTH_LOCAL_KEYS = [
  "user",
  "user_id",
  "user_role",
  "role",
  "token",
  "access_token",
  "refresh_token",
  "verification_email",
  "auth_masked_email",
  "auth_masked_phone",
  "login_challenge_id",
  "selected_user_id",
];

function toInitials(name) {
  return (
    (name || "U")
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .substring(0, 2)
      .toUpperCase() || "U"
  );
}

function getStoredUser() {
  if (typeof window === "undefined") {
    return { name: "User", role: "Staff", initials: "U" };
  }
  try {
    const raw =
      localStorage.getItem("user") ||
      sessionStorage.getItem("tee-user") ||
      sessionStorage.getItem("tee-worker");
    if (raw) {
      const parsed = JSON.parse(raw);
      const name = parsed.full_name || parsed.name || [parsed.first_name, parsed.last_name].filter(Boolean).join(" ") || parsed.display_name || parsed.username || "User";
      const role =
        parsed.role ||
        parsed.user_role ||
        parsed.designation ||
        localStorage.getItem("user_role") ||
        "Staff";
      return {
        name,
        email: parsed.email || "",
        role,
        initials: parsed.initials || toInitials(name),
        profile_image: parsed.profile_image || null,
      };
    }
  } catch {
    // ignore invalid JSON in storage
  }
  const directRole = localStorage.getItem("user_role") || localStorage.getItem("role") || "Staff";
  return { name: "User", email: "", role: directRole, initials: "U", profile_image: null };
}

export function clearAuthSession() {
  clearStoredAuthSession();
}

function applyTheme(theme) {
  const root = document.documentElement;
  const isDark = theme === "dark";
  root.classList.toggle("dark", isDark);
  root.setAttribute("data-theme", theme);
}

/**
 * Header
 * Reusable top bar for the TEE app.
 * Uses theme.css classes: .breadcrumbs, .input-search, .btn-icon,
 * .avatar, .dropdown-menu, .dropdown-item, .badge-danger
 *
 * Props:
 *  - title: current page title shown as the breadcrumb trail's last item
 *  - crumbs: array of { label, href } for the trail before `title`
 *  - user: { name, role, initials }
 *  - notificationCount: number shown on the bell badge
 *  - onSearch: (value: string) => void
 *  - onLogout: () => void
 */
export default function Header({
  title = "Dashboard",
  crumbs = [{ label: "Home", href: "#" }],
  user = null,
  notificationCount = 3,
  onSearch = () => {},
  onProfile = null,
  onLogout = null,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [storedUser, setStoredUser] = useState(getStoredUser);
  const [theme, setTheme] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved) return saved;
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return "light";
  });

  useEffect(() => {
    applyTheme(theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    const syncUser = () => setStoredUser(getStoredUser());
    window.addEventListener("storage", syncUser);
    window.addEventListener("tee-user-updated", syncUser);
    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("tee-user-updated", syncUser);
    };
  }, []);

  // Prefer the authenticated user saved after login; component-level defaults
  // must not overwrite the real user's name or role.
  const activeUser =
    storedUser.name && storedUser.name !== "User"
      ? storedUser
      : user && user.name
        ? {
            name: user.name,
            email: user.email || storedUser.email || "",
            role: user.role || storedUser.role,
            initials: user.initials || toInitials(user.name),
            profile_image: user.profile_image || storedUser.profile_image || null,
          }
        : storedUser;

  const handleLogout = async () => {
    setMenuOpen(false);
    try {
      await fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
    } catch {
      // Proceed with local session cleanup even if network call fails
    }
    clearAuthSession();
    window.dispatchEvent(new CustomEvent("tee-auth-changed", { detail: { user: null } }));
    if (typeof onLogout === "function") {
      onLogout();
    } else {
      window.dispatchEvent(new CustomEvent("tee-navigate", { detail: "login" }));
    }
  };

  const toggleTheme = () => setTheme((current) => (current === "dark" ? "light" : "dark"));

  return (
    <header
      className="flex-between app-header"
      style={{
        height: "var(--topbar-height)",
        padding: "0 var(--space-6)",
        background: "var(--color-card)",
        borderBottom: "1px solid var(--color-border)",
        position: "sticky",
        top: 0,
        zIndex: "var(--z-sticky)",
        gap: "var(--space-3)",
      }}
    >
      {/* Left: mobile/sidebar menu button + brand */}
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", minWidth: 0, flex: 1 }}>
        <button
          type="button"
          className="btn-icon mobile-menu-btn"
          aria-label="Toggle navigation menu"
          onClick={() => window.dispatchEvent(new CustomEvent("tee-toggle-sidebar"))}
        >
          <Menu size={20} />
        </button>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            fontWeight: 700,
            fontSize: "1.05rem",
            color: "var(--color-dark-green)",
            whiteSpace: "nowrap",
          }}
        >
          <Leaf size={20} color="var(--color-primary)" style={{ flexShrink: 0 }} />
          <span>
            {(() => {
              const r = (activeUser.role || "").toLowerCase();
              if (r.includes("admin")) return "TEE Admin";
              if (r.includes("supervisor")) return "TEE Supervisor";
              if (r.includes("worker") || r.includes("field")) return "TEE Worker";
              if (r.includes("manager")) return "TEE Manager";
              return "TEE";
            })()}
          </span>
        </div>
      </div>

      {/* Right: search, notifications, avatar */}
      <div className="flex-center gap-sm" style={{ flexShrink: 0 }}>
        <div className="input-search header-search">
          <Search size={16} />
          <input
            placeholder="Search..."
            onChange={(e) => onSearch(e.target.value)}
          />
        </div>

        <div style={{ position: "relative" }}>
          <button
            type="button"
            className="btn-icon"
            aria-label="Notifications"
            onClick={() => setNotifOpen((v) => !v)}
          >
            <Bell size={18} />
          </button>
          {notificationCount > 0 && (
            <span
              className="badge-danger"
              style={{
                position: "absolute",
                top: -2,
                right: -2,
                padding: "0 5px",
                fontSize: "10px",
                lineHeight: "16px",
                minWidth: 16,
                textAlign: "center",
              }}
            >
              {notificationCount}
            </span>
          )}

          {notifOpen && (
            <div
              className="dropdown-menu"
              style={{ position: "absolute", right: 0, top: 36, width: 280 }}
            >
              <div className="notification-item unread">
                New disease report on Sector A03
              </div>
              <div className="notification-item">
                Task assigned: Harvest inspection
              </div>
              <div className="notification-item">
                Supplier delivery confirmed
              </div>
              <div
                style={{
                  borderTop: "1px solid var(--color-border)",
                  marginTop: "var(--space-2)",
                  paddingTop: "var(--space-2)",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    window.dispatchEvent(new CustomEvent("tee-navigate", { detail: "notifications" }));
                  }}
                  style={{
                    width: "100%",
                    background: "transparent",
                    border: "none",
                    padding: "6px 8px",
                    borderRadius: "var(--radius-sm)",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    color: "var(--color-primary)",
                    textAlign: "center",
                    cursor: "pointer",
                  }}
                >
                  View all notifications
                </button>
              </div>
            </div>
          )}
        </div>

        <div style={{ position: "relative" }}>
          <div
            role="button"
            tabIndex={0}
            className="flex-center gap-xs"
            style={{ cursor: "pointer" }}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <div className="avatar avatar-md" style={{ overflow: "hidden", flexShrink: 0 }}>
              {activeUser.profile_image ? (
                <img
                  src={
                    activeUser.profile_image.startsWith("http")
                      ? activeUser.profile_image
                      : `${API_BASE_URL}${activeUser.profile_image}`
                  }
                  alt={activeUser.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                activeUser.initials
              )}
            </div>
            <div
              className="header-user-meta"
              style={{
                display: "flex",
                flexDirection: "column",
                lineHeight: 1.2,
                textAlign: "left",
                maxWidth: 180,
              }}
            >
              <span
                style={{
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  color: "var(--color-text-primary)",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {activeUser.name}
              </span>
              <span
                style={{
                  fontSize: "0.68rem",
                  fontWeight: 600,
                  color: "var(--color-primary)",
                  textTransform: "capitalize",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {activeUser.role}
              </span>
            </div>
            <ChevronDown size={16} color="var(--color-text-secondary)" />
          </div>

          {menuOpen && (
            <div
              className="dropdown-menu"
              style={{ position: "absolute", right: 0, top: 44, width: 200 }}
            >
              <div
                className="dropdown-item"
                onClick={() => {
                  setMenuOpen(false);
                  if (onProfile) {
                    onProfile();
                  } else {
                    window.dispatchEvent(new CustomEvent("tee-navigate", { detail: "profile" }));
                  }
                }}
              >
                <User size={15} /> Profile
              </div>
              <div
                className="dropdown-item"
                onClick={() => {
                  setMenuOpen(false);
                  window.dispatchEvent(new CustomEvent("tee-navigate", { detail: "settings" }));
                }}
              >
                <Settings size={15} /> Settings
              </div>
              <div className="dropdown-item" onClick={handleLogout}>
                <LogOut size={15} /> Logout
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
