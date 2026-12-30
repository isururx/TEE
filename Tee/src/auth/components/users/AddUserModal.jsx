import { Eye, EyeOff, X } from "lucide-react";
import { USER_ROLES } from "./userManagementHelpers.js";
import WorkerDetailsFields from "./WorkerDetailsFields.jsx";

export default function AddUserModal({
  isOpen,
  form,
  blocks,
  modalError,
  isSubmitting,
  showPassword,
  onTogglePassword,
  onChangeField,
  onSubmit,
  onClose,
}) {
  if (!isOpen) return null;

  const isWorker = form.role === "Worker";

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        style={{ maxWidth: 520, width: "92%", maxHeight: "90vh", overflowY: "auto", padding: "var(--space-5)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header" style={{ marginBottom: 14 }}>
          <h2 className="section-title" style={{ margin: 0 }}>
            Add New User
          </h2>
          <button type="button" className="btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {modalError && (
          <div style={{ color: "#DC2626", marginBottom: 10, fontSize: "0.875rem" }}>{modalError}</div>
        )}

        <form onSubmit={onSubmit} autoComplete="off" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Username / Name</label>
              <input
                className="input-primary"
                required
                autoComplete="off"
                value={form.name}
                onChange={(e) => onChangeField("name", e.target.value)}
                placeholder="e.g. kamal_perera"
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Email</label>
              <input
                type="email"
                className="input-primary"
                required
                autoComplete="off"
                value={form.email}
                onChange={(e) => onChangeField("email", e.target.value)}
                placeholder="user@tee.lk"
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Phone Number{isWorker ? " *" : ""}</label>
              <input
                className="input-primary"
                required={isWorker}
                value={form.phone_num}
                onChange={(e) => onChangeField("phone_num", e.target.value)}
                placeholder="0771234567"
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Role</label>
              <select
                className="input-primary"
                value={form.role}
                onChange={(e) => onChangeField("role", e.target.value)}
              >
                {USER_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isWorker && (
            <WorkerDetailsFields form={form} blocks={blocks} onChangeField={onChangeField} />
          )}

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Temporary Password</label>
            <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
              <input
                type={showPassword ? "text" : "password"}
                className="input-primary"
                required
                minLength={6}
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => onChangeField("password", e.target.value)}
                placeholder="Min 6 characters"
                style={{ width: "100%", paddingRight: 38 }}
              />
              <button
                type="button"
                onClick={onTogglePassword}
                aria-label={showPassword ? "Hide password" : "Show password"}
                style={{ position: "absolute", right: 10, background: "none", border: "none", padding: 4, display: "flex", alignItems: "center", color: "#6B7280", cursor: "pointer" }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 2, fontSize: "0.9rem" }}>
            <input
              type="checkbox"
              checked={form.status === "active"}
              onChange={(e) => onChangeField("status", e.target.checked ? "active" : "pending")}
            />
            <span>Activate account immediately</span>
          </label>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 6 }}>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
