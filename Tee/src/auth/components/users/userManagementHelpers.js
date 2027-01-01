import {
  validateAddress,
  validateDob,
  validateEmail,
  validatePhone,
  validateUsername,
} from "../../../services/validators.js";

export const USER_ROLES = ["Admin", "Manager", "Supervisor", "Worker"];
export const USER_PAGE_SIZE = 10;

export const EMPTY_SINGLE_USER_FORM = {
  name: "",
  email: "",
  phone_num: "",
  role: "Worker",
  password: "",
  status: "active",
  nic: "",
  dob: "",
  address: "",
  assigned_block: "",
};

export function toInitials(name) {
  return (
    (name || "U")
      .split(" ")
      .filter(Boolean)
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U"
  );
}

export function getRoleBadgeClass(role) {
  const r = (role || "").toLowerCase();
  if (r.includes("admin")) return "badge-danger";
  if (r.includes("manager")) return "badge-info";
  if (r.includes("supervisor")) return "badge-warning";
  return "badge-success";
}

export function normalizeUserStatus(status) {
  const s = String(status || "active").trim().toLowerCase();
  if (["active", "pending", "hold", "deactivated"].includes(s)) return s;
  return "pending";
}

export function getStatusBadgeMeta(status) {
  const s = normalizeUserStatus(status);
  if (s === "active") return { className: "badge badge-success", label: "Active" };
  if (s === "hold") return { className: "badge badge-info", label: "Hold" };
  if (s === "deactivated") return { className: "badge badge-danger", label: "Deactivated" };
  return { className: "badge badge-warning", label: "Pending" };
}

export function validateAndBuildUserPayload(form) {
  const emailTrimmed = form.email.trim();
  const phoneTrimmed = form.phone_num.trim();
  const isWorker = form.role === "Worker";
  const nicTrimmed = form.nic.trim();
  const addressTrimmed = form.address.trim();

  let error =
    validateUsername(form.name, "Username") ||
    validateEmail(emailTrimmed) ||
    validatePhone(phoneTrimmed, isWorker) ||
    (form.password.length < 6 ? "Password must be at least 6 characters." : "");

  if (!error && isWorker) {
    if (!nicTrimmed) error = "NIC is required for Worker accounts.";
    else if (!/^\d{10,12}$/.test(nicTrimmed)) error = "NIC must be 10 to 12 digits (numbers only).";
    else error = validateDob(form.dob, true, 16) || validateAddress(addressTrimmed, true);
  }
  if (error) return { error, payload: null, isWorker };

  const payload = {
    name: form.name.trim(),
    email: emailTrimmed,
    phone_num: phoneTrimmed || null,
    role: form.role,
    password: form.password,
    status: form.status,
    ...(isWorker
      ? {
          nic: nicTrimmed,
          dob: form.dob,
          address: addressTrimmed,
          assigned_block: form.assigned_block ? Number(form.assigned_block) : null,
        }
      : {}),
  };
  return { error: "", payload, isWorker };
}
