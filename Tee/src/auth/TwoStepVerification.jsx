import {
  AlertCircle, ArrowRight, CheckCircle2, Clock, KeyRound, RefreshCw, ShieldCheck,
} from "lucide-react";
import Footer from "../common components/footer.jsx";
import OtpDigitsInput from "./components/verification/OtpDigitsInput.jsx";
import ResendToast from "./components/verification/ResendToast.jsx";
import { useTwoStepVerification } from "./components/verification/useTwoStepVerification.js";
import { formatVerificationTimer } from "./components/verification/verificationHelpers.js";
import VerificationMethodModal from "./components/verification/VerificationMethodModal.jsx";

export default function TwoStepVerification({
  email = "user***@gmail.com",
  onNavigate = () => {},
  onVerifySuccess = () => {},
}) {
  const {
    otp, error, success, resendTimer, lockoutSeconds, isVerifying,
    verificationMethod, maskedPhone, showMethodModal, setShowMethodModal,
    resendPopup, setResendPopup, inputRefs, handleChange, handleKeyDown,
    handlePaste, handleLogin, switchVerificationMethod, handleResend,
  } = useTwoStepVerification({ email, onNavigate, onVerifySuccess });

  const displayTarget =
    verificationMethod === "email"
      ? localStorage.getItem("verification_email") || email
      : maskedPhone;

  return (
    <div
      className="flex-col"
      style={{
        minHeight: "100vh",
        background: "linear-gradient(180deg, #E8F5E9 0%, #F1F8F2 40%, var(--color-bg) 100%)",
        justifyContent: "space-between",
      }}
    >
      <main
        className="flex-center"
        style={{ flex: 1, position: "relative", overflow: "hidden", padding: "var(--space-8) var(--space-4)" }}
      >
        <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
          <img src="/login-bg.png" alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <div style={{ position: "absolute", inset: 0, background: "rgba(248, 250, 247, 0.6)" }} />
        </div>

        <div
          className="glass-card"
          style={{
            position: "relative", zIndex: 1, maxWidth: 540, width: "100%", textAlign: "center",
            padding: "var(--space-8) var(--space-8)", boxShadow: "var(--shadow-modal)",
            borderRadius: "var(--radius-xl)", background: "rgba(255, 255, 255, 0.97)",
            backdropFilter: "blur(16px)", border: "1px solid rgba(255, 255, 255, 0.8)",
            colorScheme: "light",
          }}
        >
          <div
            className="flex-center"
            style={{
              width: 56, height: 56, borderRadius: "var(--radius-full)",
              background: "#EDF7ED", border: "2px solid #C8E6C9", margin: "0 auto var(--space-4)",
            }}
          >
            <ShieldCheck size={28} color="var(--color-primary)" />
          </div>

          <p style={{ margin: "0 0 var(--space-2) 0", fontSize: "var(--fs-sm)", color: "#4B5563" }}>
            We&apos;ve sent you the code to your {verificationMethod === "email" ? "email address" : "phone"}
          </p>
          <p style={{ fontSize: "var(--fs-base)", fontWeight: "var(--fw-semibold)", color: "#111827", margin: "0 0 var(--space-4) 0" }}>
            {displayTarget}
          </p>
          <h1 style={{ margin: "0 0 var(--space-6) 0", fontSize: "var(--fs-2xl)", fontWeight: "var(--fw-bold)", color: "#111827" }}>
            Enter 2 steps verification
          </h1>

          {error && (
            <div className="alert alert-danger" style={{ marginBottom: "var(--space-6)", textAlign: "left" }}>
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="alert alert-success" style={{ marginBottom: "var(--space-6)", textAlign: "left" }}>
              <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="flex-col" style={{ gap: "var(--space-6)" }}>
            <div
              className="flex-center"
              style={{
                gap: "var(--space-2)",
                fontSize: "var(--fs-sm)",
                color: resendTimer > 0 ? "#4B5563" : "var(--color-danger)",
                fontWeight: "var(--fw-medium)",
                marginBottom: "var(--space-1)",
              }}
            >
              <Clock size={16} color={resendTimer > 0 ? "var(--color-primary)" : "var(--color-danger)"} />
              <span>
                {resendTimer > 0
                  ? `Code valid for: ${formatVerificationTimer(resendTimer)}`
                  : "Code has expired. Please click Resend."}
              </span>
            </div>

            <OtpDigitsInput
              otp={otp}
              inputRefs={inputRefs}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
            />

            <div className="flex-center" style={{ gap: "var(--space-4)", justifyContent: "center", flexWrap: "wrap" }}>
              <button
                type="submit"
                disabled={isVerifying || lockoutSeconds > 0}
                className="btn-primary hover-lift"
                style={{ minWidth: 150, padding: "var(--space-3) var(--space-6)", fontSize: "var(--fs-sm)", letterSpacing: "0.03em", fontWeight: "var(--fw-semibold)" }}
              >
                {lockoutSeconds > 0 ? `WAIT ${formatVerificationTimer(lockoutSeconds)}` : isVerifying ? "VERIFYING..." : <>LOGIN <ArrowRight size={16} /></>}
              </button>

              <button
                type="button"
                onClick={handleResend}
                disabled={resendTimer > 0 || lockoutSeconds > 0}
                className="btn-secondary hover-lift"
                style={{
                  minWidth: 150,
                  padding: "var(--space-3) var(--space-6)",
                  fontSize: "var(--fs-sm)",
                  letterSpacing: "0.03em",
                  fontWeight: "var(--fw-semibold)",
                  cursor: resendTimer > 0 ? "not-allowed" : "pointer",
                  opacity: resendTimer > 0 ? 0.65 : 1,
                }}
              >
                <RefreshCw size={15} />
                RESEND
              </button>
            </div>
          </form>

          <div style={{ marginTop: "var(--space-6)", paddingTop: "var(--space-4)", borderTop: "1px solid var(--color-border)" }}>
            <button
              type="button"
              onClick={() => setShowMethodModal(true)}
              className="btn-ghost"
              style={{ color: "var(--color-primary)", fontSize: "var(--fs-sm)", fontWeight: "var(--fw-medium)", cursor: "pointer", padding: "var(--space-2) var(--space-3)", display: "inline-flex", alignItems: "center", gap: "var(--space-2)" }}
            >
              <KeyRound size={15} />
              Change verifying Method
            </button>
          </div>
        </div>
      </main>

      <Footer />

      <VerificationMethodModal
        isOpen={showMethodModal}
        email={email}
        maskedPhone={maskedPhone}
        verificationMethod={verificationMethod}
        onSelectMethod={switchVerificationMethod}
        onClose={() => setShowMethodModal(false)}
      />

      <ResendToast message={resendPopup} onClose={() => setResendPopup("")} />
    </div>
  );
}
