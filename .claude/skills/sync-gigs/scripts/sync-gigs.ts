// Usage: node sync-gigs.ts <events.json> <details.json>
// Applies calendar gigs to src/data/gigs.json and prints what changed.
import { readFileSync, writeFileSync } from 'node:fs';
import { applyDiff, buildGigs, diffGigs, type CalendarGig } from '../../../../src/lib/gig-sync.ts';

const GIGS_FILE = new URL('../../../../src/data/gigs.json', import.meta.url);

const [eventsPath, detailsPath] = process.argv.slice(2);
if (!eventsPath || !detailsPath) {
  console.error('Usage: node sync-gigs.ts <events.json> <details.json>');
  process.exit(1);
}

const readJson = (path: string | URL) => JSON.parse(readFileSync(path, 'utf8'));
const describe = (gig: CalendarGig) =>
  [gig.startsAt.slice(0, 16).replace('T', ' '), gig.band, gig.venue ?? gig.address]
    .filter(Boolean)
    .join(' | ');

try {
  const events = readJson(eventsPath);
  const details = readJson(detailsPath);
  const diff = diffGigs(readJson(GIGS_FILE), buildGigs(events, details));
  writeFileSync(GIGS_FILE, `${JSON.stringify(applyDiff(diff), null, 2)}\n`);

  for (const gig of diff.created) console.log(`+ ${describe(gig)}`);
  for (const gig of diff.removed) console.log(`- ${describe(gig)}`);
  for (const { before, after, fields } of diff.updated) {
    console.log(`~ ${describe(after)}`);
    for (const field of fields) console.log(`    ${field}: ${before[field]} -> ${after[field]}`);
  }
  console.log(`${diff.unchanged.length} unchanged`);
} catch (error) {
  console.error(`gigs.json was not changed.\n${error instanceof Error ? error.message : error}`);
  process.exit(1);
}
