export const formatNum = (value) => new Intl.NumberFormat().format(Number(value) || 0);

export function formatShortTime(ts) {
  if (!ts) return "Recently";
  const parsed = new Date(ts);
  if (Number.isNaN(parsed.getTime())) return String(ts);
  return parsed.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
