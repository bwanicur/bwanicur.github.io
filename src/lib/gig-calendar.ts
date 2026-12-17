export interface Gig {
  id: number;
  title: string;
  bandName: string | null;
  description: string | null;
  /** ISO 8601 with the venue's UTC offset, e.g. "2026-12-01T19:00:00-08:00" */
  startsAt: string;
  endsAt: string | null;
  venueName: string | null;
  address: string | null;
  mapUrl: string | null;
}

export interface Pagination {
  page: number;
  pages: number;
  perPage: number;
  total: number;
  nextPage: number | null;
}

export interface GigsPage {
  gigs: Gig[];
  pagination: Pagination;
}

// Fetching from mygigcalendar.app is disabled; the site shows src/data/gigs.json.
// interface ApiGig {
//   id: number;
//   title: string;
//   band_name: string | null;
//   description: string | null;
//   starts_at: string;
//   ends_at: string | null;
//   venue_name: string | null;
//   address: string | null;
//   map_url: string | null;
// }
//
// interface ApiGigsPage {
//   gigs: ApiGig[];
//   pagination: {
//     page: number;
//     pages: number;
//     per_page: number;
//     total: number;
//     next_page: number | null;
//   };
// }
//
// export class GigCalendarError extends Error {
//   readonly status: number | undefined;
//
//   constructor(message: string, { status, cause }: { status?: number; cause?: unknown } = {}) {
//     super(message, { cause });
//     this.name = 'GigCalendarError';
//     this.status = status;
//   }
// }
//
// interface ClientOptions {
//   fetch?: typeof globalThis.fetch;
// }
//
// /** Reads gigs from a mygigcalendar.app JSON feed. Works in the browser and in Node. */
// export class GigCalendarClient {
//   readonly #url: URL;
//   readonly #fetch: typeof globalThis.fetch;
//
//   constructor(url: string | URL, { fetch = globalThis.fetch }: ClientOptions = {}) {
//     this.#url = new URL(url);
//     this.#fetch = fetch;
//   }
//
//   async getPage(page = 1, { signal }: { signal?: AbortSignal } = {}): Promise<GigsPage> {
//     if (!Number.isInteger(page) || page < 1) {
//       throw new RangeError(`page must be a positive integer, got ${page}`);
//     }
//
//     const url = new URL(this.#url);
//     url.searchParams.set('page', String(page));
//
//     let response: Response;
//     try {
//       response = await this.#fetch(url, { headers: { Accept: 'application/json' }, signal });
//     } catch (cause) {
//       throw new GigCalendarError(`Could not reach ${url.origin}`, { cause });
//     }
//
//     if (!response.ok) {
//       throw new GigCalendarError(`Gig request failed with status ${response.status}`, {
//         status: response.status,
//       });
//     }
//
//     const body: unknown = await response.json();
//     if (!isApiGigsPage(body)) {
//       throw new GigCalendarError('Gig response was not in the expected format');
//     }
//
//     return toGigsPage(body);
//   }
// }
//
// function isApiGigsPage(value: unknown): value is ApiGigsPage {
//   if (typeof value !== 'object' || value === null) return false;
//   const { gigs, pagination } = value as Record<string, unknown>;
//   return Array.isArray(gigs) && typeof pagination === 'object' && pagination !== null;
// }
//
// function toGigsPage({ gigs, pagination }: ApiGigsPage): GigsPage {
//   return {
//     gigs: gigs.map((gig) => ({
//       id: gig.id,
//       title: gig.title,
//       bandName: gig.band_name,
//       description: gig.description,
//       startsAt: gig.starts_at,
//       endsAt: gig.ends_at,
//       venueName: gig.venue_name,
//       address: gig.address,
//       mapUrl: gig.map_url,
//     })),
//     pagination: {
//       page: pagination.page,
//       pages: pagination.pages,
//       perPage: pagination.per_page,
//       total: pagination.total,
//       nextPage: pagination.next_page,
//     },
//   };
// }
