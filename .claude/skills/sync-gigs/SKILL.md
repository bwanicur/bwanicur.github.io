---
name: sync-gigs
description: Sync upcoming gigs from the "Gigs" calendar in Apple Calendar to benwbass.com. Use when asked to sync, update, refresh or publish gigs or the gig list.
---

# Sync gigs

`src/data/gigs.json` holds the gigs the site shows. Never edit it by hand: the scripts copy the
times from the calendar and work out what to create, update and remove.

Run from the repo root, with `$TMP` as a temporary directory outside the repo.

1. Export today's and later events:

   ```sh
   swift .claude/skills/sync-gigs/scripts/export-calendar.swift > $TMP/events.json
   ```

   If it fails, stop and relay its message. Never treat a failure as an empty calendar.

2. Read `$TMP/events.json`, `src/data/gigs.json` and `.claude/skills/sync-gigs/known-names.md`.
   Write `$TMP/details.json`, an array with exactly one entry per event:

   ```json
   [
     { "id": "<event id>", "band": "David Borgo", "venue": "Carmel Valley Library", "address": "3919 Townsgate Dr, San Diego, CA 92130" },
     { "id": "<event id>", "skip": "band leader unknown" }
   ]
   ```

   - `band`: the band or leader Ben is playing with, usually in the title ("Westgate w Mikan",
     "David B Gig @ Pt Loma Library"). Drop words like "gig" and "with".
   - `venue`: the place's name, from the location or the title. Null if there is none.
   - `address`: the venue's address in `known-names.md`. If it isn't there or the calendar gives a
     different one, use the location without the venue's name or the country. Else null. Never guess
     or look up an address.
   - Spell names as `known-names.md` does. For an event already in `gigs.json`, keep its wording
     unless the calendar now says something different.
   - If an event doesn't say who the band is, or its details conflict, ask Ben. Skip it if there is
     no answer. Also skip events listed under "Leave off the site".
   - The site is public. Use `notes` only to work out the band or venue, and never copy from them.
     If a gig looks private (a wedding, a party, someone's home), ask before including it.

3. Apply it:

   ```sh
   node .claude/skills/sync-gigs/scripts/sync-gigs.ts $TMP/events.json $TMP/details.json
   ```

   The script makes the Google Maps links. If it reports a problem, fix `details.json` and rerun.

4. Show Ben the created (`+`), removed (`-`) and updated (`~`) gigs and anything skipped. Save what
   was new to `known-names.md`: names Ben confirmed, and any named public venue whose location had a
   street address.

5. Pushing to `master` deploys the site, so ask before committing and pushing.
