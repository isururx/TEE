import React, { useState, useRef, useEffect } from "react";
import {
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
  Mail,
  Smartphone,
  KeyRound,
  X,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import Footer from "../common components/footer.jsx";
import { API_BASE_URL } from "../services/authFetch.js";
import { authRequest, saveSession } from "./authSession.js";

/**
 * TwoStepVerification
 * 2-Step Verification / OTP Screen fully styled with index.css classes & design tokens.
 *
 * Props:
 *  - email: string (default: "user***@gmail.com")
 *  - onNavigate: (pageKey: string) => void
 *  - onVerifySuccess: () => void
 */
export default function TwoStepVerification({
  email = "user***@gmail.com",
  onNavigate = () => { },
  onVerifySuccess = () => { },
}) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [resendTimer, setResendTimer] = useState(300);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);
  const [isVerifying, setIsVerifying] = useState(false);
  const [autoSubmitBlocked, setAutoSubmitBlocked] = useState(false);
  const [verificationMethod, setVerificationMethod] = useState(localStorage.getItem("verification_method") || "email");
  const [maskedPhone, setMaskedPhone] = useState(localStorage.getItem("verification_phone") || "No phone number configured");
  const [showMethodModal, setShowMethodModal] = useState(false);
  const [resendPopup, setResendPopup] = useState("");

  const methods = [
    { id: "email", label: "Email Verification", detail: `Send code to ${localStorage.getItem("verification_email") || email}`, icon: Mail },
    { id: "sms", label: "SMS Verification", detail: `Send code to ${maskedPhone || localStorage.getItem("verification_phone") || "your registered phone"}`, icon: Smartphone },
  ];

  const inputRefs = [useRef(null), useRef(null), useRef(null), useRef(null), useRef(null), useRef(null)];

  // Auto-focus first input on initial mount
  useEffect(() => {
    inputRefs[0]?.current?.focus();
  }, []);

  useEffect(() => {
    if (!resendPopup) return;
    const timer = setTimeout(() => setResendPopup(""), 4000);
    return () => clearTimeout(timer);
  }, [resendPopup]);

  // Resend countdown timer
  useEffect(() => {
    if (resendTimer > 0) {
      const interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [resendTimer]);

  // Progressive lockout countdown timer
  useEffect(() => {
    if (lockoutSeconds > 0) {
      const interval = setInterval(() => {
        setLockoutSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [lockoutSeconds]);

  // Helper to format seconds into mm:ss
  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Handle single digit input
  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;

    setError("");
    const newOtp = [...otp];

    if (value.length > 1) {
      newOtp[index] = value.slice(-1);
    } else {
      newOtp[index] = value;
    }

    setOtp(newOtp);

    // Auto advance to next input if filled
    if (value && index < 5) {
      inputRefs[index + 1]?.current?.focus();
    }

    const joined = newOtp.join("");
    if (joined.length === 6 && !autoSubmitBlocked && !isVerifying && resendTimer > 0) {
      setAutoSubmitBlocked(true);
      verifyOtpCode(joined);
    }
  };

  // Handle Backspace & Arrow navigation
  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace") {
      if (!otp[index] && index > 0) {
        inputRefs[index - 1]?.current?.focus();
        const newOtp = [...otp];
        newOtp[index - 1] = "";
        setOtp(newOtp);
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs[index - 1]?.current?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      inputRefs[index + 1]?.current?.focus();
    }
  };

  // Handle Pasting full OTP code
  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();
    if (/^\d{6}$/.test(pastedData)) {
      const digits = pastedData.split("");
      setOtp(digits);
      inputRefs[5]?.current?.focus();
      setError("");
      if (!autoSubmitBlocked && !isVerifying && resendTimer > 0) {
        setAutoSubmitBlocked(true);
        verifyOtpCode(pastedData);
      }
    }
  };

  const verifyOtpCode = async (code) => {
    if (code.length < 6) {
      setError("Please enter all 6 digits of the verification code.");
      return;
    }

    if (resendTimer === 0) {
      setError("Verification code has expired. Please click RESEND to get a new code.");
      return;
    }

    if (lockoutSeconds > 0) {
      setError(`Too many incorrect attempts. Please wait ${formatTimer(lockoutSeconds)} before trying again.`);
      return;
    }

    setIsVerifying(true);
    setError("");

    try {
      const challengeId = sessionStorage.getItem("login_challenge_id");
      if (!challengeId) throw new Error("Your verification request has expired. Please log in again.");

      const data = await authRequest("/verify-2fa", {
        method: "POST",
        body: JSON.stringify({ challenge_id: challengeId, otp: code }),
      });

      if (data.success && data.access_token) {

        const normalizedUser = data.user;
        saveSession({ access_token: data.access_token, user: normalizedUser });
        sessionStorage.removeItem("login_challenge_id");
        const role = normalizedUser.role;

        if (data.needs_profile_completion) {
          localStorage.setItem("needs_profile_completion", "true");
          setSuccess("Verification successful! Please complete your profile...");
          setTimeout(() => {
            onVerifySuccess();
            onNavigate("completeProfile");
          }, 800);
          return;
        }
        localStorage.removeItem("needs_profile_completion");

        // Determine corresponding dashboard based on role
        const roleLower = (role || "").toLowerCase();
        let targetDashboard = "dashboard";
        if (roleLower.includes("admin")) {
          targetDashboard = "adminDashboard";
        } else if (roleLower.includes("supervisor")) {
          targetDashboard = "supervisorDashboard";
        } else if (roleLower.includes("manager")) {
          targetDashboard = "managerDashboard";
        } else if (roleLower.includes("worker")) {
          targetDashboard = "workerDashboard";
        }

        setSuccess("Verification successful! Redirecting to Dashboard...");
        setTimeout(() => {
          onVerifySuccess();
          onNavigate(targetDashboard);
        }, 800);
      } else {
        setError("Invalid verification code. Please try again.");
      }
    } catch (err) {
      console.warn("Backend 2-step verification request warning:", err.message);
      if (err.status === 429) {
        const match = (err.message || "").match(/(\d+)\s*seconds/i);
        const waitSecs = err.retryAfter || (match ? Number(match[1]) : 60);
        setLockoutSeconds(waitSecs);
      }
      setError(err.message || "Unable to connect to the server. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  // Handle Submit / Login verification via button click
  const handleLogin = async (e) => {
    e?.preventDefault();
    await verifyOtpCode(otp.join(""));
  };

  const switchVerificationMethod = async (method, label) => {
    const challengeId = sessionStorage.getItem("login_challenge_id");
    if (!challengeId) {
      setError("Your verification request has expired. Please log in again.");
      return;
    }

    setError("");
    setSuccess("");
    try {
      const data = await authRequest("/resend-otp", {
        method: "POST",
        body: JSON.stringify({ challenge_id: challengeId, method }),
      });
      setVerificationMethod(method);
      setMaskedPhone(data.masked_phone || maskedPhone);
      localStorage.setItem("verification_delivery_status", data.delivery_status || "sent");
      localStorage.setItem("verification_method", method);
      localStorage.setItem("verification_phone", data.masked_phone || maskedPhone);
      localStorage.setItem("verification_email", data.masked_email || email);
      setOtp(["", "", "", "", "", ""]);
      setAutoSubmitBlocked(false);
      setResendTimer(300);
      setShowMethodModal(false);
      setSuccess(`A new verification code was sent using ${label}.`);
    } catch (err) {
      if (err.status === 429) {
        const match = (err.message || "").match(/(\d+)\s*seconds/i);
        setLockoutSeconds(err.retryAfter || (match ? Number(match[1]) : 60));
      }
      setError(err.message || "Unable to change the verification method.");
    }
  };

  // Handle Resend Code -> stay on page and show popup message
  const handleResend = async () => {
    if (resendTimer > 0 || lockoutSeconds > 0) return;

    setError("");
    setSuccess("");
    const challengeId = sessionStorage.getItem("login_challenge_id");
    if (!challengeId) {
      setError("Your verification request has expired. Please return to Login.");
      return;
    }

    try {
      await authRequest("/resend-otp", {
        method: "POST",
        body: JSON.stringify({ challenge_id: challengeId, method: verificationMethod }),
      });
      setAutoSubmitBlocked(false);

      setOtp(["", "", "", "", "", ""]);
      setAutoSubmitBlocked(false);
      setResendTimer(300);
      setResendPopup(
        `A new verification code has been sent to your ${verificationMethod === "email" ? "email" : "phone"}.`
      );
      inputRefs[0]?.current?.focus();
    } catch (err) {
      if (err.status === 429) {
        const match = (err.message || "").match(/(\d+)\s*seconds/i);
        setLockoutSeconds(err.retryAfter || (match ? Number(match[1]) : 60));
      }
      setError(err.message || "Unable to resend the verification code. Please try again.");
    }
  };

  return (
    <div
      className="flex-col"
      style={{
        minHeight: "100vh",
        background: "linear-gradient(180deg, #E8F5E9 0%, #F1F8F2 40%, var(--color-bg) 100%)",
        justifyContent: "space-between",
      }}
    >
      {/* ---- Main Verification Section ---- */}
      <main
        className="flex-center"
        style={{
          flex: 1,
          position: "relative",
          overflow: "hidden",
          padding: "var(--space-8) var(--space-4)",
        }}
      >
        <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
          <img src="/login-bg.png" alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <div style={{ position: "absolute", inset: 0, background: "rgba(248, 250, 247, 0.6)" }} />
        </div>

        {/* Verification Card with index.css .glass-card styling */}
        <div
          className="glass-card"
          style={{
            position: "relative",
            zIndex: 1,
            maxWidth: 540,
            width: "100%",
            textAlign: "center",
            padding: "var(--space-8) var(--space-8)",
            boxShadow: "var(--shadow-modal)",
            borderRadius: "var(--radius-xl)",
            background: "rgba(255, 255, 255, 0.97)",
            backdropFilter: "blur(16px)",
            border: "1px solid rgba(255, 255, 255, 0.8)",
            colorScheme: "light",
          }}
        >
          {/* Top Security Badge */}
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
            <ShieldCheck size={28} color="var(--color-primary)" />
          </div>

          {/* Subtitle / Email Notice */}
          <p
            style={{
              margin: "0 0 var(--space-2) 0",
              fontSize: "var(--fs-sm)",
              color: "#4B5563",
            }}
          >
            We've sent you the code to your {verificationMethod === "email" ? "email address" : "phone"}
          </p>
          <p
            style={{
              fontSize: "var(--fs-base)",
              fontWeight: "var(--fw-semibold)",
              color: "#111827",
              margin: "0 0 var(--space-4) 0",
            }}
          >
            {verificationMethod === "email" ? (localStorage.getItem("verification_email") || email) : maskedPhone}
          </p>

          {/* Main Heading */}
          <h1
            style={{
              margin: "0 0 var(--space-6) 0",
              fontSize: "var(--fs-2xl)",
              fontWeight: "var(--fw-bold)",
              color: "#111827",
            }}
          >
            Enter 2 steps verification
          </h1>

          {/* Error Alert */}
          {error && (
            <div className="alert alert-danger" style={{ marginBottom: "var(--space-6)", textAlign: "left" }}>
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          {/* Success Alert */}
          {success && (
            <div className="alert alert-success" style={{ marginBottom: "var(--space-6)", textAlign: "left" }}>
              <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
              <span>{success}</span>
            </div>
          )}

          {/* 6 Compact Circular OTP Input Slots */}
          <form onSubmit={handleLogin} className="flex-col" style={{ gap: "var(--space-6)" }}>
            {/* Live Countdown Timer Badge */}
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
                  ref={inputRefs[idx]}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  onPaste={handlePaste}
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

            {/* Action Buttons: LOGIN & RESEND */}
            <div
              className="flex-center"
              style={{
                gap: "var(--space-4)",
                justifyContent: "center",
                flexWrap: "wrap",
              }}
            >
              {/* LOGIN Button */}
              <button
                type="submit"
                disabled={isVerifying || lockoutSeconds > 0}
                className="btn-primary hover-lift"
                style={{
                  minWidth: 150,
                  padding: "var(--space-3) var(--space-6)",
                  fontSize: "var(--fs-sm)",
                  letterSpacing: "0.03em",
                  fontWeight: "var(--fw-semibold)",
                }}
              >
                {lockoutSeconds > 0 ? (
                  `WAIT ${formatTimer(lockoutSeconds)}`
                ) : isVerifying ? (
                  "VERIFYING..."
                ) : (
                  <>
                    LOGIN <ArrowRight size={16} />
                  </>
                )}
              </button>

              {/* RESEND Button */}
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

          {/* Change Verification Method Link */}
          <div style={{ marginTop: "var(--space-6)", paddingTop: "var(--space-4)", borderTop: "1px solid var(--color-border)" }}>
            <button
              type="button"
              onClick={() => setShowMethodModal(true)}
              className="btn-ghost"
              style={{
                color: "var(--color-primary)",
                fontSize: "var(--fs-sm)",
                fontWeight: "var(--fw-medium)",
                cursor: "pointer",
                padding: "var(--space-2) var(--space-3)",
                display: "inline-flex",
                alignItems: "center",
                gap: "var(--space-2)",
              }}
            >
              <KeyRound size={15} />
              Change verifying Method
            </button>
          </div>
        </div>
      </main>

      {/* ---- Footer ---- */}
      <Footer />

      {/* ---- Change Verification Method Modal (Using index.css modal classes) ---- */}
      {showMethodModal && (
        <div className="modal-backdrop" onClick={() => setShowMethodModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>
            <div className="modal-header">
              <h2 className="section-title" style={{ margin: 0 }}>
                Choose Verification Method
              </h2>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setShowMethodModal(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-col gap-sm" style={{ padding: "var(--space-2) 0 var(--space-4)" }}>
              {methods.map(({ id, label, detail, icon: Icon }) => {
                const isSelected = verificationMethod === id;
                return (
                  <label
                    key={id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "var(--space-3)",
                      padding: "var(--space-3) var(--space-4)",
                      borderRadius: "var(--radius-md)",
                      border: isSelected ? "2px solid var(--color-primary)" : "1px solid var(--color-border)",
                      background: isSelected ? "var(--color-hover-green)" : "var(--color-card)",
                      cursor: "pointer",
                      transition: "all var(--transition-fast)",
                    }}
                  >
                    <input
                      type="radio"
                      name="method"
                      value={id}
                      className="radio-primary"
                      checked={isSelected}
                      onChange={() => {
                        switchVerificationMethod(id, label);
                      }}
                    />
                    <Icon size={18} color={isSelected ? "var(--color-primary)" : "var(--color-text-secondary)"} />
                    <div>
                      <div
                        style={{
                          fontWeight: isSelected ? "var(--fw-semibold)" : "var(--fw-medium)",
                          fontSize: "var(--fs-sm)",
                          color: "var(--color-text-primary)",
                        }}
                      >
                        {label}
                      </div>
                      <div style={{ fontSize: "var(--fs-xs)", color: "var(--color-text-secondary)", marginTop: 2 }}>
                        {detail}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowMethodModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {resendPopup && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: "fixed",
            top: 24,
            right: 24,
            zIndex: 1100,
            display: "flex",
            alignItems: "center",
            gap: "10px",
            maxWidth: 380,
            padding: "12px 16px",
            borderRadius: "12px",
            background: "#ECFDF5",
            border: "1px solid #86EFAC",
            color: "#166534",
            boxShadow: "0 10px 25px rgba(22, 101, 52, 0.16)",
            fontSize: "var(--fs-sm)",
            fontWeight: "var(--fw-medium)",
          }}
        >
          <CheckCircle2 size={18} style={{ flexShrink: 0, color: "#16A34A" }} />
          <span style={{ flex: 1 }}>{resendPopup}</span>
          <button
            type="button"
            onClick={() => setResendPopup("")}
            aria-label="Close popup"
            style={{
              background: "none",
              border: "none",
              padding: 2,
              display: "flex",
              alignItems: "center",
              color: "#166534",
              cursor: "pointer",
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
