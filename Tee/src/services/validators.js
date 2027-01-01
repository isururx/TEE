const USERNAME_REGEX = /^[A-Za-z_][A-Za-z0-9_ .-]{1,99}$/;
const PERSON_NAME_REGEX = /^[A-Za-z][A-Za-z .'-]{0,99}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;

export function validatePersonName(value, label = "Name", required = false) {
  const cleaned = (value || "").trim();
  if (!cleaned) return required ? `${label} is required.` : "";
  if (!PERSON_NAME_REGEX.test(cleaned) || /\d/.test(cleaned)) {
    return `${label} must contain only English letters (numbers are not allowed).`;
  }
  return "";
}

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
  const localPart = cleaned.split("@")[0] || "";
  if (!/[A-Za-z]/.test(localPart)) {
    return "Email username cannot be numbers only (e.g., use name@example.com).";
  }
  return "";
}

export function validateDob(value, required = false, minAge = 16) {
  const cleaned = (value || "").trim();
  if (!cleaned) return required ? "Date of birth is required." : "";
  const parsed = new Date(`${cleaned}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "Please enter a valid date of birth.";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (parsed > today) {
    return "Date of birth cannot be in the future.";
  }
  let age = today.getFullYear() - parsed.getFullYear();
  const m = today.getMonth() - parsed.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < parsed.getDate())) {
    age -= 1;
  }
  if (age < minAge) {
    return `You must be at least ${minAge} years old to register under Sri Lankan labor regulations.`;
  }
  if (age > 120) {
    return "Please enter a valid date of birth.";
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
