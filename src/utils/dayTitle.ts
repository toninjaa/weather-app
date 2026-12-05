// Dates here are the forecast location's calendar dates (YYYY-MM-DD). They're parsed as
// UTC and formatted in UTC, so the viewer's own time zone can never shift the day.

function parseDate(date: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) return null;
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
}

function ordinal(n: number): string {
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${n}th`;
  switch (n % 10) {
    case 1: return `${n}st`;
    case 2: return `${n}nd`;
    case 3: return `${n}rd`;
    default: return `${n}th`;
  }
}

/** "December 4th" */
export function formatDate(date: string): string {
  const d = parseDate(date);
  if (!d) return '';
  const month = d.toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' });
  return `${month} ${ordinal(d.getUTCDate())}`;
}

/** "Today", "Tonight" for a night-only card, otherwise the weekday ("Friday"). */
export function dayName(date: string, today: string, nightOnly: boolean): string {
  if (date === today) return nightOnly ? 'Tonight' : 'Today';
  const d = parseDate(date);
  return d ? d.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }) : '';
}
