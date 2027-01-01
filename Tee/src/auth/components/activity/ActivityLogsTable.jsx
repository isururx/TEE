import { Activity, CheckCircle, ChevronLeft, ChevronRight, Eye, RefreshCw, XCircle } from "lucide-react";
import { ACTION_BADGE, PAGE_SIZE, ROLE_BADGE } from "./activityConstants.js";

function SkeletonRow() {
  return (
    <tr style={{ borderBottom: "1px solid var(--color-border)" }}>
      {[120, 160, 80, 110, 140, 200, 80, 54].map((w, i) => (
        <td key={i} className="p-compact"><div className="skeleton" style={{ width: w, height: 12 }} /></td>
      ))}
    </tr>
  );
}

function EmptyState({ onReset }) {
  return (
    <tr>
      <td colSpan={8}>
        <div className="empty-state">
          <div style={{ width: 56, height: 56, borderRadius: "var(--radius-full)", background: "var(--color-hover-green)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Activity size={26} color="var(--color-text-muted)" />
          </div>
          <h3 className="section-title" style={{ marginBottom: 0 }}>No activity logs found</h3>
          <p className="subtitle">Try changing your search or filter criteria.</p>
          <button type="button" className="btn-primary" onClick={onReset} style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
            <RefreshCw size={14} /> Reset Filters
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function ActivityLogsTable({
  isLoading,
  pagedLogs,
  totalEntries,
  safePage,
  totalPages,
  currentPage,
  onPaginate,
  onReset,
  onViewLog,
}) {
  const pageNums = totalPages <= 5 ? Array.from({ length: totalPages }, (_, i) => i + 1) : [1, 2, 3, "...", totalPages];

  return (
    <div className="card" style={{ padding: 0, overflow: "hidden" }}>
      <div className="table-responsive">
        <table className="table-modern">
          <thead>
            <tr>
              {["Timestamp", "User", "Role", "Action", "Module", "Description", "Status", "View"].map((h) => <th key={h}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
            ) : pagedLogs.length === 0 ? (
              <EmptyState onReset={onReset} />
            ) : (
              pagedLogs.map((log) => {
                const aStyle = ACTION_BADGE[log.actionType] || ACTION_BADGE.update;
                const rStyle = ROLE_BADGE[log.role] || ROLE_BADGE.Worker;
                const ok = log.status === "Success";
                return (
                  <tr key={log.id}>
                    <td className="text-muted" style={{ whiteSpace: "nowrap", fontSize: "var(--fs-xs)" }}>{log.timestamp}</td>
                    <td>
                      <div className="flex-center gap-xs" style={{ justifyContent: "flex-start" }}>
                        <div className="avatar avatar-sm" style={{ background: log.avatarBg, color: "#fff", fontWeight: "var(--fw-bold)", fontSize: "var(--fs-xs)", flexShrink: 0 }}>{log.initials}</div>
                        <div>
                          <div style={{ fontWeight: "var(--fw-semibold)", color: "var(--color-text-primary)", whiteSpace: "nowrap", fontSize: "var(--fs-sm)" }}>{log.user}</div>
                          <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>{log.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="badge-info" style={{ background: rStyle.bg, color: rStyle.color }}>{log.role}</span></td>
                    <td><span className="badge-info" style={{ background: aStyle.bg, color: aStyle.color }}>{log.action}</span></td>
                    <td style={{ whiteSpace: "nowrap", fontSize: "var(--fs-xs)" }}>{log.module}</td>
                    <td className="truncate text-muted" style={{ maxWidth: 220, fontSize: "var(--fs-xs)" }} title={log.description}>{log.description}</td>
                    <td>
                      <span className={ok ? "badge-success" : "badge-danger"}>
                        {ok ? <CheckCircle size={12} /> : <XCircle size={12} />}{log.status}
                      </span>
                    </td>
                    <td>
                      <button type="button" className="btn-outline" onClick={() => onViewLog(log)} style={{ padding: "4px 14px", fontSize: "var(--fs-xs)" }}>
                        <Eye size={13} /> View
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {!isLoading && totalEntries > 0 && (
        <div className="flex-between" style={{ padding: "var(--space-4) var(--space-5)", borderTop: "1px solid var(--color-border)", flexWrap: "wrap", gap: "var(--space-3)" }}>
          <span className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>
            Showing {(safePage - 1) * PAGE_SIZE + 1} to {Math.min(safePage * PAGE_SIZE, totalEntries)} of {totalEntries.toLocaleString()} entries
          </span>
          <div className="pagination">
            <button type="button" className="btn-ghost" onClick={() => onPaginate(currentPage - 1)} disabled={currentPage === 1} style={{ padding: "5px 12px", fontSize: "var(--fs-xs)", display: "flex", alignItems: "center", gap: 4 }}>
              <ChevronLeft size={13} /> Previous
            </button>
            {pageNums.map((p, i) => (
              <button type="button" key={i} onClick={() => typeof p === "number" && onPaginate(p)} className={`pagination-item${p === currentPage ? " active" : ""}`} style={{ cursor: typeof p === "number" ? "pointer" : "default" }}>
                {p}
              </button>
            ))}
            <button type="button" className="btn-ghost" onClick={() => onPaginate(currentPage + 1)} disabled={currentPage === totalPages} style={{ padding: "5px 12px", fontSize: "var(--fs-xs)", display: "flex", alignItems: "center", gap: 4 }}>
              Next <ChevronRight size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
