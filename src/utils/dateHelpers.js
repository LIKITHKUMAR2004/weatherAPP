/**
 * Date helpers for historical picker and display
 */

export function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function toISODate(date) {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  return isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
}

export function getHistoricalDateRange() {
  const end = new Date();
  const start = new Date();
  start.setFullYear(start.getFullYear() - 10);
  return { start, end };
}

export function getDefaultHistoricalDate() {
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  return toISODate(d);
}
