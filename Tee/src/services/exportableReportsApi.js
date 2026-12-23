import { API_BASE_URL, authFetch } from "./authFetch.js";

export async function downloadAnalyticsReport(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });

  const response = await authFetch(
    `${API_BASE_URL}/api/analytics/export?${params.toString()}`,
    { headers: { Accept: filters.export_format === "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" } },
  );

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "Unable to generate the selected report.",
    );
  }

  const blob = await response.blob();
  if (!blob.size) throw new Error("The generated report is empty.");

  const disposition = response.headers.get("Content-Disposition") || "";
  const filenameMatch = disposition.match(/filename="?([^";]+)"?/i);
  const fallbackExtension = filters.export_format === "pdf" ? "pdf" : "xlsx";
  const reportName = String(filters.report_type || "analytics").replace(/[^a-z0-9_-]/gi, "_");
  const fallbackFilename =
    filters.start_date && filters.end_date
      ? `tee_${reportName}_report_${filters.start_date}_${filters.end_date}.${fallbackExtension}`
      : `tee_${reportName}_report_rolling-30-days.${fallbackExtension}`;
  return {
    blob,
    filename: filenameMatch?.[1] || fallbackFilename,
  };
}
