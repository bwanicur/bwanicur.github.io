// Fetching from mygigcalendar.app is disabled; see gig-calendar.ts.
import { it } from 'vitest';

it.skip('GigCalendarClient: fetching from mygigcalendar.app is disabled');

// import { describe, expect, it, vi } from 'vitest';
// import { GigCalendarClient, GigCalendarError } from './gig-calendar';
//
// const URL_ = 'https://mygigcalendar.app/ben-wanicur/gigs.json';
//
// const apiBody = {
//   gigs: [
//     {
//       id: 1,
//       title: 'First Test Gig',
//       band_name: 'Ben Wanicur',
//       description: 'An evening of jazz.',
//       starts_at: '2026-12-01T19:00:00-08:00',
//       ends_at: '2026-12-01T22:00:00-08:00',
//       time_zone: 'Pacific Time (US & Canada)',
//       venue_name: null,
//       address: '111 Main Street, San Diego, CA',
//       map_url: 'https://www.google.com/maps/search/?api=1&query=111+Main+Street',
//       musicians: [],
//     },
//   ],
//   pagination: { page: 2, pages: 3, per_page: 10, total: 21, next_page: 3 },
// };
//
// const jsonResponse = (body: unknown, status = 200) =>
//   new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
//
// describe('GigCalendarClient#getPage', () => {
//   it('requests page 1 by default', async () => {
//     const fetch = vi.fn().mockResolvedValue(jsonResponse(apiBody));
//     await new GigCalendarClient(URL_, { fetch }).getPage();
//
//     expect(String(fetch.mock.calls[0]![0])).toBe(`${URL_}?page=1`);
//   });
//
//   it('requests the given page', async () => {
//     const fetch = vi.fn().mockResolvedValue(jsonResponse(apiBody));
//     await new GigCalendarClient(URL_, { fetch }).getPage(2);
//
//     expect(String(fetch.mock.calls[0]![0])).toBe(`${URL_}?page=2`);
//   });
//
//   it('maps the response to camelCase gigs and pagination', async () => {
//     const fetch = vi.fn().mockResolvedValue(jsonResponse(apiBody));
//     const result = await new GigCalendarClient(URL_, { fetch }).getPage(2);
//
//     expect(result.gigs[0]).toEqual({
//       id: 1,
//       title: 'First Test Gig',
//       bandName: 'Ben Wanicur',
//       description: 'An evening of jazz.',
//       startsAt: '2026-12-01T19:00:00-08:00',
//       endsAt: '2026-12-01T22:00:00-08:00',
//       venueName: null,
//       address: '111 Main Street, San Diego, CA',
//       mapUrl: 'https://www.google.com/maps/search/?api=1&query=111+Main+Street',
//     });
//     expect(result.pagination).toEqual({ page: 2, pages: 3, perPage: 10, total: 21, nextPage: 3 });
//   });
//
//   it('rejects pages below 1', async () => {
//     const fetch = vi.fn();
//     await expect(new GigCalendarClient(URL_, { fetch }).getPage(0)).rejects.toThrow(RangeError);
//     expect(fetch).not.toHaveBeenCalled();
//   });
//
//   it('throws a GigCalendarError with the status on a non-2xx response', async () => {
//     const fetch = vi.fn().mockResolvedValue(jsonResponse({}, 503));
//     const error = await new GigCalendarClient(URL_, { fetch }).getPage().catch((e: unknown) => e);
//
//     expect(error).toBeInstanceOf(GigCalendarError);
//     expect(error).toMatchObject({ status: 503 });
//   });
//
//   it('throws a GigCalendarError on a network failure', async () => {
//     const fetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
//     await expect(new GigCalendarClient(URL_, { fetch }).getPage()).rejects.toThrow(GigCalendarError);
//   });
//
//   it('throws a GigCalendarError when the body is the wrong shape', async () => {
//     const fetch = vi.fn().mockResolvedValue(jsonResponse({ events: [] }));
//     await expect(new GigCalendarClient(URL_, { fetch }).getPage()).rejects.toThrow(
//       'not in the expected format',
//     );
//   });
// });
