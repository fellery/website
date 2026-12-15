/** `2026-06-27` as `Jun 27, 2026`, the same in every time zone.
    @param {string} iso */
export const day = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
