import { useState } from "react";
import PasswordVisibilityInput from "../common/PasswordVisibilityInput.jsx";

export default function ResetPasswordStep({
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword,
  loading,
  labelStyle,
  inputStyle,
  onSubmit,
}) {
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <form onSubmit={onSubmit} className="flex-col" style={{ gap: "var(--space-4)" }}>
      <label style={labelStyle} htmlFor="new-password">New password</label>
      <PasswordVisibilityInput
        id="new-password"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        show={showNew}
        onToggle={() => setShowNew((p) => !p)}
        placeholder="Enter new password"
        inputStyle={inputStyle}
      />

      <label style={labelStyle} htmlFor="confirm-password">Confirm new password</label>
      <PasswordVisibilityInput
        id="confirm-password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        show={showConfirm}
        onToggle={() => setShowConfirm((p) => !p)}
        placeholder="Re-enter new password"
        inputStyle={inputStyle}
      />

      <button className="btn-primary" type="submit" disabled={loading} style={{ width: "100%", justifyContent: "center" }}>
        {loading ? "Updating password..." : "Reset password"}
      </button>
    </form>
  );
}
