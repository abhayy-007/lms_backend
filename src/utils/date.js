/**
 * Format a Date object as `YYYY-MM-DD` in UTC/local-date ISO format,
 * matching Java's `DateTimeFormatter.ISO_LOCAL_DATE`.
 * @param {Date} date
 * @returns {string}
 */
export function formatIsoDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Add `days` calendar days to a `YYYY-MM-DD` string and return `YYYY-MM-DD`.
 * @param {string} isoDate
 * @param {number} days
 * @returns {string}
 */
export function addDaysToIsoDate(isoDate, days) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return date.toISOString().slice(0, 10);
}
