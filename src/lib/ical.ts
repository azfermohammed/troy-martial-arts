// Builds an iCalendar feed for the weekly class grid.
//
// The classes are a fixed weekly timetable, so each one becomes a single
// recurring VEVENT rather than hundreds of individual entries. That keeps the
// file small and means a calendar app shows the class every week without the
// visitor re-downloading anything.
//
// Everything here runs in the browser: the site is a static export with no
// server to generate feeds on request.

import type { ClassSession } from "@/lib/data";

const TZID = "America/Detroit";

/** Weekday code as used by RRULE BYDAY, keyed by the day labels in lib/data. */
const BYDAY: Record<string, string> = {
  Sun: "SU",
  Mon: "MO",
  Tue: "TU",
  Wed: "WE",
  Thu: "TH",
  Fri: "FR",
  Sat: "SA",
};

/** JS getDay() index for each day label. */
const DAY_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

/**
 * Michigan observes US Eastern time. Embedding the rules means Outlook and
 * Apple Calendar place the class correctly across the DST switch instead of
 * silently drifting by an hour for half the year.
 */
const VTIMEZONE = [
  "BEGIN:VTIMEZONE",
  `TZID:${TZID}`,
  "BEGIN:DAYLIGHT",
  "TZOFFSETFROM:-0500",
  "TZOFFSETTO:-0400",
  "TZNAME:EDT",
  "DTSTART:19700308T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU",
  "END:DAYLIGHT",
  "BEGIN:STANDARD",
  "TZOFFSETFROM:-0400",
  "TZOFFSETTO:-0500",
  "TZNAME:EST",
  "DTSTART:19701101T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU",
  "END:STANDARD",
  "END:VTIMEZONE",
];

/**
 * RFC 5545 text escaping. Backslash first, or it would double-escape the
 * sequences added after it.
 */
function esc(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/**
 * Content lines are limited to 75 octets, with continuations indented by one
 * space. Folding counts bytes rather than characters — class names contain
 * en dashes, which are three bytes each in UTF-8.
 */
function fold(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;

  const out: string[] = [];
  let current = "";
  let currentBytes = 0;

  for (const char of line) {
    const size = encoder.encode(char).length;
    // Continuation lines carry a leading space, so their budget is one smaller.
    const limit = out.length === 0 ? 75 : 74;
    if (currentBytes + size > limit) {
      out.push(current);
      current = "";
      currentBytes = 0;
    }
    current += char;
    currentBytes += size;
  }
  if (current) out.push(current);

  return out.join("\r\n ");
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Local wall-clock stamp: 20260817T171000 (paired with TZID). */
function localStamp(date: Date, minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}` +
    `T${pad(h)}${pad(m)}00`
  );
}

/** UTC stamp for DTSTAMP: 20260817T211000Z. */
function utcStamp(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
  );
}

/** The next date on or after `from` that falls on the given weekday. */
function nextWeekday(day: string, from: Date): Date {
  const target = DAY_INDEX[day];
  const result = new Date(from);
  const delta = (target - result.getDay() + 7) % 7;
  result.setDate(result.getDate() + delta);
  return result;
}

/**
 * End time in minutes, read from the display slot ("5:10–5:50 PM").
 *
 * The meridiem is stated once, at the end, and applies to both times. Falls
 * back to a 40-minute class — the standard length here — if the slot is not
 * in the expected shape, so a malformed entry still produces a usable event
 * rather than a zero-length one.
 */
export function endMinutes(session: ClassSession): number {
  const match = session.slot.match(
    /(\d{1,2}):(\d{2})\s*[–—-]\s*(\d{1,2}):(\d{2})\s*(AM|PM)/i
  );
  if (!match) return session.start + 40;

  const isPm = match[5].toUpperCase() === "PM";
  let endHour = Number(match[3]);
  if (isPm && endHour < 12) endHour += 12;
  if (!isPm && endHour === 12) endHour = 0;

  const end = endHour * 60 + Number(match[4]);
  // A class never runs past midnight; if parsing lands before the start, the
  // meridiem belonged only to the end time.
  return end > session.start ? end : session.start + 40;
}

function summaryFor(session: ClassSession): string {
  const levels = session.levels.join(", ");
  return session.focus
    ? `Taekwondo — ${levels} (${session.focus})`
    : `Taekwondo — ${levels}`;
}

export interface IcsOptions {
  /** Shown as the calendar name when a client supports it. */
  calendarName?: string;
  /** Address included on each event. */
  location?: string;
  /** Overridable for deterministic tests. */
  now?: Date;
}

/** Builds a complete .ics document for the given sessions. */
export function buildScheduleIcs(
  sessions: ClassSession[],
  { calendarName = "Troy Martial Arts", location, now = new Date() }: IcsOptions = {}
): string {
  const stamp = utcStamp(now);

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Troy Martial Arts//Class Schedule//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${esc(calendarName)}`,
    `X-WR-TIMEZONE:${TZID}`,
    ...VTIMEZONE,
  ];

  for (const session of sessions) {
    const first = nextWeekday(session.day, now);
    const start = localStamp(first, session.start);
    const end = localStamp(first, endMinutes(session));

    lines.push(
      "BEGIN:VEVENT",
      `UID:tma-${session.id}@troymartialarts.net`,
      `DTSTAMP:${stamp}`,
      `DTSTART;TZID=${TZID}:${start}`,
      `DTEND;TZID=${TZID}:${end}`,
      `RRULE:FREQ=WEEKLY;BYDAY=${BYDAY[session.day]}`,
      `SUMMARY:${esc(summaryFor(session))}`,
      ...(location ? [`LOCATION:${esc(location)}`] : []),
      "END:VEVENT"
    );
  }

  lines.push("END:VCALENDAR");

  // CRLF line endings are required by RFC 5545; some clients reject LF alone.
  return lines.map(fold).join("\r\n") + "\r\n";
}

/** Triggers a download of the given ICS text. */
export function downloadIcs(filename: string, ics: string): void {
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
