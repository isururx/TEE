import { useEffect, useRef, useState } from "react";
import { CheckCircle2, KeyRound, Leaf, Mail, ShieldCheck } from "lucide-react";
import Footer from "../common components/footer.jsx";
import { API_BASE_URL } from "../services/authFetch.js";
import ResetOtpStep from "./components/password/ResetOtpStep.jsx";
import ResetPasswordStep from "./components/password/ResetPasswordStep.jsx";

const LABEL_STYLE = { display: "block", fontSize: "var(--fs-xs)", fontWeight: "var(--fw-semibold)", color: "#111827", marginBottom: "6px" };
const INPUT_STYLE = { width: "100%", boxSizing: "border-box", padding: "11px 16px", border: "1px solid #D1D5DB", borderRadius: "var(--radius-full)", background: "#F9FAFB", color: "#111827", fontSize: "var(--fs-sm)", outlineColor: "var(--color-primary)" };

export default function ForgotPassword({ onNavigate = () => {} }) {
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const ref0 = useRef(null); const ref1 = useRef(null); const ref2 = useRef(null);
  const ref3 = useRef(null); const ref4 = useRef(null); const ref5 = useRef(null);
  const otpRefs = [ref0, ref1, ref2, ref3, ref4, ref5];

  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(300);

  useEffect(() => {
    if (step === "otp") ref0.current?.focus();
  }, [step]);

  useEffect(() => {
    if (step !== "otp" || resendTimer <= 0) return undefined;
    const interval = setInterval(() => setResendTimer((prev) => (prev > 0 ? prev - 1 : 0)), 1000);
    return () => clearInterval(interval);
  }, [step, resendTimer]);

  const request = async (path, body) => {
    const response = await fetch(`${API_BASE_URL}/api/auth/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.detail || data.message || "Something went wrong. Please try again.");
    return data;
  };

  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    setError("");
    const next = [...otp];
    next[index] = value.length > 1 ? value.slice(-1) : value;
    setOtp(next);
    if (value && index < 5) otpRefs[index + 1]?.current?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs[index - 1]?.current?.focus();
      const next = [...otp]; next[index - 1] = ""; setOtp(next);
    } else if (e.key === "ArrowLeft" && index > 0) otpRefs[index - 1]?.current?.focus();
    else if (e.key === "ArrowRight" && index < 5) otpRefs[index + 1]?.current?.focus();
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").trim();
    if (/^\d{6}$/.test(pasted)) { setOtp(pasted.split("")); ref5.current?.focus(); setError(""); }
  };

  const handleSendOtp = async (event) => {
    event.preventDefault(); setError(""); setMessage(""); setLoading(true);
    try {
      await request("forgot-password", { email: email.trim() });
      setOtp(["", "", "", "", "", ""]); setResendTimer(300); setStep("otp");
      setMessage("A password reset code has been sent to your email address.");
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  const handleVerifyOtp = async (event) => {
    event.preventDefault(); setError(""); setMessage("");
    const code = otp.join("");
    if (code.length !== 6) { setError("Please enter all 6 digits of the verification code."); return; }
    if (resendTimer === 0) { setError("Verification code has expired. Please click Resend."); return; }
    setLoading(true);
    try {
      const data = await request("verify-reset-otp", { email: email.trim(), otp: code });
      if (!data.reset_token) throw new Error("The server did not return a reset token. Please try again.");
      setResetToken(data.reset_token); setStep("password"); setMessage("Email verified. You can now create a new password.");
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  const handleResendOtp = async () => {
    if (loading) return; setError(""); setMessage(""); setLoading(true);
    try {
      await request("forgot-password", { email: email.trim() });
      setOtp(["", "", "", "", "", ""]); setResendTimer(300); setMessage("A new verification code has been sent to your email.");
      ref0.current?.focus();
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  const handleResetPassword = async (event) => {
    event.preventDefault(); setError(""); setMessage("");
    if (newPassword !== confirmPassword) { setError("The passwords do not match."); return; }
    setLoading(true);
    try {
      await request("reset-password", { reset_token: resetToken, new_password: newPassword });
      setMessage("Your password has been reset successfully. Please log in with your new password.");
      setStep("complete"); setNewPassword(""); setConfirmPassword("");
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  const StepIcon = step === "email" ? Mail : step === "otp" ? ShieldCheck : step === "password" ? KeyRound : CheckCircle2;
  const heading = step === "email" ? "Forgot Password?" : step === "otp" ? "Verify Your Email" : step === "password" ? "Create New Password" : "Password Reset Complete";
  const subtext = step === "email" ? "Enter your registered email address to receive a reset code." : step === "otp" ? `Enter the 6-digit code sent to ${email}.` : step === "password" ? "Choose a new password for your TEE account." : "Your account password has been updated.";

  return (
    <div className="flex-col" style={{ minHeight: "100vh", background: "var(--color-bg)" }}>
      <main className="flex-center" style={{ flex: 1, padding: "var(--space-8) var(--space-4)", position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
          <img src="/login-bg.png" alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <div style={{ position: "absolute", inset: 0, background: "rgba(248, 250, 247, 0.6)" }} />
        </div>
        <section className="glass-card" style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 440, padding: "var(--space-8)", background: "rgba(255,255,255,0.97)", boxShadow: "var(--shadow-modal)", colorScheme: "light" }}>
          <div className="flex-center" style={{ width: 56, height: 56, borderRadius: "var(--radius-full)", background: "#EDF7ED", border: "2px solid #C8E6C9", margin: "0 auto var(--space-4)" }}>
            <StepIcon size={26} color="var(--color-primary)" />
          </div>
          <h1 style={{ textAlign: "center", margin: "0 0 var(--space-2) 0", fontSize: "var(--fs-2xl)", fontWeight: "var(--fw-bold)", color: "#111827" }}>{heading}</h1>
          <p style={{ textAlign: "center", margin: "0 0 var(--space-6) 0", color: "#4B5563", fontSize: "var(--fs-sm)" }}>{subtext}</p>
          {error && <div className="alert alert-danger" role="alert" style={{ marginBottom: "var(--space-4)" }}>{error}</div>}
          {message && <div className="alert alert-success" role="status" style={{ marginBottom: "var(--space-4)" }}>{message}</div>}

          {step === "email" && (
            <form onSubmit={handleSendOtp} className="flex-col" style={{ gap: "var(--space-4)" }}>
              <label style={LABEL_STYLE} htmlFor="reset-email">Email address</label>
              <input id="reset-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your registered email" style={INPUT_STYLE} />
              <button className="btn-primary" type="submit" disabled={loading} style={{ width: "100%", justifyContent: "center" }}>{loading ? "Sending code..." : "Send reset code"}</button>
            </form>
          )}
          {step === "otp" && (
            <ResetOtpStep otp={otp} otpRefs={otpRefs} resendTimer={resendTimer} loading={loading} onOtpChange={handleOtpChange} onOtpKeyDown={handleOtpKeyDown} onOtpPaste={handleOtpPaste} onSubmit={handleVerifyOtp} onResend={handleResendOtp} />
          )}
          {step === "password" && (
            <ResetPasswordStep newPassword={newPassword} setNewPassword={setNewPassword} confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword} loading={loading} labelStyle={LABEL_STYLE} inputStyle={INPUT_STYLE} onSubmit={handleResetPassword} />
          )}
          {step === "complete" && (
            <button className="btn-primary" type="button" onClick={() => onNavigate("login")} style={{ width: "100%", justifyContent: "center" }}>Back to Login</button>
          )}
          {step !== "complete" && (
            <button type="button" onClick={() => onNavigate("login")} className="btn-ghost" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "var(--space-2)", width: "100%", marginTop: "var(--space-4)", color: "#111827", fontWeight: "var(--fw-semibold)" }}>
              Back to Login
            </button>
          )}
          <div className="flex-center" style={{ gap: 6, marginTop: "var(--space-6)", color: "#6B7280", fontSize: "var(--fs-xs)" }}>
            <Leaf size={13} color="var(--color-primary)" /> TEE Estate Management
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
