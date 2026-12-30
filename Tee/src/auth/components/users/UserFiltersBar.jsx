import { Search } from "lucide-react";
import { USER_ROLES } from "./userManagementHelpers.js";

export default function UserFiltersBar({
  searchQuery,
  statusFilter,
  roleFilter,
  summary,
  onSearchChange,
  onStatusChange,
  onRoleChange,
}) {
  return (
    <div
      className="card"
      style={{
        padding: "var(--space-4)",
        display: "flex",
        flexWrap: "wrap",
        gap: "var(--space-3)",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <div className="input-search" style={{ flex: "1 1 280px", maxWidth: 480 }}>
        <Search size={16} />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Instant search by name, email, phone, role, ID, or status..."
        />
      </div>

      <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap", alignItems: "center" }}>
        <select
          className="input-primary"
          style={{ width: 170 }}
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="all">All Status ({summary.total})</option>
          <option value="active">Active ({summary.active})</option>
          <option value="pending">Pending ({summary.pending})</option>
          <option value="hold">Hold ({summary.hold})</option>
          <option value="deactivated">Deactivated ({summary.deactivated})</option>
        </select>

        <select
          className="input-primary"
          style={{ width: 160 }}
          value={roleFilter}
          onChange={(e) => onRoleChange(e.target.value)}
          aria-label="Filter by role"
        >
          <option value="all">All Roles</option>
          {USER_ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
