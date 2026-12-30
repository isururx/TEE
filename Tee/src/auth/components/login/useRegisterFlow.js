import { useEffect, useRef, useState } from "react";
import { API_BASE_URL } from "../../../services/authFetch.js";
import { INITIAL_REGISTER_FORM, validateRegisterForm } from "./loginStyles.js";

export function useRegisterFlow({ onRegistered }) {
  const [registerForm, setRegisterForm] = useState(INITIAL_REGISTER_FORM);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegRepeatPassword, setShowRegRepeatPassword] = useState(false);
  const [registerError, setRegisterError] = useState("");
  const [registerFieldErrors, setRegisterFieldErrors] = useState({});
  const [registerInfo, setRegisterInfo] = useState("");
  const [pendingRegEmail, setPendingRegEmail] = useState("");
  const [maskedRegEmail, setMaskedRegEmail] = useState("");
  const [regOtp, setRegOtp] = useState(["", "", "", "", "", ""]);
  const [isRegistering, setIsRegistering] = useState(false);

  const r0 = useRef(null), r1 = useRef(null), r2 = useRef(null);
  const r3 = useRef(null), r4 = useRef(null), r5 = useRef(null);
  const regOtpRefs = [r0, r1, r2, r3, r4, r5];

  useEffect(() => {
    if (pendingRegEmail) regOtpRefs[0]?.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingRegEmail]);

  const resetRegisterFeedback = () => {
    setRegisterError("");
    setRegisterFieldErrors({});
    setRegisterInfo("");
  };

  const updateRegisterField = (field) => (e) => {
    const val = e.target.value;
    setRegisterForm((prev) => ({ ...prev, [field]: val }));
    setRegisterFieldErrors((prev) => {
      if (!prev[field] && !(field === "password" && prev.repeatPassword)) return prev;
      const next = { ...prev };
      delete next[field];
      if (field === "password") delete next.repeatPassword;
      return next;
    });
  };

  const handleClearRegister = () => {
    setRegisterForm(INITIAL_REGISTER_FORM);
    resetRegisterFeedback();
    setShowRegPassword(false);
    setShowRegRepeatPassword(false);
  };

  const handleRegOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    setRegisterError("");
    const next = [...regOtp];
    next[index] = value.length > 1 ? value.slice(-1) : value;
    setRegOtp(next);
    if (value && index < 5) regOtpRefs[index + 1]?.current?.focus();
  };

  const handleRegOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !regOtp[index] && index > 0) {
      regOtpRefs[index - 1]?.current?.focus();
      const next = [...regOtp];
      next[index - 1] = "";
      setRegOtp(next);
    } else if (e.key === "ArrowLeft" && index > 0) {
      regOtpRefs[index - 1]?.current?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      regOtpRefs[index + 1]?.current?.focus();
    }
  };

  const handleRegOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").trim();
    if (!/^\d{6}$/.test(pasted)) return;
    setRegOtp(pasted.split(""));
    regOtpRefs[5]?.current?.focus();
    setRegisterError("");
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegisterError("");
    const { fieldErrors, emailTrimmed, nicTrimmed, phoneTrimmed } = validateRegisterForm(registerForm);
    if (Object.keys(fieldErrors).length > 0) {
      setRegisterFieldErrors(fieldErrors);
      setRegisterError("Please fix the highlighted required fields.");
      return;
    }
    setRegisterFieldErrors({});
    setIsRegistering(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: registerForm.username.trim(),
          first_name: registerForm.firstName.trim() || null,
          last_name: registerForm.lastName.trim() || null,
          email: emailTrimmed,
          nic: nicTrimmed,
          address: registerForm.address.trim() || null,
          dob: registerForm.dob || null,
          phone_num: phoneTrimmed,
          role: registerForm.role,
          gender: registerForm.gender || null,
          password: registerForm.password,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const detail = data.detail || "Unable to create account. Please check your details.";
        const lower = String(detail).toLowerCase();
        const serverErrors = {};
        if (lower.includes("nic")) serverErrors.nic = detail;
        else if (lower.includes("email")) serverErrors.email = detail;
        else if (lower.includes("username")) serverErrors.username = detail;
        else if (lower.includes("phone")) serverErrors.phone1 = detail;
        if (Object.keys(serverErrors).length > 0) setRegisterFieldErrors(serverErrors);
        setRegisterError(detail);
        return;
      }
      setPendingRegEmail(data.email || emailTrimmed.toLowerCase());
      setMaskedRegEmail(data.masked_email || emailTrimmed);
      setRegOtp(["", "", "", "", "", ""]);
      setRegisterInfo(data.message || "A 6-digit verification code has been sent to your email. Enter the code to create your account.");
    } catch (err) {
      console.warn("Backend register request warning:", err.message);
      setRegisterError("Unable to connect to the server. Please try again.");
    } finally {
      setIsRegistering(false);
    }
  };

  const handleVerifyRegistrationOtp = async (e) => {
    e.preventDefault();
    setRegisterError("");
    const code = regOtp.join("");
    if (!/^\d{6}$/.test(code)) {
      setRegisterError("Please enter the 6-digit verification code sent to your email.");
      return;
    }
    setIsRegistering(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/verify-registration-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: pendingRegEmail, otp: code }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) { setRegisterError(data.detail || "Invalid or expired verification code."); return; }
      const createdUsername = data.username || registerForm.username.trim();
      setRegisterForm(INITIAL_REGISTER_FORM);
      setPendingRegEmail(""); setMaskedRegEmail(""); setRegOtp(["", "", "", "", "", ""]); setRegisterInfo("");
      onRegistered(createdUsername, data.message || "Your account has been created. Please wait for administrator approval — this may take some time.");
    } catch (err) {
      console.warn("Backend verify registration OTP warning:", err.message);
      setRegisterError("Unable to connect to the server. Please try again.");
    } finally {
      setIsRegistering(false);
    }
  };

  const handleResendRegistrationOtp = async () => {
    if (!pendingRegEmail) return;
    setRegisterError(""); setRegisterInfo(""); setIsRegistering(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/resend-registration-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: pendingRegEmail }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) { setRegisterError(data.detail || "Unable to resend verification code."); return; }
      setRegOtp(["", "", "", "", "", ""]);
      setRegisterInfo(data.message || "A new verification code has been sent to your email.");
    } catch {
      setRegisterError("Unable to connect to the server. Please try again.");
    } finally {
      setIsRegistering(false);
    }
  };

  const handleEditDetails = () => {
    setPendingRegEmail(""); setRegOtp(["", "", "", "", "", ""]); setRegisterError(""); setRegisterInfo("");
  };

  return {
    registerForm, showRegPassword, setShowRegPassword, showRegRepeatPassword, setShowRegRepeatPassword,
    registerError, registerFieldErrors, registerInfo, pendingRegEmail, maskedRegEmail, regOtp, regOtpRefs,
    isRegistering, resetRegisterFeedback, updateRegisterField, handleClearRegister, handleRegOtpChange,
    handleRegOtpKeyDown, handleRegOtpPaste, handleRegister, handleVerifyRegistrationOtp,
    handleResendRegistrationOtp, handleEditDetails,
  };
}
