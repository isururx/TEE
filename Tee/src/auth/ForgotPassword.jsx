import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2, Clock, Eye, EyeOff, KeyRound, Leaf, Mail, ShieldCheck } from "lucide-react";
import Footer from "../common components/footer.jsx";
import { API_BASE_URL } from "../services/authFetch.js";

export default function ForgotPassword({ onNavigate = () => {} }) {
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const otpRefs = [useRef(null), useRef(null), useRef(null), useRef(null), useRef(null), useRef(null)];
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(300);

  useEffect(() => {
    if (step === "otp") {
      otpRefs[0]?.current?.focus();
    }
  }, [step]);

  useEffect(() => {
    if (step !== "otp" || resendTimer <= 0) return undefined;
    const interval = setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [step, resendTimer]);

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    setError("");
    const next = [...otp];
    next[index] = value.length > 1 ? value.slice(-1) : value;
    setOtp(next);
    if (value && index < 5) {
      otpRefs[index + 1]?.current?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace") {
      if (!otp[index] && index > 0) {
        otpRefs[index - 1]?.current?.focus();
        const next = [...otp];
        next[index - 1] = "";
        setOtp(next);
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      otpRefs[index - 1]?.current?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      otpRefs[index + 1]?.current?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").trim();
    if (/^\d{6}$/.test(pasted)) {
      setOtp(pasted.split(""));
      otpRefs[5]?.current?.focus();
      setError("");
    }
  };

  const request = async (path, body) => {
    const response = await fetch(`${API_BASE_URL}/api/auth/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.detail || data.message || "Something went wrong. Please try again.");
    return data;
  };

  const handleSendOtp = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      await request("forgot-password", { email: email.trim() });
      setOtp(["", "", "", "", "", ""]);
      setResendTimer(300);
      setStep("otp");
      setMessage("A password reset code has been sent to your email address.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    const code = otp.join("");
    if (code.length !== 6) {
      setError("Please enter all 6 digits of the verification code.");
      return;
    }
    if (resendTimer === 0) {
      setError("Verification code has expired. Please click Resend.");
      return;
    }
    setLoading(true);
    try {
      const data = await request("verify-reset-otp", { email: email.trim(), otp: code });
      if (!data.reset_token) throw new Error("The server did not return a reset token. Please try again.");
      setResetToken(data.reset_token);
      setStep("password");
      setMessage("Email verified. You can now create a new password.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (loading) return;
    setError("");
    setMessage("");
    setLoading(true);
    try {
      await request("forgot-password", { email: email.trim() });
      setOtp(["", "", "", "", "", ""]);
      setResendTimer(300);
      setMessage("A new verification code has been sent to your email.");
      otpRefs[0]?.current?.focus();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (newPassword !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await request("reset-password", { reset_token: resetToken, new_password: newPassword });
      setMessage("Your password has been reset successfully. Please log in with your new password.");
      setStep("complete");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const labelStyle = {
    display: "block",
    fontSize: "var(--fs-xs)",
    fontWeight: "var(--fw-semibold)",
    color: "#111827",
    marginBottom: "6px",
  };

  const inputStyle = {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px 16px",
    border: "1px solid #D1D5DB",
    borderRadius: "var(--radius-full)",
    background: "#F9FAFB",
    color: "#111827",
    fontSize: "var(--fs-sm)",
    outlineColor: "var(--color-primary)",
  };

  return (
    <div className="flex-col" style={{ minHeight: "100vh", background: "var(--color-bg)" }}>
      <main className="flex-center" style={{ flex: 1, padding: "var(--space-8) var(--space-4)", position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
          <img src="/login-bg.png" alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <div style={{ position: "absolute", inset: 0, background: "rgba(248, 250, 247, 0.6)" }} />
        </div>

        <section
          className="glass-card"
          style={{
            position: "relative",
            zIndex: 1,
            width: "100%",
            maxWidth: 440,
            padding: "var(--space-8)",
            background: "rgba(255,255,255,0.97)",
            boxShadow: "var(--shadow-modal)",
            colorScheme: "light",
          }}
        >
          <div
            className="flex-center"
            style={{
              width: 56,
              height: 56,
              borderRadius: "var(--radius-full)",
              background: "#EDF7ED",
              border: "2px solid #C8E6C9",
              margin: "0 auto var(--space-4)",
            }}
          >
            {step === "email" ? <Mail size={26} color="var(--color-primary)" /> : step === "otp" ? <ShieldCheck size={26} color="var(--color-primary)" /> : step === "password" ? <KeyRound size={26} color="var(--color-primary)" /> : <CheckCircle2 size={26} color="var(--color-primary)" />}
          </div>
          <h1
            style={{
              textAlign: "center",
              margin: "0 0 var(--space-2) 0",
              fontSize: "var(--fs-2xl)",
              fontWeight: "var(--fw-bold)",
              color: "#111827",
            }}
          >
            {step === "email" ? "Forgot Password?" : step === "otp" ? "Verify Your Email" : step === "password" ? "Create New Password" : "Password Reset Complete"}
          </h1>
          <p style={{ textAlign: "center", margin: "0 0 var(--space-6) 0", color: "#4B5563", fontSize: "var(--fs-sm)" }}>
            {step === "email" ? "Enter your registered email address to receive a reset code." : step === "otp" ? `Enter the 6-digit code sent to ${email}.` : step === "password" ? "Choose a new password for your TEE account." : "Your account password has been updated."}
          </p>

          {error && <div className="alert alert-danger" role="alert" style={{ marginBottom: "var(--space-4)" }}>{error}</div>}
          {message && <div className="alert alert-success" role="status" style={{ marginBottom: "var(--space-4)" }}>{message}</div>}

          {step === "email" && (
            <form onSubmit={handleSendOtp} className="flex-col" style={{ gap: "var(--space-4)" }}>
              <label style={labelStyle} htmlFor="reset-email">Email address</label>
              <input id="reset-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your registered email" style={inputStyle} />
              <button className="btn-primary" type="submit" disabled={loading} style={{ width: "100%", justifyContent: "center" }}>{loading ? "Sending code..." : "Send reset code"}</button>
            </form>
          )}

          {step === "otp" && (
            <form onSubmit={handleVerifyOtp} className="flex-col" style={{ gap: "var(--space-5)" }}>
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
                  {resendTimer > 0
                    ? `Code valid for: ${formatTimer(resendTimer)}`
                    : "Code has expired. Please click Resend."}
                </span>
              </div>
              <div
                className="flex-center"
                style={{
                  gap: "var(--space-3)",
                  justifyContent: "center",
                }}
              >
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={otpRefs[idx]}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    onPaste={handleOtpPaste}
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
                      if (!digit) {
                        e.target.style.borderColor = "#C8E6C9";
                        e.target.style.background = "#EDF7ED";
                        e.target.style.boxShadow = "none";
                      } else {
                        e.target.style.boxShadow = "var(--shadow-card)";
                      }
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
                  onClick={handleResendOtp}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--color-primary)",
                    fontWeight: "var(--fw-semibold)",
                    cursor: loading ? "not-allowed" : "pointer",
                    padding: 0,
                  }}
                >
                  Resend OTP
                </button>
              </div>
            </form>
          )}

          {step === "password" && (
            <form onSubmit={handleResetPassword} className="flex-col" style={{ gap: "var(--space-4)" }}>
              <label style={labelStyle} htmlFor="new-password">New password</label>
              <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                <input id="new-password" type={showNewPassword ? "text" : "password"} required autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Enter new password" style={{ ...inputStyle, paddingRight: 40 }} />
                <button type="button" onClick={() => setShowNewPassword((p) => !p)} aria-label={showNewPassword ? "Hide password" : "Show password"} style={{ position: "absolute", right: 12, background: "none", border: "none", padding: 4, display: "flex", alignItems: "center", color: "#6B7280", cursor: "pointer" }}>
                  {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <label style={labelStyle} htmlFor="confirm-password">Confirm new password</label>
              <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                <input id="confirm-password" type={showConfirmPassword ? "text" : "password"} required autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Re-enter new password" style={{ ...inputStyle, paddingRight: 40 }} />
                <button type="button" onClick={() => setShowConfirmPassword((p) => !p)} aria-label={showConfirmPassword ? "Hide password" : "Show password"} style={{ position: "absolute", right: 12, background: "none", border: "none", padding: 4, display: "flex", alignItems: "center", color: "#6B7280", cursor: "pointer" }}>
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <button className="btn-primary" type="submit" disabled={loading} style={{ width: "100%", justifyContent: "center" }}>{loading ? "Updating password..." : "Reset password"}</button>
            </form>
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
