import {
  validateAddress,
  validateDob,
  validateEmail,
  validatePersonName,
  validateUsername,
} from "../../../services/validators.js";

export const INITIAL_REGISTER_FORM = {
  username: "",
  firstName: "",
  lastName: "",
  email: "",
  nic: "",
  address: "",
  dob: "",
  phone1: "",
  role: "",
  gender: "",
  password: "",
  repeatPassword: "",
};

export const cardLabelStyle = {
  display: "block",
  fontSize: "var(--fs-xs)",
  fontWeight: "var(--fw-semibold)",
  color: "#111827",
  marginBottom: "6px",
};

export const cardInputWrapStyle = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  background: "#F9FAFB",
  border: "1px solid #D1D5DB",
  borderRadius: "var(--radius-full)",
  padding: "10px 16px",
};

export const cardInputStyle = {
  width: "100%",
  border: "none",
  outline: "none",
  background: "transparent",
  color: "#111827",
  fontSize: "var(--fs-sm)",
};

export function validateRegisterForm(registerForm) {
  const fieldErrors = {};
  const emailTrimmed = registerForm.email.trim();
  const nicTrimmed = registerForm.nic.trim();
  const phoneTrimmed = registerForm.phone1.trim();

  const usernameErr = validateUsername(registerForm.username, "Username");
  if (usernameErr) fieldErrors.username = usernameErr;

  const firstNameErr = validatePersonName(registerForm.firstName, "First name", true);
  if (firstNameErr) fieldErrors.firstName = firstNameErr;

  const lastNameErr = validatePersonName(registerForm.lastName, "Last name", true);
  if (lastNameErr) fieldErrors.lastName = lastNameErr;

  const emailErr = validateEmail(emailTrimmed);
  if (!emailTrimmed) fieldErrors.email = "Email address is required.";
  else if (emailErr) fieldErrors.email = emailErr;

  const dobErr = validateDob(registerForm.dob, true, 16);
  if (dobErr) fieldErrors.dob = dobErr;

  const addressErr = validateAddress(registerForm.address, true);
  if (addressErr) fieldErrors.address = addressErr;

  if (!nicTrimmed) fieldErrors.nic = "NIC number is required.";
  else if (!/^\d+$/.test(nicTrimmed)) fieldErrors.nic = "NIC must contain only numbers (no letters or symbols).";
  else if (nicTrimmed.length !== 12) fieldErrors.nic = "NIC must be exactly 12 digits.";

  if (!phoneTrimmed) fieldErrors.phone1 = "Phone number is required.";
  else if (!/^\d+$/.test(phoneTrimmed)) fieldErrors.phone1 = "Phone number must contain only numbers.";
  else if (phoneTrimmed.length !== 10) fieldErrors.phone1 = "Phone number must be exactly 10 digits.";

  if (!registerForm.role) fieldErrors.role = "Please select a role.";
  if (!registerForm.password || registerForm.password.length < 6) fieldErrors.password = "Min 6 characters required.";
  if (registerForm.password !== registerForm.repeatPassword) fieldErrors.repeatPassword = "Passwords do not match.";

  return { fieldErrors, emailTrimmed, nicTrimmed, phoneTrimmed };
}
