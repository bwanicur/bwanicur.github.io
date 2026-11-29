import { describe, expect, it } from 'vitest';
import { formatGigDate, formatGigTime, toGigView } from './gig-view';
import type { Gig } from './gig-calendar';

describe('formatGigDate', () => {
  it("uses the venue's local date, not the viewer's", () => {
    // 11pm in San Diego is already the next day in UTC.
    expect(formatGigDate('2026-12-01T23:00:00-08:00')).toBe('Tue, Dec 1');
  });
});

describe('formatGigTime', () => {
  it('shares the meridiem when both times are in the evening', () => {
    expect(formatGigTime('2026-12-01T19:00:00-08:00', '2026-12-01T22:00:00-08:00')).toBe('7–10 pm');
  });

  it('shows both meridiems when the gig crosses noon', () => {
    expect(formatGigTime('2026-12-01T11:00:00-08:00', '2026-12-01T13:30:00-08:00')).toBe(
      '11 am–1:30 pm',
    );
  });

  it('shows only the start when there is no end time', () => {
    expect(formatGigTime('2026-12-01T19:30:00-08:00', null)).toBe('7:30 pm');
  });

  it('shows midnight as 12 am', () => {
    expect(formatGigTime('2026-12-01T21:00:00-08:00', '2026-12-02T00:00:00-08:00')).toBe(
      '9 pm–12 am',
    );
  });
});

describe('toGigView', () => {
  const gig: Gig = {
    id: 1,
    title: 'First Test Gig',
    bandName: 'Ben Wanicur',
    description: 'Join us.   Featuring Benne (bass).',
    startsAt: '2026-12-01T19:00:00-08:00',
    endsAt: '2026-12-01T22:00:00-08:00',
    venueName: null,
    address: '111 Main Street, San Diego, CA',
    mapUrl: 'https://maps.example/111',
  };

  it('falls back to the address when there is no venue name', () => {
    expect(toGigView(gig).location).toBe('111 Main Street, San Diego, CA');
  });

  it('prefers the venue name when there is one', () => {
    expect(toGigView({ ...gig, venueName: 'The Westgate' }).location).toBe('The Westgate');
  });

  it('collapses runs of whitespace in the description', () => {
    expect(toGigView(gig).description).toBe('Join us. Featuring Benne (bass).');
  });

  it('uses empty strings for missing optional fields', () => {
    const view = toGigView({ ...gig, bandName: null, description: null, mapUrl: null });
    expect(view).toMatchObject({ band: '', description: '', mapUrl: '' });
  });
});
