import { CheckCircle, Eye, X, XCircle } from "lucide-react";
import { ROLE_BADGE } from "./activityConstants.js";

export default function ActivityLogDetailModal({ log, onClose }) {
  if (!log) return null;
  const isSuccess = log.status === "Success";

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: 520, padding: 0, borderRadius: "var(--radius-xl)" }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header" style={{ padding: "var(--space-5) var(--space-6)", borderBottom: "1px solid var(--color-border)", marginBottom: 0 }}>
          <div className="flex-center gap-sm">
            <div style={{ width: 36, height: 36, borderRadius: "var(--radius-md)", background: "var(--color-hover-green)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Eye size={17} color="var(--color-primary)" />
            </div>
            <div>
              <h2 className="section-title" style={{ fontSize: "var(--fs-md)", marginBottom: 2 }}>Activity Details</h2>
              <span className="label-text">Read-only audit record</span>
            </div>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>

        <div className="flex-between" style={{ padding: "var(--space-4) var(--space-6)", background: "var(--color-bg)", borderBottom: "1px solid var(--color-border)" }}>
          <div className="flex-center gap-sm">
            <div className="avatar avatar-md" style={{ background: log.avatarBg, color: "#fff", fontWeight: "var(--fw-bold)" }}>{log.initials}</div>
            <div>
              <div style={{ fontWeight: "var(--fw-semibold)", color: "var(--color-text-primary)", fontSize: "var(--fs-sm)" }}>{log.user}</div>
              <div className="text-muted" style={{ fontSize: "var(--fs-xs)" }}>{log.email}</div>
            </div>
          </div>
          <span className="badge-info" style={{ background: ROLE_BADGE[log.role]?.bg, color: ROLE_BADGE[log.role]?.color }}>{log.role}</span>
        </div>

        <div style={{ padding: "0 var(--space-6)" }}>
          {[["Action", log.action], ["Module", log.module], ["Description", log.description], ["Date & Time", log.timestamp]].map(([label, val]) => (
            <div key={label} className="flex-between" style={{ padding: "10px 0", borderBottom: "1px solid var(--color-border)", alignItems: "flex-start", gap: "var(--space-3)" }}>
              <span className="label-text" style={{ flexShrink: 0, width: 120 }}>{label}</span>
              <span style={{ fontSize: "var(--fs-sm)", color: "var(--color-text-primary)", lineHeight: "var(--lh-relaxed)", textAlign: "right" }}>{val}</span>
            </div>
          ))}
          <div className="flex-between" style={{ padding: "10px 0", alignItems: "center", gap: "var(--space-3)" }}>
            <span className="label-text" style={{ flexShrink: 0, width: 120 }}>Status</span>
            <span className={isSuccess ? "badge-success" : "badge-danger"}>
              {isSuccess ? <CheckCircle size={12} /> : <XCircle size={12} />}
              {log.status}
            </span>
          </div>
        </div>

        <div className="modal-footer" style={{ padding: "var(--space-4) var(--space-6)", borderTop: "1px solid var(--color-border)" }}>
          <button type="button" className="btn-primary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
