"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  canManageSchool,
  canSeeSchoolData,
  messageTargets,
  PortalProvider,
  usePortal,
  type PortalUser,
  type Role,
} from "@/lib/portal/store";
import { BrandMark, Icon, type IconName } from "@/components/portal/icons";
import { LoginScreen } from "@/components/portal/LoginScreen";
import { ToastProvider } from "@/components/portal/Toast";

// Visibility is asked through the store's capability helpers rather than by
// listing roles here, so the nav can't drift from the permission rules.
const NAV: {
  href: string;
  label: string;
  icon: IconName;
  when: (u: PortalUser) => boolean;
}[] = [
  { href: "/portal/dashboard", label: "Dashboard", icon: "dashboard", when: () => true },
  { href: "/portal/schedule", label: "Schedule", icon: "calendar", when: () => true },
  {
    href: "/portal/messages",
    label: "Messages",
    icon: "chat",
    when: (u) => messageTargets(u).length > 0,
  },
  { href: "/portal/students", label: "Students", icon: "users", when: canManageSchool },
  { href: "/portal/attendance", label: "Attendance", icon: "clipboard", when: canManageSchool },
  { href: "/portal/payments", label: "Payments", icon: "card", when: canSeeSchoolData },
];

const ROLE_DOT: Record<Role, string> = {
  student: "bg-blue-500",
  assistant: "bg-emerald-500",
  instructor: "bg-amber-500",
  master: "bg-brand",
  admin: "bg-violet-500",
};

/** `trailingSlash: true` means usePathname() yields "/portal/dashboard/". */
const normalize = (path: string) => (path.length > 1 ? path.replace(/\/+$/, "") : path);

function HelpBubble() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="w-[280px] rounded-2xl border border-edge bg-panel p-5 shadow-lift">
          <h3 className="font-display text-sm font-extrabold text-graphite">
            About this portal
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            What you can see depends on your role. Admin accounts manage students,
            attendance and payments; masters and instructors run the schedule and
            staff messaging; students see their own progress.
          </p>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            This is a demo — records live in this browser only and reset when you
            clear site data.
          </p>
          <Link
            href="/contact"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-graphite underline-offset-2 hover:underline"
          >
            Contact the front desk
            <Icon name="arrowRight" className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close help" : "Open help"}
        aria-expanded={open}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-graphite text-white shadow-lift transition-transform hover:scale-105"
      >
        <Icon name="help" className="h-5 w-5" strokeWidth={2} />
      </button>
    </div>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  const { user, logout } = usePortal();
  const pathname = normalize(usePathname());
  const nav = user ? NAV.filter((item) => item.when(user)) : [];

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-edge bg-panel">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Link href="/" className="flex items-center gap-3.5" aria-label="Troy Martial Arts home">
            <BrandMark className="h-11 w-11 rounded-[13px] text-[13px] sm:h-12 sm:w-12 sm:rounded-[14px] sm:text-sm" />
            <span className="leading-tight">
              <span className="block font-display text-xl font-extrabold tracking-tight text-graphite sm:text-[26px]">
                Troy Martial Arts
              </span>
              <span className="block text-xs text-muted sm:text-[15px]">
                Student Management System
              </span>
            </span>
          </Link>

          {user && (
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="flex items-center justify-end gap-1.5 text-sm font-bold text-graphite">
                  {user.name}
                  {user.isHeadMaster && (
                    <Icon name="star" className="h-3.5 w-3.5 text-gold" strokeWidth={2} />
                  )}
                </p>
                <p className="flex items-center justify-end gap-1.5 text-xs text-muted">
                  <span className={`h-1.5 w-1.5 rounded-full ${ROLE_DOT[user.role]}`} />
                  {user.title}
                </p>
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-2 rounded-xl border border-edge px-3.5 py-2 text-sm font-semibold text-graphite transition-colors hover:bg-canvas"
              >
                <Icon name="logout" className="h-4 w-4" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <nav
          aria-label="Portal sections"
          className="no-scrollbar mt-6 flex gap-1 overflow-x-auto rounded-full bg-graphite/[0.06] p-1"
        >
          {nav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-sm transition-colors ${
                  active
                    ? "bg-panel font-semibold text-graphite shadow-tab"
                    : "font-medium text-graphite/70 hover:text-graphite"
                }`}
              >
                <Icon name={item.icon} className="h-4 w-4 sm:hidden" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Extra bottom padding keeps the floating help button clear of content. */}
        <main className="pb-28 pt-8">{children}</main>
      </div>

      <HelpBubble />
    </div>
  );
}

function Gate({ children }: { children: React.ReactNode }) {
  const { ready, user } = usePortal();

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <BrandMark className="h-14 w-14 animate-pulse rounded-[16px] text-base" />
      </div>
    );
  }
  if (!user) return <LoginScreen />;
  return <Shell>{children}</Shell>;
}

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PortalProvider>
      <ToastProvider>
        <Gate>{children}</Gate>
      </ToastProvider>
    </PortalProvider>
  );
}
