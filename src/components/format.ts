export const NO_READING = '—';

/** IPI in seconds with 2 decimals, e.g. "0.83s", or "—" when undefined. */
export const formatIPI = (ms: number) =>
  Number.isNaN(ms) ? NO_READING : `${(ms / 1000).toFixed(2)}s`;

/** "45 s", "1 min" or "3 min 5 s". */
export function formatDuration(ms: number) {
  const seconds = Math.round(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (minutes === 0) return `${rest} s`;
  return rest === 0 ? `${minutes} min` : `${minutes} min ${rest} s`;
}

/** "Nov 12, 2026 · 2:30 PM", in the phone's time zone. */
export function formatStart(ms: number) {
  const date = new Date(ms);
  const day = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return `${day} · ${time}`;
}
