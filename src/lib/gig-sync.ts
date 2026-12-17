/** One gig in src/data/gigs.json. Everything here is public. */
export interface CalendarGig {
  id: string;
  band: string;
  /** ISO 8601 with the venue's UTC offset, e.g. "2026-12-01T19:00:00-08:00" */
  startsAt: string;
  endsAt: string | null;
  venue: string | null;
  address: string | null;
  /** Null when the address is too vague to map; the site then prints it as plain text. */
  mapUrl: string | null;
}

/** An event as printed by export-calendar.swift. */
export interface CalendarEvent {
  id: string;
  title: string;
  startsAt: string;
  endsAt?: string | null;
  allDay: boolean;
}

/** What was read out of an event's free text, or why the event is left off the site. */
export type GigDetails =
  | { id: string; band: string; venue: string | null; address: string | null }
  | { id: string; skip: string };

export interface GigChange {
  before: CalendarGig;
  after: CalendarGig;
  fields: (keyof CalendarGig)[];
}

export interface GigDiff {
  created: CalendarGig[];
  updated: GigChange[];
  removed: CalendarGig[];
  unchanged: CalendarGig[];
}

const FIELDS = ['band', 'startsAt', 'endsAt', 'venue', 'address', 'mapUrl'] as const;

const clean = (text: string | null): string | null => text?.replace(/\s+/g, ' ').trim() || null;

/** A Google Maps search link, or null when the address has no street number or ZIP to find. */
export function googleMapsUrl(address: string | null, venue: string | null = null): string | null {
  if (!address || !/\d/.test(address)) return null;
  const query = venue ? `${venue}, ${address}` : address;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** Joins events to their details. Throws if any event is unaccounted for or incomplete. */
export function buildGigs(events: CalendarEvent[], details: GigDetails[]): CalendarGig[] {
  const detailsById = new Map(details.map((detail) => [detail.id, detail]));
  const eventIds = new Set(events.map((event) => event.id));
  const problems = details
    .filter((detail) => !eventIds.has(detail.id))
    .map((detail) => `details for unknown event ${detail.id}`);
  const gigs: CalendarGig[] = [];

  for (const event of events) {
    const label = `"${event.title}" (${event.startsAt.slice(0, 10)})`;
    const detail = detailsById.get(event.id);
    if (!detail) {
      problems.push(`${label} has no details`);
      continue;
    }
    if ('skip' in detail) continue;

    const band = clean(detail.band);
    if (!band) problems.push(`${label} has no band`);
    if (event.allDay) problems.push(`${label} has no start time`);
    if (!band || event.allDay) continue;

    const venue = clean(detail.venue);
    const address = clean(detail.address);
    gigs.push({
      id: event.id,
      band,
      startsAt: event.startsAt,
      endsAt: event.endsAt ?? null,
      venue,
      address,
      mapUrl: googleMapsUrl(address, venue),
    });
  }

  if (problems.length > 0) throw new Error(problems.join('\n'));
  return gigs.sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
}

export function diffGigs(existing: CalendarGig[], incoming: CalendarGig[]): GigDiff {
  const existingById = new Map(existing.map((gig) => [gig.id, gig]));
  const incomingIds = new Set(incoming.map((gig) => gig.id));
  const diff: GigDiff = {
    created: [],
    updated: [],
    removed: existing.filter((gig) => !incomingIds.has(gig.id)),
    unchanged: [],
  };

  for (const after of incoming) {
    const before = existingById.get(after.id);
    if (!before) {
      diff.created.push(after);
      continue;
    }
    const fields = FIELDS.filter((field) => before[field] !== after[field]);
    if (fields.length > 0) diff.updated.push({ before, after, fields });
    else diff.unchanged.push(before);
  }

  return diff;
}

/** The existing gigs with the diff's creates, updates and removals applied, soonest first. */
export function applyDiff({ created, updated, unchanged }: GigDiff): CalendarGig[] {
  return [...unchanged, ...updated.map((change) => change.after), ...created].sort(
    (a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt),
  );
}
