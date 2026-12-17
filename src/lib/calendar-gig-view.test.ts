import { describe, expect, it } from 'vitest';
import { isUpcoming, sanDiegoToday, toCalendarGigView } from './calendar-gig-view';

describe('toCalendarGigView', () => {
  it('shows the band as the title, then the venue and address', () => {
    const view = toCalendarGigView({
      id: 'a',
      band: 'Test Trio',
      startsAt: '2027-01-02T19:00:00-08:00',
      endsAt: '2027-01-02T22:00:00-08:00',
      venue: 'Test Hall',
      address: '111 Main St',
      mapUrl: 'https://maps.example/111',
    });

    expect(view).toEqual({
      datetime: '2027-01-02T19:00:00-08:00',
      date: 'Sat, Jan 2',
      time: '7–10 pm',
      title: 'Test Trio',
      band: 'Test Hall',
      description: '',
      location: '111 Main St',
      mapUrl: 'https://maps.example/111',
    });
  });
});

describe('sanDiegoToday', () => {
  it('is still the previous day in San Diego when UTC has rolled over', () => {
    expect(sanDiegoToday(new Date('2027-01-03T05:00:00Z'))).toBe('2027-01-02');
  });
});

describe('isUpcoming', () => {
  it('keeps a gig for the whole day it is on', () => {
    expect(isUpcoming('2027-01-02T09:00:00-08:00', '2027-01-02')).toBe(true);
  });

  it('drops a gig from an earlier day', () => {
    expect(isUpcoming('2027-01-02T09:00:00-08:00', '2027-01-03')).toBe(false);
  });
});
