import { describe, expect, it } from 'vitest';
import {
  applyDiff,
  buildGigs,
  diffGigs,
  googleMapsUrl,
  type CalendarEvent,
  type CalendarGig,
} from './gig-sync';

const gig: CalendarGig = {
  id: 'a',
  band: 'Test Trio',
  startsAt: '2027-01-02T19:00:00-08:00',
  endsAt: '2027-01-02T22:00:00-08:00',
  venue: 'Test Hall',
  address: '111 Main St, San Diego, CA',
  mapUrl: 'https://maps.example/111',
};

const event: CalendarEvent = {
  id: 'a',
  title: 'Test Hall w Trio',
  startsAt: '2027-01-02T19:00:00-08:00',
  endsAt: '2027-01-02T22:00:00-08:00',
  allDay: false,
};

describe('googleMapsUrl', () => {
  it('links to a search for the venue and address', () => {
    expect(googleMapsUrl('111 Main St, San Diego', 'Bar & Grill')).toBe(
      'https://www.google.com/maps/search/?api=1&query=Bar%20%26%20Grill%2C%20111%20Main%20St%2C%20San%20Diego',
    );
  });

  it('is null when the address has no number to find', () => {
    expect(googleMapsUrl('Near the beach')).toBeNull();
  });

  it('is null without an address', () => {
    expect(googleMapsUrl(null, 'Test Hall')).toBeNull();
  });
});

describe('buildGigs', () => {
  it('takes times from the event and names from the details', () => {
    const details = [{ id: 'a', band: 'Test Trio', venue: 'Test Hall', address: '111 Main St,\nSan Diego' }];

    expect(buildGigs([event], details)).toEqual([
      {
        id: 'a',
        band: 'Test Trio',
        startsAt: '2027-01-02T19:00:00-08:00',
        endsAt: '2027-01-02T22:00:00-08:00',
        venue: 'Test Hall',
        address: '111 Main St, San Diego',
        mapUrl: googleMapsUrl('111 Main St, San Diego', 'Test Hall'),
      },
    ]);
  });

  it('has a null end time when the event has none', () => {
    const details = [{ id: 'a', band: 'Test Trio', venue: null, address: null }];
    expect(buildGigs([{ ...event, endsAt: undefined }], details)[0]?.endsAt).toBeNull();
  });

  it('leaves out skipped events', () => {
    expect(buildGigs([event], [{ id: 'a', skip: 'private' }])).toEqual([]);
  });

  it('throws when an event has no details, so it is not silently removed', () => {
    expect(() => buildGigs([event], [])).toThrow('"Test Hall w Trio" (2027-01-02) has no details');
  });

  it('throws when the band is blank', () => {
    const details = [{ id: 'a', band: ' ', venue: null, address: null }];
    expect(() => buildGigs([event], details)).toThrow('has no band');
  });

  it('throws for an all-day event', () => {
    const details = [{ id: 'a', band: 'Test Trio', venue: null, address: null }];
    expect(() => buildGigs([{ ...event, allDay: true }], details)).toThrow('has no start time');
  });

  it('throws when details name an unknown event', () => {
    expect(() => buildGigs([], [{ id: 'zzz', skip: 'typo' }])).toThrow('unknown event zzz');
  });
});

describe('diffGigs', () => {
  it('creates gigs that do not exist yet', () => {
    expect(diffGigs([], [gig])).toEqual({ created: [gig], updated: [], removed: [], unchanged: [] });
  });

  it('removes gigs that are no longer in the calendar', () => {
    expect(diffGigs([gig], [])).toEqual({ created: [], updated: [], removed: [gig], unchanged: [] });
  });

  it('leaves identical gigs alone', () => {
    expect(diffGigs([gig], [{ ...gig }])).toEqual({
      created: [],
      updated: [],
      removed: [],
      unchanged: [gig],
    });
  });

  it.each([
    ['band', 'Other Trio'],
    ['startsAt', '2027-01-03T19:00:00-08:00'],
    ['endsAt', null],
    ['venue', 'Other Hall'],
    ['address', '222 Main St'],
  ] as const)('updates a gig whose %s changed', (field, value) => {
    const after = { ...gig, [field]: value };
    expect(diffGigs([gig], [after]).updated).toEqual([{ before: gig, after, fields: [field] }]);
  });
});

describe('applyDiff', () => {
  it('applies creates, updates and removals in date order', () => {
    const removed = { ...gig, id: 'removed' };
    const updated = { ...gig, id: 'updated', startsAt: '2027-03-01T19:00:00-08:00' };
    const created = { ...gig, id: 'created', startsAt: '2027-02-01T19:00:00-08:00' };
    const diff = diffGigs([gig, removed, { ...updated, band: 'Old' }], [gig, updated, created]);

    expect(applyDiff(diff)).toEqual([gig, created, updated]);
  });
});
