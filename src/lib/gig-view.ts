import type { Gig } from './gig-calendar';

/** Display-ready strings for one gig, shared by the server render and the browser. */
export interface GigView {
  datetime: string;
  date: string;
  time: string;
  title: string;
  band: string;
  description: string;
  location: string;
  mapUrl: string;
}

const WALL_CLOCK = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/;

const dateFormat = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

/**
 * Reads the venue's local date and time straight from the ISO string, so a gig at 7pm
 * in San Diego shows as 7pm whatever time zone the visitor is in.
 */
function wallClock(iso: string): { date: Date; hour: number; minute: number } {
  const match = WALL_CLOCK.exec(iso);
  if (!match) throw new RangeError(`Unrecognized date: ${iso}`);
  const [year, month, day, hour, minute] = match.slice(1).map(Number) as [
    number,
    number,
    number,
    number,
    number,
  ];
  return { date: new Date(Date.UTC(year, month - 1, day)), hour, minute };
}

function clockTime(hour: number, minute: number): { text: string; meridiem: string } {
  const meridiem = hour < 12 ? 'am' : 'pm';
  const h = hour % 12 || 12;
  const text = minute === 0 ? `${h}` : `${h}:${String(minute).padStart(2, '0')}`;
  return { text, meridiem };
}

export function formatGigDate(startsAt: string): string {
  return dateFormat.format(wallClock(startsAt).date);
}

/** "7–10 pm", "11 am–1 pm", or "7:30 pm" when there is no end time. */
export function formatGigTime(startsAt: string, endsAt: string | null): string {
  const start = wallClock(startsAt);
  const from = clockTime(start.hour, start.minute);
  if (!endsAt) return `${from.text} ${from.meridiem}`;

  const end = wallClock(endsAt);
  const to = clockTime(end.hour, end.minute);
  return from.meridiem === to.meridiem
    ? `${from.text}–${to.text} ${to.meridiem}`
    : `${from.text} ${from.meridiem}–${to.text} ${to.meridiem}`;
}

const squish = (text: string | null): string => text?.replace(/\s+/g, ' ').trim() ?? '';

export function toGigView(gig: Gig): GigView {
  return {
    datetime: gig.startsAt,
    date: formatGigDate(gig.startsAt),
    time: formatGigTime(gig.startsAt, gig.endsAt),
    title: squish(gig.title),
    band: squish(gig.bandName),
    description: squish(gig.description),
    location: squish(gig.venueName) || squish(gig.address),
    mapUrl: gig.mapUrl ?? '',
  };
}
