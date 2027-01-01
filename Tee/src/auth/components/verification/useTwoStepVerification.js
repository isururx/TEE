import { useEffect, useRef, useState } from "react";
import { authRequest, saveSession } from "../../authSession.js";
import {
  extractLockoutSeconds,
  formatVerificationTimer,
  resolveDashboardByRole,
} from "./verificationHelpers.js";

export function useTwoStepVerification({ email, onNavigate, onVerifySuccess }) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [resendTimer, setResendTimer] = useState(300);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);
  const [isVerifying, setIsVerifying] = useState(false);
  const [autoSubmitBlocked, setAutoSubmitBlocked] = useState(false);
  const [verificationMethod, setVerificationMethod] = useState(
    localStorage.getItem("verification_method") || "email"
  );
  const [maskedPhone, setMaskedPhone] = useState(
    localStorage.getItem("verification_phone") || "No phone number configured"
  );
  const [showMethodModal, setShowMethodModal] = useState(false);
  const [resendPopup, setResendPopup] = useState("");

  const ref0 = useRef(null);
  const ref1 = useRef(null);
  const ref2 = useRef(null);
  const ref3 = useRef(null);
  const ref4 = useRef(null);
  const ref5 = useRef(null);
  const inputRefs = [ref0, ref1, ref2, ref3, ref4, ref5];

  useEffect(() => {
    inputRefs[0]?.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!resendPopup) return;
    const timer = setTimeout(() => setResendPopup(""), 4000);
    return () => clearTimeout(timer);
  }, [resendPopup]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const interval = setInterval(() => setResendTimer((prev) => prev - 1), 1000);
    return () => clearInterval(interval);
  }, [resendTimer]);

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const interval = setInterval(
      () => setLockoutSeconds((prev) => (prev <= 1 ? 0 : prev - 1)),
      1000
    );
    return () => clearInterval(interval);
  }, [lockoutSeconds]);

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
      setError(`Too many incorrect attempts. Please wait ${formatVerificationTimer(lockoutSeconds)} before trying again.`);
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
      if (!data.success || !data.access_token) {
        setError("Invalid verification code. Please try again.");
        return;
      }
      saveSession({ access_token: data.access_token, user: data.user });
      sessionStorage.removeItem("login_challenge_id");
      if (data.needs_profile_completion) {
        localStorage.setItem("needs_profile_completion", "true");
        setSuccess("Verification successful! Please complete your profile...");
        setTimeout(() => { onVerifySuccess(); onNavigate("completeProfile"); }, 800);
        return;
      }
      localStorage.removeItem("needs_profile_completion");
      const targetDashboard = resolveDashboardByRole(data.user.role);
      setSuccess("Verification successful! Redirecting to Dashboard...");
      setTimeout(() => { onVerifySuccess(); onNavigate(targetDashboard); }, 800);
    } catch (err) {
      console.warn("Backend 2-step verification request warning:", err.message);
      const wait = extractLockoutSeconds(err);
      if (wait > 0) setLockoutSeconds(wait);
      setError(err.message || "Unable to connect to the server. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    setError("");
    const newOtp = [...otp];
    newOtp[index] = value.length > 1 ? value.slice(-1) : value;
    setOtp(newOtp);
    if (value && index < 5) inputRefs[index + 1]?.current?.focus();
    const joined = newOtp.join("");
    if (joined.length === 6 && !autoSubmitBlocked && !isVerifying && resendTimer > 0) {
      setAutoSubmitBlocked(true);
      verifyOtpCode(joined);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs[index - 1]?.current?.focus();
      const newOtp = [...otp];
      newOtp[index - 1] = "";
      setOtp(newOtp);
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs[index - 1]?.current?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      inputRefs[index + 1]?.current?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();
    if (!/^\d{6}$/.test(pastedData)) return;
    setOtp(pastedData.split(""));
    inputRefs[5]?.current?.focus();
    setError("");
    if (!autoSubmitBlocked && !isVerifying && resendTimer > 0) {
      setAutoSubmitBlocked(true);
      verifyOtpCode(pastedData);
    }
  };

  const handleLogin = async (e) => {
    e?.preventDefault();
    await verifyOtpCode(otp.join(""));
  };

  const switchVerificationMethod = async (method, label) => {
    const challengeId = sessionStorage.getItem("login_challenge_id");
    if (!challengeId) { setError("Your verification request has expired. Please log in again."); return; }
    setError(""); setSuccess("");
    try {
      const data = await authRequest("/resend-otp", { method: "POST", body: JSON.stringify({ challenge_id: challengeId, method }) });
      setVerificationMethod(method);
      setMaskedPhone(data.masked_phone || maskedPhone);
      localStorage.setItem("verification_delivery_status", data.delivery_status || "sent");
      localStorage.setItem("verification_method", method);
      localStorage.setItem("verification_phone", data.masked_phone || maskedPhone);
      localStorage.setItem("verification_email", data.masked_email || email);
      setOtp(["", "", "", "", "", ""]); setAutoSubmitBlocked(false); setResendTimer(300); setShowMethodModal(false);
      setSuccess(`A new verification code was sent using ${label}.`);
    } catch (err) {
      const wait = extractLockoutSeconds(err);
      if (wait > 0) setLockoutSeconds(wait);
      setError(err.message || "Unable to change the verification method.");
    }
  };

  const handleResend = async () => {
    if (resendTimer > 0 || lockoutSeconds > 0) return;
    setError(""); setSuccess("");
    const challengeId = sessionStorage.getItem("login_challenge_id");
    if (!challengeId) { setError("Your verification request has expired. Please return to Login."); return; }
    try {
      await authRequest("/resend-otp", { method: "POST", body: JSON.stringify({ challenge_id: challengeId, method: verificationMethod }) });
      setOtp(["", "", "", "", "", ""]); setAutoSubmitBlocked(false); setResendTimer(300);
      setResendPopup(`A new verification code has been sent to your ${verificationMethod === "email" ? "email" : "phone"}.`);
      inputRefs[0]?.current?.focus();
    } catch (err) {
      const wait = extractLockoutSeconds(err);
      if (wait > 0) setLockoutSeconds(wait);
      setError(err.message || "Unable to resend the verification code. Please try again.");
    }
  };

  return {
    otp, error, success, resendTimer, lockoutSeconds, isVerifying,
    verificationMethod, maskedPhone, showMethodModal, setShowMethodModal,
    resendPopup, setResendPopup, inputRefs, handleChange, handleKeyDown,
    handlePaste, handleLogin, switchVerificationMethod, handleResend,
  };
}
