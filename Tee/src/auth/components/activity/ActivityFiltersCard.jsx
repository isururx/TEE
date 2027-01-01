import { Calendar, RefreshCw, Search, Shield, User, X, Zap } from "lucide-react";

function FilterDropdown({ label, icon, value, options, onChange }) {
  return (
    <div className="form-group" style={{ marginBottom: 0, minWidth: 130 }}>
      <label className="label-text">{label}</label>
      <div className="input-search" style={{ borderRadius: "var(--radius-md)", paddingLeft: "var(--space-3)" }}>
        <span className="text-muted" style={{ display: "flex", flexShrink: 0 }}>{icon}</span>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{ border: "none", outline: "none", background: "transparent", fontSize: "var(--fs-sm)", color: "var(--color-text-primary)", cursor: "pointer", width: "100%", fontFamily: "var(--font-sans)", fontWeight: "var(--fw-medium)" }}
        >
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>
    </div>
  );
}

export default function ActivityFiltersCard({
  search, setSearch, dateRange, setDateRange, roleFilter, setRoleFilter,
  actionFilter, setActionFilter, statusFilter, setStatusFilter,
  onResetPage, onReset,
}) {
  return (
    <div className="card" style={{ marginBottom: "var(--space-5)" }}>
      <div className="input-search" style={{ maxWidth: 500, marginBottom: "var(--space-4)" }}>
        <Search size={16} />
        <input
          placeholder="Search by username, email, action or user ID..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); onResetPage(); }}
        />
        {search && (
          <button type="button" className="btn-icon" style={{ padding: 0, width: 20, height: 20 }} onClick={() => setSearch("")}>
            <X size={13} />
          </button>
        )}
      </div>

      <div style={{ display: "flex", gap: "var(--space-4)", flexWrap: "wrap", alignItems: "flex-end" }}>
        <FilterDropdown label="Date Range" icon={<Calendar size={14} />} value={dateRange} options={["Today", "Yesterday", "This Week", "This Month", "Custom Range"]} onChange={(v) => { setDateRange(v); onResetPage(); }} />
        <FilterDropdown label="User Role" icon={<User size={14} />} value={roleFilter} options={["All Roles", "Admin", "Manager", "Supervisor", "Worker"]} onChange={(v) => { setRoleFilter(v); onResetPage(); }} />
        <FilterDropdown label="Action Type" icon={<Zap size={14} />} value={actionFilter} options={["All Actions", "Login", "Logout", "Create", "Update", "Delete", "Approve", "Reject", "Export"]} onChange={(v) => { setActionFilter(v); onResetPage(); }} />
        <FilterDropdown label="Status" icon={<Shield size={14} />} value={statusFilter} options={["All Status", "Success", "Failed"]} onChange={(v) => { setStatusFilter(v); onResetPage(); }} />
        <div className="flex-center gap-xs" style={{ marginLeft: "auto", alignSelf: "flex-end" }}>
          <button type="button" className="btn-ghost" onClick={onReset}><RefreshCw size={13} /> Reset</button>
        </div>
      </div>
    </div>
  );
}
