const monthDay = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

const monthDayYear = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

const commentTime = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: 'Asia/Seoul',
});

/** "Dec 9, 2026" / "Dec 9 – Dec 31, 2026" (docs/tasks/9) */
export function formatEventPeriod(
  startDate: string,
  endDate: string | null,
): string {
  const start = new Date(`${startDate}T00:00:00.000Z`);
  const end = new Date(`${endDate ?? startDate}T00:00:00.000Z`);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return startDate;
  }

  const sameDay = startDate === (endDate ?? startDate);
  if (sameDay) {
    return monthDayYear.format(start);
  }

  const sameYear = start.getUTCFullYear() === end.getUTCFullYear();
  const left = sameYear ? monthDay.format(start) : monthDayYear.format(start);
  const right = monthDayYear.format(end);
  return `${left} – ${right}`;
}

/** "Dec 17, 2026, 10:12 PM KST" */
export function formatCommentTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return `${commentTime.format(date)} KST`;
}
