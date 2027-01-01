import { Clock } from "lucide-react";

function formatTimer(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export default function ResetOtpStep({
  otp,
  otpRefs,
  resendTimer,
  loading,
  onOtpChange,
  onOtpKeyDown,
  onOtpPaste,
  onSubmit,
  onResend,
}) {
  return (
    <form onSubmit={onSubmit} className="flex-col" style={{ gap: "var(--space-5)" }}>
      <div
        className="flex-center"
        style={{
          gap: "var(--space-2)",
          fontSize: "var(--fs-sm)",
          color: resendTimer > 0 ? "#4B5563" : "var(--color-danger)",
          fontWeight: "var(--fw-medium)",
        }}
      >
        <Clock size={16} color={resendTimer > 0 ? "var(--color-primary)" : "var(--color-danger)"} />
        <span>
          {resendTimer > 0 ? `Code valid for: ${formatTimer(resendTimer)}` : "Code has expired. Please click Resend."}
        </span>
      </div>

      <div className="flex-center" style={{ gap: "var(--space-3)", justifyContent: "center" }}>
        {otp.map((digit, idx) => (
          <input
            key={idx}
            ref={otpRefs[idx]}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => onOtpChange(idx, e.target.value)}
            onKeyDown={(e) => onOtpKeyDown(idx, e)}
            onPaste={onOtpPaste}
            style={{
              width: 48,
              height: 48,
              borderRadius: "var(--radius-full)",
              background: digit ? "#FFFFFF" : "#EDF7ED",
              border: digit ? "2px solid var(--color-primary)" : "2px solid #C8E6C9",
              textAlign: "center",
              fontSize: "var(--fs-xl)",
              fontWeight: "var(--fw-bold)",
              color: "#111827",
              outline: "none",
              transition: "all var(--transition-fast)",
              boxShadow: digit ? "var(--shadow-card)" : "none",
              cursor: "text",
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "var(--color-primary)";
              e.target.style.background = "#FFFFFF";
              e.target.style.boxShadow = "0 0 0 3px rgba(46, 125, 50, 0.2)";
              e.target.style.transform = "scale(1.06)";
            }}
            onBlur={(e) => {
              e.target.style.transform = "scale(1)";
              e.target.style.borderColor = digit ? "var(--color-primary)" : "#C8E6C9";
              e.target.style.background = digit ? "#FFFFFF" : "#EDF7ED";
              e.target.style.boxShadow = digit ? "var(--shadow-card)" : "none";
            }}
            aria-label={`Digit ${idx + 1}`}
          />
        ))}
      </div>

      <button className="btn-primary" type="submit" disabled={loading || otp.join("").length !== 6} style={{ width: "100%", justifyContent: "center" }}>
        {loading ? "Verifying..." : "Verify code"}
      </button>

      <div style={{ display: "flex", justifyContent: "flex-start", alignItems: "center", fontSize: "var(--fs-xs)" }}>
        <button
          type="button"
          disabled={loading}
          onClick={onResend}
          style={{ background: "none", border: "none", color: "var(--color-primary)", fontWeight: "var(--fw-semibold)", cursor: loading ? "not-allowed" : "pointer", padding: 0 }}
        >
          Resend OTP
        </button>
      </div>
    </form>
  );
}
