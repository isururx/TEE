import { useState } from "react";
import { X } from "lucide-react";
import PasswordVisibilityInput from "../common/PasswordVisibilityInput.jsx";

export default function ChangePasswordModal({
  pwForm,
  setPwForm,
  pwErr,
  pwMsg,
  onClose,
  onSubmit,
}) {
  const [showPw, setShowPw] = useState({ next: false, confirm: false });

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header" style={{ marginBottom: 16 }}>
          <h2 className="section-title" style={{ margin: 0 }}>Change Password</h2>
          <button type="button" className="btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        {pwErr && <div style={{ color: "#DC2626", marginBottom: 10, fontSize: "0.85rem" }}>{pwErr}</div>}
        {pwMsg && <div style={{ color: "#16A34A", marginBottom: 10, fontSize: "0.85rem" }}>{pwMsg}</div>}
        <form onSubmit={onSubmit} className="flex-col gap-sm">
          <div className="form-group">
            <label className="form-label">New Password</label>
            <PasswordVisibilityInput
              id="profile-new-password"
              value={pwForm.new_password}
              onChange={(e) => setPwForm((p) => ({ ...p, new_password: e.target.value }))}
              show={showPw.next}
              onToggle={() => setShowPw((p) => ({ ...p, next: !p.next }))}
              placeholder="Min 6 characters"
              inputStyle={{ width: "100%", padding: "10px 12px", border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)" }}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm New Password</label>
            <PasswordVisibilityInput
              id="profile-confirm-password"
              value={pwForm.confirm_password}
              onChange={(e) => setPwForm((p) => ({ ...p, confirm_password: e.target.value }))}
              show={showPw.confirm}
              onToggle={() => setShowPw((p) => ({ ...p, confirm: !p.confirm }))}
              placeholder="Re-enter new password"
              inputStyle={{ width: "100%", padding: "10px 12px", border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)" }}
            />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 12 }}>
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary">Update Password</button>
          </div>
        </form>
      </div>
    </div>
  );
}
