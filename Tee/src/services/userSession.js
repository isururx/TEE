/**
 * Return the displayable username for the currently signed-in user
 * from browser storage, falling back to "User" when unavailable.
 */
export function getStoredUsername() {
  if (typeof window === "undefined") {
    return "User";
  }
  try {
    const raw =
      localStorage.getItem("user") ||
      sessionStorage.getItem("tee-user") ||
      sessionStorage.getItem("tee-worker");
    if (raw) {
      const parsed = JSON.parse(raw);
      return (
        parsed.username ||
        parsed.full_name ||
        parsed.name ||
        parsed.display_name ||
        "User"
      );
    }
  } catch {
    // ignore invalid JSON in storage
  }
  return "User";
}
