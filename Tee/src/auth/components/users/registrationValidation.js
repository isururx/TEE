import {
  validateAddress,
  validateDob,
  validateEmail,
  validatePersonName,
  validatePhone,
  validateUsername,
} from "../../../services/validators.js";

export const INITIAL_REGISTER_FORM = {
  username: "",
  email: "",
  firstName: "",
  lastName: "",
  nic: "",
  address: "",
  dob: "",
  role: "Worker",
  phone1: "",
  phone2: "",
  password: "",
  repeatPassword: "",
};

export function validateRegistrationForm(form) {
  const e = {};
  const usernameErr = validateUsername(form.username, "Username");
  if (usernameErr) e.username = usernameErr;

  const emailErr = validateEmail(form.email);
  if (emailErr) e.email = emailErr;

  const firstErr = validatePersonName(form.firstName, "First name", true);
  if (firstErr) e.firstName = firstErr;

  const lastErr = validatePersonName(form.lastName, "Last name", true);
  if (lastErr) e.lastName = lastErr;

  const nicTrimmed = (form.nic || "").trim();
  if (!nicTrimmed) e.nic = "NIC is required";
  else if (!/^\d{12}$/.test(nicTrimmed)) e.nic = "NIC must be exactly 12 digits (numbers only)";

  const addrErr = validateAddress(form.address, true);
  if (addrErr) e.address = addrErr;

  const dobErr = validateDob(form.dob, true, 16);
  if (dobErr) e.dob = dobErr;

  const phoneErr = validatePhone(form.phone1, true);
  if (phoneErr) e.phone1 = phoneErr;

  if (!form.password) e.password = "Password is required";
  else if (form.password.length < 6) e.password = "Password must be at least 6 characters";

  if (form.password !== form.repeatPassword) e.repeatPassword = "Passwords do not match";
  return e;
}
