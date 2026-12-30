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

export function isTokenExpired(token) {
  if (!token || typeof token !== "string") return true;
  const parts = token.split(".");
  if (parts.length !== 3) return true;
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const payload = JSON.parse(atob(padded));
    if (typeof payload?.exp === "number") {
      return Date.now() >= payload.exp * 1000;
    }
    return false;
  } catch {
    return true;
  }
}

export function hasValidAuthSession() {
  const token = getAuthToken();
  if (!token) return false;
  if (isTokenExpired(token)) {
    clearStoredAuthSession();
    return false;
  }
  return true;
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
  const token = getAuthToken();
  const hadToken = Boolean(token);
  if (hadToken && isTokenExpired(token) && typeof window !== "undefined") {
    clearStoredAuthSession();
    window.dispatchEvent(new CustomEvent("tee-navigate", { detail: "login" }));
    return new Response(JSON.stringify({ detail: "Session expired" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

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
