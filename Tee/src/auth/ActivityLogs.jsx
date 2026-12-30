import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import Header from "../common components/header.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import Footer from "../common components/footer.jsx";
import { API_BASE_URL, authFetch } from "../services/authFetch.js";
import { PAGE_SIZE, STATS } from "./components/activity/activityConstants.js";
import ActivityFiltersCard from "./components/activity/ActivityFiltersCard.jsx";
import ActivityLogsTable from "./components/activity/ActivityLogsTable.jsx";
import ActivityLogDetailModal from "./components/activity/ActivityLogDetailModal.jsx";

export default function ActivityLogs({ onNavigate = () => {} }) {
  const [logs, setLogs] = useState([]);
  const [apiStats, setApiStats] = useState({ total_activities: 0, today_activities: 0, active_users: 0, failed_activities: 0 });
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState("This Month");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [actionFilter, setActionFilter] = useState("All Actions");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [currentPage, setCurrentPage] = useState(1);
  const [viewLog, setViewLog] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [exportMsg, setExportMsg] = useState("");

  useEffect(() => {
    let active = true;
    async function loadLogs() {
      try {
        const res = await authFetch(`${API_BASE_URL}/api/activity-logs`);
        const data = await res.json().catch(() => ({}));
        if (active && res.ok) {
          setLogs(Array.isArray(data.logs) ? data.logs : []);
          if (data.stats) setApiStats(data.stats);
        }
      } catch {
        // keep empty on error
      } finally {
        if (active) setIsLoading(false);
      }
    }
    loadLogs();
    return () => { active = false; };
  }, []);

  const filtered = logs.filter((log) => {
    const q = search.toLowerCase();
    if (q && ![log.user, log.email, log.action, log.module, log.description].some((v) => (v || "").toLowerCase().includes(q))) return false;
    if (roleFilter !== "All Roles" && (log.role || "").toLowerCase() !== roleFilter.toLowerCase()) return false;
    if (statusFilter !== "All Status" && log.status !== statusFilter) return false;
    if (actionFilter !== "All Actions" && !(log.action || "").toLowerCase().includes(actionFilter.toLowerCase())) return false;
    return true;
  });

  const totalEntries = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalEntries / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedLogs = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const statValues = [
    String(apiStats.total_activities ?? logs.length),
    String(apiStats.today_activities ?? 0),
    String(apiStats.active_users ?? 0),
    String(apiStats.failed_activities ?? 0),
  ];

  const resetFilters = () => {
    setSearch(""); setDateRange("This Month"); setRoleFilter("All Roles");
    setActionFilter("All Actions"); setStatusFilter("All Status"); setCurrentPage(1);
  };

  const handleExport = async () => {
    setExportMsg("Generating PDF…");
    try {
      const res = await authFetch(`${API_BASE_URL}/api/activity-logs/export`);
      if (!res.ok) throw new Error("Failed to export PDF");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "activity_logs.pdf"; a.click(); URL.revokeObjectURL(url);
      setExportMsg("PDF exported successfully!");
    } catch {
      setExportMsg("Failed to export PDF.");
    }
    setTimeout(() => setExportMsg(""), 3000);
  };

  return (
    <div style={{ background: "var(--color-bg)", minHeight: "100vh" }}>
      <Header title="Activity Logs" crumbs={[{ label: "Home", href: "#" }, { label: "System", href: "#" }]} user={{ name: "Admin User", role: "System Admin", initials: "AU" }} onLogout={() => onNavigate("login")} />
      <div style={{ display: "flex", minHeight: "calc(100vh - var(--topbar-height))" }}>
        <RoleSidebar activeItem="activityLogs" onNavigate={onNavigate} />
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", overflowX: "hidden" }}>
          <main style={{ flex: 1, minWidth: 0, padding: "var(--space-6) var(--space-8)" }}>
            <div style={{ maxWidth: "var(--content-max-width)", margin: "0 auto" }}>
              {exportMsg && <div className="toast toast-success" style={{ position: "fixed", top: 76, right: 24, zIndex: "var(--z-toast)" }}>{exportMsg}</div>}
              <div className="flex-between" style={{ marginBottom: "var(--space-6)", flexWrap: "wrap", gap: "var(--space-4)" }}>
                <div>
                  <h1 className="page-title">Activity Logs</h1>
                  <p className="subtitle" style={{ color: "var(--color-primary)" }}>Monitor and audit system activities</p>
                </div>
                <button type="button" className="btn-primary" onClick={handleExport}><Download size={15} /> Export PDF</button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "var(--space-4)", marginBottom: "var(--space-6)" }}>
                {STATS.map(({ label, sub, icon: Icon, iconBg, iconColor }, idx) => (
                  <div key={label} className="card hover-lift" style={{ display: "flex", alignItems: "center", gap: "var(--space-4)", padding: "var(--space-5)", borderRadius: "12px", borderTop: `3px solid ${iconColor}` }}>
                    <div style={{ width: 48, height: 48, borderRadius: "var(--radius-md)", background: iconBg, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Icon size={22} color={iconColor} />
                    </div>
                    <div>
                      <div className="label-text">{label}</div>
                      <div className="stat-value" style={{ fontSize: "var(--fs-2xl)", fontWeight: "var(--fw-bold)", color: "var(--color-text-primary)", lineHeight: 1.1 }}>{statValues[idx]}</div>
                      <div style={{ fontSize: "var(--fs-xs)", color: iconColor, marginTop: 2 }}>{sub}</div>
                    </div>
                  </div>
                ))}
              </div>
              <ActivityFiltersCard search={search} setSearch={setSearch} dateRange={dateRange} setDateRange={setDateRange} roleFilter={roleFilter} setRoleFilter={setRoleFilter} actionFilter={actionFilter} setActionFilter={setActionFilter} statusFilter={statusFilter} setStatusFilter={setStatusFilter} onResetPage={() => setCurrentPage(1)} onReset={resetFilters} />
              <ActivityLogsTable isLoading={isLoading} pagedLogs={pagedLogs} totalEntries={totalEntries} safePage={safePage} totalPages={totalPages} currentPage={currentPage} onPaginate={(p) => { if (p >= 1 && p <= totalPages) setCurrentPage(p); }} onReset={resetFilters} onViewLog={setViewLog} />
            </div>
          </main>
        </div>
      </div>
      <Footer />
      {viewLog && <ActivityLogDetailModal log={viewLog} onClose={() => setViewLog(null)} />}
    </div>
  );
}
