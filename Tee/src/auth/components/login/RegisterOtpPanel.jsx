import { AlertCircle, CheckCircle2, Mail } from "lucide-react";
import OtpDigitsInput from "../verification/OtpDigitsInput.jsx";
import { cardLabelStyle } from "./loginStyles.js";

export default function RegisterOtpPanel({
  maskedRegEmail,
  registerInfo,
  registerError,
  regOtp,
  regOtpRefs,
  isRegistering,
  onOtpChange,
  onOtpKeyDown,
  onOtpPaste,
  onVerify,
  onResend,
  onEditDetails,
}) {
  return (
    <form onSubmit={onVerify} className="flex-col" style={{ textAlign: "left", gap: "var(--space-4)" }}>
      {registerInfo && (
        <div className="alert alert-info" style={{ padding: "var(--space-2) var(--space-3)", fontSize: "var(--fs-xs)" }}>
          <Mail size={15} style={{ flexShrink: 0 }} />
          <span>{registerInfo}</span>
        </div>
      )}

      {registerError && (
        <div className="alert alert-danger" style={{ padding: "var(--space-2) var(--space-3)", fontSize: "var(--fs-xs)" }}>
          <AlertCircle size={15} style={{ flexShrink: 0 }} />
          <span>{registerError}</span>
        </div>
      )}

      <div style={{ fontSize: "var(--fs-xs)", color: "#4B5563" }}>
        Verifying email: <strong style={{ color: "#111827" }}>{maskedRegEmail}</strong>
      </div>

      <div>
        <label style={{ ...cardLabelStyle, textAlign: "center", marginBottom: "12px" }}>
          6-Digit Email OTP
        </label>
        <OtpDigitsInput
          otp={regOtp}
          inputRefs={regOtpRefs}
          onChange={onOtpChange}
          onKeyDown={onOtpKeyDown}
          onPaste={onOtpPaste}
        />
      </div>

      <button
        type="submit"
        disabled={isRegistering}
        className="btn-primary"
        style={{ width: "100%", justifyContent: "center" }}
      >
        {isRegistering ? "Verifying..." : "Verify Email & Create Account"} <CheckCircle2 size={16} />
      </button>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "var(--fs-xs)" }}>
        <button
          type="button"
          disabled={isRegistering}
          onClick={onResend}
          style={{ background: "none", border: "none", color: "var(--color-primary)", fontWeight: "var(--fw-semibold)", cursor: "pointer", padding: 0 }}
        >
          Resend OTP
        </button>
        <button
          type="button"
          onClick={onEditDetails}
          style={{ background: "none", border: "none", color: "#4B5563", cursor: "pointer", padding: 0 }}
        >
          Edit registration details
        </button>
      </div>
    </form>
  );
}
