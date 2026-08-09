// Outline icon set for the portal. Hand-rolled so the app ships no icon
// dependency and every glyph shares one stroke weight and corner radius.

export type IconName =
  | "dashboard"
  | "users"
  | "cap"
  | "dollar"
  | "alert"
  | "calendar"
  | "chat"
  | "clipboard"
  | "card"
  | "help"
  | "eye"
  | "eyeOff"
  | "lock"
  | "mail"
  | "logout"
  | "arrowRight"
  | "check"
  | "search"
  | "plus"
  | "star";

const PATHS: Record<IconName, string[]> = {
  dashboard: ["M3 21h18", "M6.5 21v-6.5", "M12 21V8", "M17.5 21v-10"],
  users: [
    "M9 11.25a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5Z",
    "M2.5 19.5c0-3.3 2.9-5.5 6.5-5.5s6.5 2.2 6.5 5.5",
    "M16.4 5.6a3.25 3.25 0 0 1 0 5.3",
    "M18 14.4c2.1.7 3.5 2.5 3.5 5.1",
  ],
  cap: [
    "M12 4 2.5 9l9.5 5 9.5-5L12 4Z",
    "M6.5 11.3V16c0 1.7 2.5 3 5.5 3s5.5-1.3 5.5-3v-4.7",
    "M21.5 9.3v5.4",
  ],
  dollar: [
    "M12 2.75v18.5",
    "M16.6 7.3C15.7 6.1 14.1 5.3 12 5.3c-2.5 0-4.3 1.3-4.3 3.2 0 4.6 9 2.4 9 7 0 2-1.9 3.4-4.7 3.4-2.4 0-4.1-.9-5.1-2.2",
  ],
  alert: [
    "M12 21.25a9.25 9.25 0 1 0 0-18.5 9.25 9.25 0 0 0 0 18.5Z",
    "M12 7.6v5.2",
    "M12 16.4h.01",
  ],
  calendar: [
    "M6.25 4.75h11.5a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6.25a3 3 0 0 1-3-3v-10a3 3 0 0 1 3-3Z",
    "M8 2.5v4",
    "M16 2.5v4",
    "M3.25 9.75h17.5",
  ],
  chat: [
    "M21 11.5c0 4.3-4 7.8-9 7.8-1.2 0-2.4-.2-3.4-.6L3.5 20.5l1.4-3.4C3.7 15.7 3 13.7 3 11.5 3 7.2 7 3.7 12 3.7s9 3.5 9 7.8Z",
  ],
  clipboard: [
    "M9 4.5H7.5A2.5 2.5 0 0 0 5 7v12.5A2.5 2.5 0 0 0 7.5 22h9a2.5 2.5 0 0 0 2.5-2.5V7a2.5 2.5 0 0 0-2.5-2.5H15",
    "M10.5 2.5h3a1.5 1.5 0 0 1 1.5 1.5v1.5a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 5.5V4a1.5 1.5 0 0 1 1.5-1.5Z",
    "M9.5 13.6l2 2 3.5-4.2",
  ],
  card: [
    "M5.5 5h13a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Z",
    "M2.5 10h19",
  ],
  help: [
    "M12 21.25a9.25 9.25 0 1 0 0-18.5 9.25 9.25 0 0 0 0 18.5Z",
    "M9.4 9.4a2.7 2.7 0 0 1 5.25.9c0 1.8-2.65 2.7-2.65 2.7",
    "M12 17.2h.01",
  ],
  eye: [
    "M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z",
    "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  ],
  eyeOff: [
    "M10.8 6c.4-.07.8-.1 1.2-.1 6 0 9.5 6.1 9.5 6.1a16 16 0 0 1-3 3.75",
    "M6.6 7.7A15.8 15.8 0 0 0 2.5 12S6 18.2 12 18.2c1.7 0 3.2-.5 4.5-1.2",
    "M9.9 9.9a3 3 0 0 0 4.2 4.2",
    "M3 3l18 18",
  ],
  lock: [
    "M7 10h10a2.5 2.5 0 0 1 2.5 2.5v6A2.5 2.5 0 0 1 17 21H7a2.5 2.5 0 0 1-2.5-2.5v-6A2.5 2.5 0 0 1 7 10Z",
    "M8 10V7a4 4 0 0 1 8 0v3",
  ],
  mail: [
    "M5.5 5h13a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Z",
    "m3.5 7.5 7.4 5.2a2 2 0 0 0 2.2 0l7.4-5.2",
  ],
  logout: [
    "M15 17l5-5-5-5",
    "M20 12H9",
    "M12 3.5H7A3.5 3.5 0 0 0 3.5 7v10A3.5 3.5 0 0 0 7 20.5h5",
  ],
  arrowRight: ["M4 12h15", "m13 6 6 6-6 6"],
  check: ["M4.5 12.5l5 5 10-11"],
  search: ["M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z", "m20 20-3.6-3.6"],
  plus: ["M12 5v14", "M5 12h14"],
  star: ["M12 3.2l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.7l6.1-.9L12 3.2Z"],
};

export function Icon({
  name,
  className = "h-5 w-5",
  strokeWidth = 1.75,
}: {
  name: IconName;
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/** Dark app tile carrying the school monogram — header and sign-in card. */
export function BrandMark({
  className = "h-12 w-12 rounded-[14px] text-sm",
}: {
  className?: string;
}) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center bg-graphite font-display font-extrabold tracking-tight text-white ${className}`}
      aria-hidden="true"
    >
      TMA
    </span>
  );
}
