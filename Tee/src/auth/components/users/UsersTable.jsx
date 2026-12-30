import {
  Ban,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  PauseCircle,
} from "lucide-react";
import {
  getRoleBadgeClass,
  getStatusBadgeMeta,
  normalizeUserStatus,
  toInitials,
} from "./userManagementHelpers.js";

export default function UsersTable({
  users,
  totalFiltered,
  isLoading,
  currentUserId,
  page,
  totalPages,
  onPageChange,
  onViewProfile,
  onChangeStatus,
  onRequestDeactivate,
}) {
  return (
    <div className="card" style={{ padding: 0, overflow: "hidden" }}>
      <div style={{ overflowX: "auto" }}>
        <table className="table" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "var(--color-bg)", borderBottom: "1px solid var(--color-border)" }}>
              <th style={{ padding: "12px 16px", textAlign: "left" }}>User</th>
              <th style={{ padding: "12px 16px", textAlign: "left" }}>Email</th>
              <th style={{ padding: "12px 16px", textAlign: "left" }}>Phone</th>
              <th style={{ padding: "12px 16px", textAlign: "left" }}>Role</th>
              <th style={{ padding: "12px 16px", textAlign: "left" }}>Status</th>
              <th style={{ padding: "12px 16px", textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={6} style={{ padding: "24px", textAlign: "center" }}>
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: "24px", textAlign: "center" }} className="text-muted">
                  No users match your search or filter.
                </td>
              </tr>
            ) : (
              users.map((u) => {
                const status = normalizeUserStatus(u.status);
                const badge = getStatusBadgeMeta(u.status);
                return (
                  <tr key={u.id} style={{ borderBottom: "1px solid var(--color-border)" }}>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div className="avatar" style={{ width: 34, height: 34, fontSize: "0.8rem" }}>
                          {toInitials(u.name)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600 }}>{u.name}</div>
                          <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                            ID #{u.id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "12px 16px" }}>{u.email}</td>
                    <td style={{ padding: "12px 16px" }}>{u.phone_num || "—"}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <span className={`badge ${getRoleBadgeClass(u.role)}`}>{u.role}</span>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <span className={badge.className}>{badge.label}</span>
                    </td>
                    <td style={{ padding: "12px 16px", textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
                        <button
                          type="button"
                          className="btn-icon"
                          style={{ color: "var(--color-primary)" }}
                          onClick={() => onViewProfile(u.id)}
                          title="Manage Profile"
                          aria-label={`Manage ${u.name}`}
                        >
                          <Eye size={17} />
                        </button>
                        {u.id !== currentUserId && status !== "deactivated" && (
                          <>
                            {(status === "pending" || status === "hold") && (
                              <button
                                type="button"
                                className="btn-icon"
                                style={{ color: "#16A34A" }}
                                onClick={() => onChangeStatus(u, "active")}
                                title={status === "pending" ? "Approve User" : "Reactivate User"}
                              >
                                <CheckCircle size={16} />
                              </button>
                            )}
                            {status === "active" && (
                              <button
                                type="button"
                                className="btn-icon"
                                style={{ color: "#D97706" }}
                                onClick={() => onChangeStatus(u, "hold")}
                                title="Put User On Hold"
                              >
                                <PauseCircle size={16} />
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn-icon"
                              style={{ color: "#DC2626" }}
                              onClick={() => onRequestDeactivate(u)}
                              title="Permanently Deactivate User"
                            >
                              <Ban size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div
        className="flex-between"
        style={{
          padding: "12px 16px",
          borderTop: "1px solid var(--color-border)",
          background: "var(--color-card)",
        }}
      >
        <span className="text-muted" style={{ fontSize: "0.85rem" }}>
          Showing {users.length} of {totalFiltered} users
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            type="button"
            className="btn-icon"
            disabled={page <= 1}
            onClick={() => onPageChange(Math.max(1, page - 1))}
          >
            <ChevronLeft size={16} />
          </button>
          <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>
            Page {page} / {totalPages}
          </span>
          <button
            type="button"
            className="btn-icon"
            disabled={page >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
