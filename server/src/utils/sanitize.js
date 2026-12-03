/**
 * Strip ASCII control characters and angle-bracket markup so user and AI strings
 * are stored and returned strictly as plain text.
 */
export function sanitizePlainText(input) {
  if (typeof input !== 'string') {
    return '';
  }

  return input
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Neutralize spreadsheet formula triggers and escape quotes for RFC 4180 CSV cells.
 */
export function formatCsvCell(value) {
  const raw = value === null || value === undefined ? '' : String(value);
  const cleaned = raw.replace(/\r?\n/g, ' ').trim();
  const safe = /^[=+\-@\t\r]/.test(cleaned) ? `'${cleaned}` : cleaned;
  return `"${safe.replace(/"/g, '""')}"`;
}
