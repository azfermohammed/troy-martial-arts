// What is on the mat right now, and what is on next.
//
// The timetable is fixed and weekly, so this is derived rather than stored:
// given the current time, work out which class is running and which follows.
// Every function takes the clock as an argument so behaviour is reproducible
// in tests rather than depending on when they happen to run.

import { CLASS_SESSIONS, type ClassSession, type Weekday } from "@/lib/data";

/** Weekday labels indexed by JS getDay(). */
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

/** Classes run up to 40 minutes; used when a slot cannot be parsed. */
const DEFAULT_LENGTH_MIN = 40;

/**
 * End time in minutes past midnight, read from the display slot
 * ("5:10–5:50 PM"). The meridiem is stated once, at the end, and governs both
 * times.
 */
export function endMinutes(session: ClassSession): number {
  const match = session.slot.match(
    /(\d{1,2}):(\d{2})\s*[–—-]\s*(\d{1,2}):(\d{2})\s*(AM|PM)/i
  );
  if (!match) return session.start + DEFAULT_LENGTH_MIN;

  const isPm = match[5].toUpperCase() === "PM";
  let hour = Number(match[3]);
  if (isPm && hour < 12) hour += 12;
  if (!isPm && hour === 12) hour = 0;

  const end = hour * 60 + Number(match[4]);
  // No class crosses midnight; a result at or before the start means the
  // meridiem applied only to the end time, so fall back to a normal length.
  return end > session.start ? end : session.start + DEFAULT_LENGTH_MIN;
}

function minutesOfDay(when: Date): number {
  return when.getHours() * 60 + when.getMinutes();
}

function dayLabel(when: Date): Weekday {
  return DAYS[when.getDay()] as Weekday;
}

export interface RunningClass {
  session: ClassSession;
  /** Whole minutes until the class ends. */
  minutesRemaining: number;
}

export interface UpcomingClass {
  session: ClassSession;
  /** Whole minutes until it starts. */
  minutesUntil: number;
  /** False when the class falls on a later day than today. */
  isToday: boolean;
}

/** The class in progress right now, or null between classes. */
export function currentClass(
  when: Date = new Date(),
  sessions: ClassSession[] = CLASS_SESSIONS
): RunningClass | null {
  const day = dayLabel(when);
  const mins = minutesOfDay(when);

  const session = sessions.find(
    (s) => s.day === day && mins >= s.start && mins < endMinutes(s)
  );
  return session ? { session, minutesRemaining: endMinutes(session) - mins } : null;
}

/**
 * The next class to start, searching forward through the week and wrapping
 * around. Returns null only when there are no classes at all.
 */
export function nextClass(
  when: Date = new Date(),
  sessions: ClassSession[] = CLASS_SESSIONS
): UpcomingClass | null {
  if (sessions.length === 0) return null;

  const todayIndex = when.getDay();
  const mins = minutesOfDay(when);

  // Offset 0 is today (later classes only); 1-7 are the following days, with
  // 7 wrapping back round to today next week.
  for (let offset = 0; offset <= 7; offset++) {
    const day = DAYS[(todayIndex + offset) % 7];
    const session = sessions
      .filter((s) => s.day === day && (offset > 0 || s.start > mins))
      .sort((a, b) => a.start - b.start)[0];

    if (!session) continue;

    const minutesUntil =
      offset === 0 ? session.start - mins : offset * 1440 - mins + session.start;
    return { session, minutesUntil, isToday: offset === 0 };
  }

  return null;
}

/**
 * The class an attendance sheet should open on: whatever is running, else
 * whatever starts next. Saves hunting through twenty-five classes for the one
 * happening in front of you.
 */
export function classToRegister(
  when: Date = new Date(),
  sessions: ClassSession[] = CLASS_SESSIONS
): ClassSession | null {
  return (
    currentClass(when, sessions)?.session ?? nextClass(when, sessions)?.session ?? null
  );
}
