"use client";

import { useState } from "react";
import { BIZ, type ClassSession } from "@/lib/data";
import { buildScheduleIcs, downloadIcs } from "@/lib/ical";

/**
 * Downloads the visible classes as a recurring calendar feed.
 *
 * Exports whatever the belt filter currently shows, so a parent who has picked
 * their child's level gets only the classes that apply to them.
 */
export function AddToCalendar({
  sessions,
  levelLabel,
}: {
  sessions: ClassSession[];
  levelLabel: string;
}) {
  const [done, setDone] = useState(false);

  function handleClick() {
    const ics = buildScheduleIcs(sessions, {
      calendarName:
        levelLabel === "All"
          ? "Troy Martial Arts — Classes"
          : `Troy Martial Arts — ${levelLabel}`,
      location: BIZ.address,
    });

    const slug =
      levelLabel === "All" ? "classes" : levelLabel.toLowerCase().replace(/\s+/g, "-");
    downloadIcs(`troy-martial-arts-${slug}.ics`, ics);

    setDone(true);
    window.setTimeout(() => setDone(false), 4000);
  }

  const empty = sessions.length === 0;

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={empty}
        className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-5 py-2.5 text-sm font-bold text-ink-soft transition-colors hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-40"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
          className="h-4 w-4"
        >
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path strokeLinecap="round" d="M8 3v4M16 3v4M3 10h18" />
        </svg>
        Add {sessions.length} class{sessions.length === 1 ? "" : "es"} to calendar
      </button>

      {/* Announced politely so the download is not silent to a screen reader. */}
      <p role="status" aria-live="polite" className="min-h-[1.25rem] text-xs text-ink-soft/70">
        {done
          ? "Calendar file downloaded — open it to add the classes."
          : "Repeats weekly in your calendar."}
      </p>
    </div>
  );
}
