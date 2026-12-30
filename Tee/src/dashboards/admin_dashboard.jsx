import React, { useEffect, useState } from "react";
import Header from "../common components/header.jsx";
import Footer from "../common components/footer.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";
import { getStoredUsername } from "../services/userSession.js";
import {
  Users,
  ShieldCheck,
  Activity,
  Map,
  Package,
  TrendingUp,
  AlertTriangle,
  BarChart3,
  Calendar,
  CheckCircle2,
} from "lucide-react";

export default function AdminDashboard({ onNavigate = () => { } }) {
  const [username] = useState(getStoredUsername);
  const [toastMessage, setToastMessage] = useState("");
  const [metricsData, setMetricsData] = useState({
    active_users: "—",
    total_users: "—",
    estate_managers: "—",
    supervisors: "—",
    field_workers: "—",
    pending_approvals: "—",
    total_blocks: "—",
  });
  const [recentLogs, setRecentLogs] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadAdminDashboard() {
      setIsLoading(true);
      setLoadError("");
      try {
        const res = await authFetch(`${API_BASE_URL}/api/dashboard/admin`);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.detail || "Unable to load admin dashboard metrics.");
        }
        if (active) {
          setMetricsData({
            active_users: data.active_users ?? 0,
            total_users: data.total_users ?? 0,
            estate_managers: data.estate_managers ?? 0,
            supervisors: data.supervisors ?? 0,
            field_workers: data.field_workers ?? 0,
            pending_approvals: data.pending_approvals ?? 0,
            total_blocks: data.total_blocks ?? 0,
          });
          setRecentLogs(Array.isArray(data.recent_logs) ? data.recent_logs : []);
          setPendingUsers(Array.isArray(data.pending_users) ? data.pending_users : []);
        }
      } catch (err) {
        if (active) setLoadError(err.message);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    loadAdminDashboard();
    return () => {
      active = false;
    };
  }, []);

  const pendingCount = Number(metricsData.pending_approvals) || 0;
  const systemMetrics = [
    {
      label: "Active Users",
      value: String(metricsData.active_users),
      icon: Users,
      color: "#1B5E20",
      iconBg: "#E8F5E9",
      change: "Live DB count",
    },
    {
      label: "Total Users",
      value: String(metricsData.total_users),
      icon: CheckCircle2,
      color: "#0F766E",
      iconBg: "#CCFBF1",
      change: "All registered accounts",
    },
    {
      label: "Estate Managers",
      value: String(metricsData.estate_managers),
      icon: ShieldCheck,
      color: "#2563EB",
      iconBg: "#DBEAFE",
      change: "Active managers",
    },
    {
      label: "Supervisors",
      value: String(metricsData.supervisors),
      icon: Map,
      color: "#D97706",
      iconBg: "#FEF3C7",
      change: `${metricsData.total_blocks} plantation blocks`,
    },
    {
      label: "Field Workers",
      value: String(metricsData.field_workers),
      icon: Activity,
      color: "#16A34A",
      iconBg: "#DCFCE7",
      change: "Active field staff",
    },
    {
      label: "Pending Approvals",
      value: String(metricsData.pending_approvals),
      icon: AlertTriangle,
      color: pendingCount > 0 ? "#DC2626" : "#6B7280",
      iconBg: pendingCount > 0 ? "#FEE2E2" : "#F3F4F6",
      change: pendingCount > 0 ? "Requires admin review" : "All caught up",
      highlight: pendingCount > 0,
    },
  ];

  return (
    <div style={{ background: "var(--color-bg)", minHeight: "100vh" }}>
      <Header
        title="Admin Dashboard"
        crumbs={[{ label: "Home", href: "#" }, { label: "Admin Dashboard", href: "#" }]}
        user={{ name: "Admin", role: "Administrator", initials: "AD" }}
      />

      <div style={{ minHeight: "calc(100vh - var(--topbar-height))", display: "flex" }}>
        <RoleSidebar activeItem="dashboard" role="admin" onNavigate={onNavigate} />

        <main style={{ flex: 1, minWidth: 0, padding: "var(--space-6) var(--space-8)" }}>
          <div style={{ maxWidth: "var(--content-max-width)", margin: "0 auto" }}>
            {/* Top Banner / Title Header */}
            <div
              className="card"
              style={{
                marginBottom: "var(--space-6)",
                background: "linear-gradient(135deg, #EDF7ED 0%, #D8EED9 100%)",
                border: "1px solid #BFE0C1",
                padding: "var(--space-5) var(--space-6)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "var(--space-4)",
              }}
            >
              <div>
                <h1
                  style={{
                    fontSize: "var(--fs-2xl)",
                    fontWeight: "var(--fw-bold)",
                    color: "#111827",
                    letterSpacing: "-0.02em",
                    margin: 0,
                  }}
                >
                  Admin Dashboard
                </h1>
                <p
                  style={{
                    fontSize: "var(--fs-sm)",
                    fontWeight: "var(--fw-medium)",
                    color: "#1B5E20",
                    margin: "4px 0 0 0",
                  }}
                >
                  Welcome, {username}!
                </p>
              </div>
              <div className="flex-center gap-md" style={{ flexWrap: "wrap" }}>
                <div className="status-chip" style={{ background: "#F1F9F1", borderColor: "#C8E6C9", color: "#111827", padding: "6px 12px" }}>
                  <ShieldCheck size={14} color="var(--color-primary)" />
                  <span>System administration</span>
                </div>
                <div className="status-chip" style={{ background: "#F1F9F1", borderColor: "#C8E6C9", color: "#111827", padding: "6px 12px" }}>
                  <Calendar size={14} color="#374151" />
                  <span>{new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })}</span>
                </div>
              </div>
            </div>

            {/* Metrics Row */}
            {loadError && (
              <div className="alert alert-danger" style={{ marginBottom: "var(--space-4)" }}>
                <span>{loadError}</span>
              </div>
            )}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
                gap: "var(--space-3)",
                marginBottom: "var(--space-6)",
              }}
            >
              {systemMetrics.map((m, i) => {
                const Icon = m.icon;
                return (
                  <div
                    key={i}
                    className="card"
                    style={{
                      padding: "16px",
                      borderRadius: "12px",
                      borderTop: `3px solid ${m.color}`,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: "8px",
                      minWidth: 0,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                      <span
                        style={{
                          fontSize: "11px",
                          color: "var(--color-text-secondary)",
                          fontWeight: 600,
                          textTransform: "uppercase",
                          letterSpacing: "0.03em",
                          lineHeight: 1.25,
                        }}
                      >
                        {m.label}
                      </span>
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: "8px",
                          background: m.iconBg,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Icon size={16} color={m.color} />
                      </div>
                    </div>
                    <div
                      style={{
                        fontSize: "var(--fs-2xl)",
                        fontWeight: 700,
                        color: "var(--color-text-primary)",
                        lineHeight: 1.15,
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {m.value}
                    </div>
                    <div
                      style={{
                        fontSize: "11px",
                        fontWeight: m.highlight ? 600 : 500,
                        color: m.highlight ? "#DC2626" : "var(--color-text-secondary)",
                      }}
                    >
                      {m.change}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Recent Activity & Quick Tools */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "var(--space-6)", marginBottom: "var(--space-6)", alignItems: "start" }}>
              {/* Activity Overview */}
              <div className="card" style={{ padding: "var(--space-6)", borderRadius: "12px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-4)", gap: "12px" }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: "var(--fs-lg)", fontWeight: 600 }}>Recent System Activity</h3>
                    <p style={{ margin: "2px 0 0 0", fontSize: "var(--fs-xs)", color: "var(--color-text-secondary)" }}>
                      Latest 6 system events
                    </p>
                  </div>
                  <button className="btn btn-secondary btn-sm" onClick={() => onNavigate("activityLogs")}>
                    View All Logs
                  </button>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {isLoading ? (
                    <div className="text-muted" style={{ fontSize: "var(--fs-sm)", padding: "12px 0" }}>Loading recent activity...</div>
                  ) : recentLogs.length === 0 ? (
                    <div className="text-muted" style={{ fontSize: "var(--fs-sm)", padding: "12px 0" }}>No recent system activity recorded.</div>
                  ) : recentLogs.slice(0, 6).map((log) => {
                    const actionLower = (log.action || "").toLowerCase();
                    const dotColor = actionLower.includes("attempt")
                      ? "#D97706"
                      : actionLower.includes("logout")
                        ? "#6B7280"
                        : "#16A34A";
                    return (
                      <div
                        key={log.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "12px",
                          padding: "10px 14px",
                          background: "var(--color-bg)",
                          borderRadius: "10px",
                          border: "1px solid var(--color-border)",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
                          <span
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: "50%",
                              background: dotColor,
                              flexShrink: 0,
                            }}
                          />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 600, fontSize: "var(--fs-sm)", color: "var(--color-text-primary)" }}>{log.action}</div>
                            <div style={{ fontSize: "var(--fs-xs)", color: "var(--color-text-secondary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                              {log.user} · {log.role}
                            </div>
                          </div>
                        </div>
                        <span style={{ fontSize: "11px", color: "var(--color-text-tertiary)", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", flexShrink: 0 }}>
                          {log.time}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Quick Tools + New Pending Users */}
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)", minWidth: 0 }}>
                {/* Quick Navigation Cards */}
                <div className="card" style={{ padding: "var(--space-5)", borderRadius: "12px" }}>
                  <div style={{ marginBottom: "12px" }}>
                    <h3 style={{ margin: 0, fontSize: "var(--fs-lg)", fontWeight: 600 }}>Admin Quick Tools</h3>
                    <p style={{ margin: "2px 0 0 0", fontSize: "var(--fs-xs)", color: "var(--color-text-secondary)" }}>
                      Quick access to core admin modules
                    </p>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                    {[
                      { route: "analytics", label: "State Analytics", desc: "Estate overview", icon: BarChart3, color: "#1B5E20", bg: "#E8F5E9" },
                      { route: "BlockManagement", label: "Block Management", desc: "Plantation blocks", icon: Map, color: "#2563EB", bg: "#DBEAFE" },
                      { route: "inventory", label: "Inventory Overview", desc: "Stock & suppliers", icon: Package, color: "#D97706", bg: "#FEF3C7" },
                      { route: "users", label: "User Management", desc: "Roles & approvals", icon: Users, color: "#7C3AED", bg: "#EDE9FE" },
                    ].map((tool) => {
                      const ToolIcon = tool.icon;
                      return (
                        <button
                          key={tool.route}
                          className="btn btn-secondary"
                          onClick={() => onNavigate(tool.route)}
                          style={{
                            padding: "10px 12px",
                            borderRadius: "10px",
                            display: "flex",
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "flex-start",
                            gap: "10px",
                            height: "auto",
                            textAlign: "left",
                            minWidth: 0,
                          }}
                        >
                          <div
                            style={{
                              width: 30,
                              height: 30,
                              borderRadius: "8px",
                              background: tool.bg,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                            }}
                          >
                            <ToolIcon size={15} color={tool.color} />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 600, fontSize: "var(--fs-xs)", color: "var(--color-text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{tool.label}</div>
                            <div style={{ fontSize: "11px", color: "var(--color-text-secondary)", fontWeight: 400, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{tool.desc}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* New Pending Users */}
                <div className="card" style={{ padding: "var(--space-5)", borderRadius: "12px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", gap: "12px", flexWrap: "wrap" }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: "var(--fs-lg)", fontWeight: 600 }}>New Pending Users</h3>
                      <p style={{ margin: "2px 0 0 0", fontSize: "var(--fs-xs)", color: "var(--color-text-secondary)" }}>
                        Accounts awaiting administrator approval
                      </p>
                    </div>
                    <button className="btn btn-secondary btn-sm" onClick={() => onNavigate("users")}>
                      Manage Approvals
                    </button>
                  </div>
                  {isLoading ? (
                    <div className="text-muted" style={{ fontSize: "var(--fs-sm)", padding: "6px 0" }}>Loading pending users...</div>
                  ) : pendingUsers.length === 0 ? (
                    <div className="text-muted" style={{ fontSize: "var(--fs-sm)", padding: "6px 0" }}>No pending user registrations at the moment.</div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      {pendingUsers.slice(0, 4).map((user) => (
                        <div
                          key={user.id}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: "10px",
                            padding: "10px 12px",
                            background: "var(--color-bg)",
                            borderRadius: "10px",
                            border: "1px solid var(--color-border)",
                          }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                              <span style={{ fontWeight: 600, fontSize: "var(--fs-sm)", color: "var(--color-text-primary)" }}>
                                {user.full_name || user.name}
                              </span>
                              <span
                                style={{
                                  fontSize: "11px",
                                  fontWeight: 600,
                                  padding: "2px 8px",
                                  borderRadius: "999px",
                                  background: "#FEF3C7",
                                  color: "#92400E",
                                }}
                              >
                                {user.role}
                              </span>
                            </div>
                            <div style={{ fontSize: "var(--fs-xs)", color: "var(--color-text-secondary)", marginTop: "2px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                              @{user.name} · {user.email}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => onNavigate("users")}
                            style={{ flexShrink: 0 }}
                          >
                            Review
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}
