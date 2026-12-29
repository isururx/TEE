const USERNAME_REGEX = /^[A-Za-z_][A-Za-z0-9_ .-]{1,99}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;

export function validateUsername(value, label = "Username") {
  const cleaned = (value || "").trim();
  if (!cleaned) return `${label} is required.`;
  if (!USERNAME_REGEX.test(cleaned) || !/[A-Za-z]/.test(cleaned)) {
    return `${label} must start with a letter or '_' and contain letters (numbers-only is not allowed).`;
  }
  return "";
}

export function validateEmail(value) {
  const cleaned = (value || "").trim();
  if (!cleaned || !EMAIL_REGEX.test(cleaned)) {
    return "Please enter a valid email address with a domain (e.g., name@example.com).";
  }
  return "";
}

export function validatePhone(value, required = false) {
  const cleaned = (value || "").trim();
  if (!cleaned) return required ? "Phone number is required." : "";
  if (/[A-Za-z]/.test(cleaned)) return "Phone number cannot contain letters.";
  const digits = cleaned.replace(/\D/g, "");
  if (digits.length < 9 || digits.length > 15) {
    return "Phone number must contain 9 to 15 digits.";
  }
  return "";
}

export function validateAddress(value, required = false) {
  const cleaned = (value || "").trim();
  if (!cleaned) return required ? "Address is required." : "";
  if (cleaned.length < 3 || !/[A-Za-z]/.test(cleaned)) {
    return "Address must contain letters and be at least 3 characters (numbers-only is not allowed).";
  }
  return "";
}
