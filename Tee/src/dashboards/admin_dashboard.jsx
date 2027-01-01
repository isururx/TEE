import { useEffect, useState } from "react";
import Header from "../common components/header.jsx";
import Footer from "../common components/footer.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";
import { getStoredUsername } from "../services/userSession.js";
import DashboardBanner from "./components/common/DashboardBanner.jsx";
import AdminMetricsGrid from "./components/admin/AdminMetricsGrid.jsx";
import AdminRecentActivityCard from "./components/admin/AdminRecentActivityCard.jsx";
import AdminQuickToolsCard from "./components/admin/AdminQuickToolsCard.jsx";
import AdminPendingUsersCard from "./components/admin/AdminPendingUsersCard.jsx";

const EMPTY_METRICS = {
  active_users: "—",
  total_users: "—",
  estate_managers: "—",
  supervisors: "—",
  field_workers: "—",
  pending_approvals: "—",
  total_blocks: "—",
};

export default function AdminDashboard({ onNavigate = () => {} }) {
  const [username] = useState(getStoredUsername);
  const [metricsData, setMetricsData] = useState(EMPTY_METRICS);
  const [recentLogs, setRecentLogs] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadAdminDashboard() {
      try {
        const res = await authFetch(`${API_BASE_URL}/api/dashboard/admin`);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.detail || "Unable to load admin dashboard metrics.");
        if (!active) return;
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
        setLoadError("");
      } catch (err) {
        if (active) setLoadError(err.message);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    loadAdminDashboard();
    return () => { active = false; };
  }, []);

  return (
    <div className="flex-col" style={{ background: "var(--color-bg)", minHeight: "100vh" }}>
      <Header title="Admin Dashboard" crumbs={[{ label: "Home", href: "#" }, { label: "Admin Dashboard", href: "#" }]} user={{ name: "Admin", role: "Administrator", initials: "AD" }} />
      <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
        <RoleSidebar activeItem="dashboard" role="admin" onNavigate={onNavigate} />
        <main style={{ flex: 1, minWidth: 0, padding: "var(--space-6) clamp(16px, 3vw, 32px)" }}>
          <div style={{ maxWidth: "var(--content-max-width)", margin: "0 auto", display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
            <DashboardBanner title="Admin Dashboard" subtitle={`Welcome, ${username}!`} scopeLabel="System administration" />
            {loadError && <div className="alert alert-danger"><span>{loadError}</span></div>}
            <AdminMetricsGrid metricsData={metricsData} />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "var(--space-6)", alignItems: "start" }}>
              <AdminRecentActivityCard isLoading={isLoading} recentLogs={recentLogs} onNavigate={onNavigate} />
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)", minWidth: 0 }}>
                <AdminQuickToolsCard onNavigate={onNavigate} />
                <AdminPendingUsersCard isLoading={isLoading} pendingUsers={pendingUsers} onNavigate={onNavigate} />
              </div>
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
}
