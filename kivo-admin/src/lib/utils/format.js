/** Format a number as FCFA currency. */
export function formatFCFA(value) {
  return `${Number(value).toLocaleString('fr-FR')} FCFA`;
}

/** Format a number with thousand separators. */
export function formatNumber(value) {
  return Number(value).toLocaleString('fr-FR');
}

/** Format a date as "14 May 2026". */
export function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
