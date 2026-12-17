// Prints upcoming events from the "Gigs" calendar as JSON on stdout.
// Exits non-zero, printing nothing on stdout, if the calendar can't be read.
import EventKit

let calendarName = "Gigs"
let homeZone = TimeZone(identifier: "America/Los_Angeles")!

struct Event: Encodable {
  let id: String
  let title: String
  let startsAt: String
  let endsAt: String?
  let allDay: Bool
  let location: String?
  let notes: String?
}

func fail(_ message: String) -> Never {
  FileHandle.standardError.write(Data((message + "\n").utf8))
  exit(1)
}

func presence(_ text: String?) -> String? {
  guard let trimmed = text?.trimmingCharacters(in: .whitespacesAndNewlines), !trimmed.isEmpty else { return nil }
  return trimmed
}

/// The event's own zone, so a gig reads the same wherever this Mac is. Some invitations
/// arrive with no zone or GMT, which says nothing about where the gig is.
func zone(of event: EKEvent) -> TimeZone {
  guard let zone = event.timeZone, !["GMT", "UTC"].contains(zone.identifier) else { return homeZone }
  return zone
}

func iso(_ date: Date, in zone: TimeZone) -> String {
  let formatter = DateFormatter()
  formatter.locale = Locale(identifier: "en_US_POSIX")
  formatter.timeZone = zone
  formatter.dateFormat = "yyyy-MM-dd'T'HH:mm:ssxxx"
  return formatter.string(from: date)
}

let store = EKEventStore()
let done = DispatchSemaphore(value: 0)
var granted = false
store.requestFullAccessToEvents { ok, _ in
  granted = ok
  done.signal()
}
guard done.wait(timeout: .now() + 90) == .success, granted else {
  fail("No calendar access. Give this terminal app Full Access in System Settings > Privacy & Security > Calendars.")
}

let calendars = store.calendars(for: .event).filter { $0.title == calendarName }
guard !calendars.isEmpty else { fail("No calendar named \"\(calendarName)\".") }

var homeCalendar = Calendar(identifier: .gregorian)
homeCalendar.timeZone = homeZone
let today = homeCalendar.startOfDay(for: Date())
let horizon = homeCalendar.date(byAdding: .year, value: 2, to: today)!

let events = store.events(matching: store.predicateForEvents(withStart: today, end: horizon, calendars: calendars))
  .filter { $0.startDate >= today && $0.status != .canceled }
  .sorted { $0.startDate < $1.startDate }
  .map { event -> Event in
    let zone = zone(of: event)
    let startsAt = iso(event.startDate, in: zone)
    let baseId = event.calendarItemExternalIdentifier ?? event.calendarItemIdentifier
    return Event(
      // Every date of a repeating event shares one identifier.
      id: event.hasRecurrenceRules ? "\(baseId)/\(startsAt.prefix(10))" : baseId,
      title: presence(event.title) ?? "",
      startsAt: startsAt,
      endsAt: event.endDate > event.startDate ? iso(event.endDate, in: zone) : nil,
      allDay: event.isAllDay,
      location: presence(event.location),
      notes: presence(event.notes)
    )
  }

let encoder = JSONEncoder()
encoder.outputFormatting = [.prettyPrinted, .sortedKeys, .withoutEscapingSlashes]
print(String(decoding: try encoder.encode(events), as: UTF8.self))
