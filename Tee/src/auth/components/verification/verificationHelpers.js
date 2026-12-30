export function formatVerificationTimer(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export function resolveDashboardByRole(role) {
  const roleLower = (role || "").toLowerCase();
  if (roleLower.includes("admin")) return "adminDashboard";
  if (roleLower.includes("supervisor")) return "supervisorDashboard";
  if (roleLower.includes("manager")) return "managerDashboard";
  if (roleLower.includes("worker")) return "workerDashboard";
  return "dashboard";
}

export function extractLockoutSeconds(err) {
  if (err?.status !== 429) return 0;
  const match = (err.message || "").match(/(\d+)\s*seconds/i);
  return err.retryAfter || (match ? Number(match[1]) : 60);
}
