"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import Link from "next/link";
import { BELT_RANKS } from "@/lib/data";
import { usePortal } from "@/lib/portal/store";
import { Icon, type IconName } from "@/components/portal/icons";

/** Renders children only for admin accounts; everyone else sees a lock screen. */
export function AdminGate({ children }: { children: ReactNode }) {
  const { user } = usePortal();
  if (user?.role !== "admin") {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-edge bg-panel px-6 py-16 text-center shadow-card">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-canvas text-muted">
          <Icon name="lock" className="h-5 w-5" />
        </span>
        <h1 className="mt-4 font-display text-xl font-extrabold text-graphite">
          Admin access only
        </h1>
        <p className="mt-2 text-sm text-muted">
          Student records, attendance, and finances are only visible to admin
          accounts.
        </p>
        <Link
          href="/portal/dashboard"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-graphite px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-graphite/90"
        >
          Back to dashboard
          <Icon name="arrowRight" className="h-4 w-4" />
        </Link>
      </div>
    );
  }
  return <>{children}</>;
}

export const inputCls =
  "w-full rounded-xl border border-edge bg-panel px-3.5 py-2.5 text-sm text-graphite outline-none transition-colors placeholder:text-muted/60 focus:border-graphite focus:ring-4 focus:ring-graphite/10";

export function PageHeader({
  title,
  sub,
  action,
}: {
  title: string;
  sub?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-graphite">
          {title}
        </h1>
        {sub && <p className="mt-1 text-[15px] text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-xl border border-edge bg-panel shadow-card ${className}`}>
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  accent = "text-graphite",
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: IconName;
  accent?: string;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[15px] font-medium text-graphite">{label}</p>
        {icon && (
          <span className={accent === "text-graphite" ? "text-muted" : accent}>
            <Icon name={icon} className="h-[18px] w-[18px]" />
          </span>
        )}
      </div>
      <p className={`mt-3 font-display text-[30px] font-extrabold leading-none ${accent}`}>
        {value}
      </p>
      {hint && <p className="mt-2 text-[13px] text-muted">{hint}</p>}
    </Card>
  );
}

/** Belt chip colored from the shared BELT_RANKS palette. */
export function BeltBadge({ belt }: { belt: string }) {
  const entry =
    BELT_RANKS.find((b) => b.name === belt) ??
    (belt.includes("Black")
      ? BELT_RANKS[BELT_RANKS.length - 1]
      : BELT_RANKS[0]);
  return (
    <span
      className="inline-block rounded-full border border-black/10 px-2.5 py-1 text-xs font-semibold"
      style={{ backgroundColor: entry.color, color: entry.text }}
    >
      {belt}
    </span>
  );
}

/** Small colored disc matching a belt's rank color — used in list views. */
export function BeltDot({
  belt,
  className = "h-3 w-3",
}: {
  belt: string;
  className?: string;
}) {
  const entry =
    BELT_RANKS.find((b) => b.name === belt) ??
    (belt.includes("Black")
      ? BELT_RANKS[BELT_RANKS.length - 1]
      : BELT_RANKS[0]);
  return (
    <span
      className={`inline-block shrink-0 rounded-full ring-1 ring-inset ring-black/15 ${className}`}
      style={{ backgroundColor: entry.color }}
      aria-hidden="true"
    />
  );
}

const STATUS_STYLES: Record<string, string> = {
  Paid: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
  Overdue: "bg-red-50 text-red-700 ring-red-600/20",
  Active: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Inactive: "bg-slate-100 text-slate-600 ring-slate-500/20",
  Present: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Absent: "bg-red-50 text-red-700 ring-red-600/20",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
        STATUS_STYLES[status] ?? "bg-slate-100 text-slate-600 ring-slate-500/20"
      }`}
    >
      {status}
    </span>
  );
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  // Callers pass inline arrow functions, so onClose has a new identity on every
  // render. Reading it through a ref keeps the effect keyed on `open` alone —
  // otherwise it would tear down and re-run each render, stealing focus.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;
      const focusables = Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE)
      ).filter((el) => el.offsetParent !== null);
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      // Wrap at both ends so Tab can never escape the dialog.
      if (e.shiftKey && (active === first || active === panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-graphite/40 p-4 backdrop-blur-sm"
      onClick={() => onCloseRef.current()}
    >
      {/* The dialog role belongs on the panel, not the backdrop, so assistive
          technology scopes the dialog to its actual contents. */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-edge bg-panel p-6 shadow-lift outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2
            id={titleId}
            className="font-display text-lg font-extrabold text-graphite"
          >
            {title}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-canvas hover:text-graphite"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  type = "button",
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-graphite px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-graphite/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-graphite ${className}`}
    >
      {children}
    </button>
  );
}

/** Neutral secondary action — pairs with PrimaryButton. */
export function GhostButton({
  children,
  onClick,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border border-edge bg-panel px-4 py-2.5 text-sm font-semibold text-graphite transition-colors hover:bg-canvas ${className}`}
    >
      {children}
    </button>
  );
}
