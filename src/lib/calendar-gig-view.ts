import { formatGigDate, formatGigTime, type GigView } from './gig-view';
import type { CalendarGig } from './gig-sync';

/** Calendar gigs have no title of their own: the band is the heading, with the venue under it. */
export function toCalendarGigView(gig: CalendarGig): GigView {
  return {
    datetime: gig.startsAt,
    date: formatGigDate(gig.startsAt),
    time: formatGigTime(gig.startsAt, gig.endsAt),
    title: gig.band,
    band: gig.venue ?? '',
    description: '',
    location: gig.address ?? '',
    mapUrl: gig.mapUrl ?? '',
  };
}

/** Today in San Diego as YYYY-MM-DD, comparable with the start of a gig's startsAt. */
export function sanDiegoToday(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Los_Angeles',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function isUpcoming(startsAt: string, today = sanDiegoToday()): boolean {
  return startsAt.slice(0, 10) >= today;
}
