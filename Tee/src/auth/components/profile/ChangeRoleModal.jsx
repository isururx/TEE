import { Check, Shield, X } from "lucide-react";

const ROLES = ["Manager", "Supervisor", "Worker", "Admin"];

export default function ChangeRoleModal({ userName, selectedRole, setSelectedRole, onClose, onSubmit }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>
        <div className="modal-header">
          <div className="flex-center gap-xs">
            <Shield size={20} color="var(--color-primary)" />
            <h2 className="section-title" style={{ margin: 0 }}>Change User Role</h2>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        <form onSubmit={onSubmit} className="flex-col gap-md" style={{ paddingTop: "var(--space-2)" }}>
          <p className="subtitle" style={{ margin: 0 }}>Select a new role for <strong>{userName}</strong>:</p>
          <div className="flex-col gap-sm">
            {ROLES.map((r) => {
              const isSelected = selectedRole === r;
              return (
                <label
                  key={r}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "var(--space-3)",
                    padding: "var(--space-3) var(--space-4)",
                    borderRadius: "var(--radius-md)",
                    border: isSelected ? "2px solid var(--color-primary)" : "1px solid var(--color-border)",
                    background: isSelected ? "var(--color-hover-green)" : "var(--color-card)",
                    cursor: "pointer",
                  }}
                >
                  <input type="radio" name="userRole" value={r} className="radio-primary" checked={isSelected} onChange={() => setSelectedRole(r)} />
                  <span style={{ fontSize: "var(--fs-sm)", fontWeight: isSelected ? "var(--fw-semibold)" : "var(--fw-normal)", color: "var(--color-text-primary)" }}>{r}</span>
                </label>
              );
            })}
          </div>
          <div className="modal-footer" style={{ marginTop: "var(--space-3)" }}>
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary"><Check size={16} /> Update Role</button>
          </div>
        </form>
      </div>
    </div>
  );
}
