import { AlertTriangle, X } from "lucide-react";

export default function DeactivateUserModal({ userName, onClose, onConfirm }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>
        <div className="modal-header">
          <div className="flex-center gap-xs">
            <AlertTriangle size={20} color="var(--color-danger)" />
            <h2 className="section-title" style={{ margin: 0 }}>Permanently Deactivate User</h2>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        <div style={{ padding: "var(--space-2) 0 var(--space-4)" }}>
          <p className="paragraph" style={{ margin: 0, fontSize: "var(--fs-sm)" }}>
            Are you sure you want to permanently deactivate <strong>{userName}</strong>? They will not be able to log in to the system, and this action cannot be undone.
          </p>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="button" onClick={onConfirm} className="btn-danger">Yes, Permanently Deactivate</button>
        </div>
      </div>
    </div>
  );
}
