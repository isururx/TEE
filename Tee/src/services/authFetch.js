export const API_BASE_URL =
  import.meta.env?.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const AUTH_STORAGE_KEYS = [
  "user",
  "user_id",
  "user_role",
  "role",
  "token",
  "access_token",
  "refresh_token",
  "verification_email",
  "auth_masked_email",
  "auth_masked_phone",
  "selected_user_id",
];

export function getAuthToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token") || localStorage.getItem("access_token");
}

export function clearStoredAuthSession() {
  if (typeof window === "undefined") return;
  AUTH_STORAGE_KEYS.forEach((key) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  });
  sessionStorage.removeItem("tee-worker");
  sessionStorage.removeItem("tee-user");
}

export function getAuthHeaders(extraHeaders = {}) {
  const token = getAuthToken();
  return token
    ? { ...extraHeaders, Authorization: `Bearer ${token}` }
    : { ...extraHeaders };
}

export async function authFetch(url, options = {}) {
  const hadToken = Boolean(getAuthToken());
  const response = await fetch(url, {
    ...options,
    headers: getAuthHeaders(options.headers || {}),
  });

  if (response.status === 401 && hadToken && typeof window !== "undefined") {
    clearStoredAuthSession();
    window.dispatchEvent(new CustomEvent("tee-navigate", { detail: "login" }));
  }

  return response;
}
