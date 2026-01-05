// Utility to format a date string to: Monday, August 7, 2025, 10:11:00 AM
export function formatFullDate(dateString?: string | null): string {
  if (!dateString) return "No date available";
  try {
    return new Date(dateString).toLocaleString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  } catch {
    return dateString;
  }
}
