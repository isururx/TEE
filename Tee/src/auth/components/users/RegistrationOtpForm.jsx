export default function RegistrationOtpForm({
  pendingEmail,
  otpInfo,
  submitError,
  otpCode,
  setOtpCode,
  isSubmitting,
  onSubmit,
  onEditDetails,
}) {
  return (
    <form onSubmit={onSubmit} className="card flex-col" style={{ gap: "var(--space-4)", padding: "var(--space-6)" }}>
      {otpInfo && <div className="alert alert-info" style={{ padding: "var(--space-3)" }}>{otpInfo}</div>}
      {submitError && <div className="alert alert-danger" style={{ padding: "var(--space-3)" }}>{submitError}</div>}
      <div className="form-group">
        <label className="form-label">6-Digit Email OTP ({pendingEmail})</label>
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          className="input-primary"
          placeholder="Enter 6-digit code"
          value={otpCode}
          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        />
      </div>
      <div className="flex-center gap-md">
        <button type="submit" disabled={isSubmitting} className="btn-primary" style={{ minWidth: 220, justifyContent: "center" }}>
          {isSubmitting ? "Verifying..." : "Verify Email & Create Account"}
        </button>
        <button type="button" className="btn-secondary" onClick={onEditDetails}>
          Edit Details
        </button>
      </div>
    </form>
  );
}
