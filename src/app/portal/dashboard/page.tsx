"use client";

import Link from "next/link";
import { SCHEDULE } from "@/lib/data";
import { PORTAL_BELTS, usePortal } from "@/lib/portal/store";
import { BeltDot, Card, PageHeader, StatCard } from "@/components/portal/ui";
import { Icon, type IconName } from "@/components/portal/icons";

const daysAgo = (n: number) =>
  new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10);

/** Accepts either a YYYY-MM-DD date or a full ISO timestamp. */
function timeAgo(value: string): string {
  const ts =
    value.length <= 10
      ? new Date(`${value}T12:00:00`).getTime()
      : new Date(value).getTime();
  const diff = Date.now() - ts;
  if (!Number.isFinite(diff) || diff < 60_000) return "just now";

  const minutes = Math.floor(diff / 60_000);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 31) return `${days} day${days === 1 ? "" : "s"} ago`;
  const months = Math.floor(days / 30);
  return `${months} month${months === 1 ? "" : "s"} ago`;
}

type Activity = { ts: string; dot: string; text: string };

export default function DashboardPage() {
  const { user, data } = usePortal();
  const { students, payments, attendance, messages, staffing } = data;

  const isAdmin = user?.role === "admin";
  const isStudent = user?.role === "student";
  const me = students.find((s) => s.id === user?.studentId);

  const active = students.filter((s) => s.status === "Active");
  const collected = payments
    .filter((p) => p.status === "Paid")
    .reduce((sum, p) => sum + p.amount, 0);
  const overdue = payments.filter((p) => p.status === "Overdue");

  const weekCutoff = daysAgo(7);
  const weekRecords = attendance.filter((a) => a.date >= weekCutoff);
  const weekPresent = weekRecords.filter((a) => a.present).length;
  const weekRate = weekRecords.length
    ? Math.round((weekPresent / weekRecords.length) * 100)
    : 0;

  // Belt distribution across active students, in rank order.
  const beltCounts = PORTAL_BELTS.map((belt) => ({
    belt,
    count: active.filter((s) => s.belt === belt).length,
  })).filter((b) => b.count > 0);

  // Personal figures for student accounts.
  const myAttendance = attendance.filter((a) => a.studentId === me?.id);
  const myPresent = myAttendance.filter((a) => a.present).length;
  const myRate = myAttendance.length
    ? Math.round((myPresent / myAttendance.length) * 100)
    : 0;
  const myDue = payments
    .filter((p) => p.studentId === me?.id && p.status !== "Paid")
    .reduce((sum, p) => sum + p.amount, 0);

  // Staffing figures for assistants, instructors and masters.
  const leadCount = user
    ? Object.values(staffing).filter((s) => s.leads.includes(user.id)).length
    : 0;
  const helpCount = user
    ? Object.values(staffing).filter((s) => s.helpers.includes(user.id)).length
    : 0;

  const stats: {
    label: string;
    value: string;
    hint: string;
    icon: IconName;
    accent?: string;
  }[] = isStudent
    ? [
        {
          label: "Your belt",
          value: me?.belt ?? "—",
          hint: me?.group ?? "Not enrolled",
          icon: "star",
        },
        {
          label: "Classes attended",
          value: String(myPresent),
          hint: `${myAttendance.length} sessions on record`,
          icon: "clipboard",
        },
        { label: "Attendance rate", value: `${myRate}%`, hint: "All-time", icon: "dashboard" },
        {
          label: "Balance due",
          value: `$${myDue.toLocaleString()}`,
          hint: myDue > 0 ? "Requires attention" : "All settled",
          icon: myDue > 0 ? "alert" : "check",
          accent: myDue > 0 ? "text-red-600" : undefined,
        },
      ]
    : [
        {
          label: "Total Students",
          value: String(active.length),
          hint: "Active members",
          icon: "users",
        },
        {
          label: "Active Classes",
          value: String(SCHEDULE.length),
          hint: "Weekly class tracks",
          icon: "cap",
        },
        isAdmin
          ? {
              label: "Collected",
              value: `$${collected.toLocaleString()}`,
              hint: "Payments marked paid",
              icon: "dollar",
            }
          : {
              label: "Classes you lead",
              value: String(leadCount),
              hint: `Assisting on ${helpCount} more`,
              icon: "calendar",
            },
        isAdmin
          ? {
              label: "Overdue Payments",
              value: String(overdue.length),
              hint: overdue.length ? "Requires attention" : "All caught up",
              icon: overdue.length ? "alert" : "check",
              accent: overdue.length ? "text-red-600" : undefined,
            }
          : {
              label: "Attendance (7 days)",
              value: `${weekRate}%`,
              hint: `${weekPresent} of ${weekRecords.length} check-ins`,
              icon: "dashboard",
            },
      ];

  // Students only ever see their own history — the school-wide feed would
  // expose other members' attendance and staff conversations.
  const visibleAttendance = isStudent
    ? attendance.filter((a) => a.studentId === me?.id)
    : attendance;
  const visiblePayments = isStudent
    ? payments.filter((p) => p.studentId === me?.id)
    : payments;
  const visibleMessages = isStudent ? [] : messages;

  const activity: Activity[] = [
    ...visibleAttendance.map((a) => ({
      ts: a.date,
      dot: a.present ? "bg-blue-500" : "bg-amber-500",
      text: `${students.find((s) => s.id === a.studentId)?.name ?? "Student"} ${
        a.present ? "attended" : "missed"
      } ${a.classLabel}`,
    })),
    ...visiblePayments
      .filter((p) => p.status === "Paid")
      .map((p) => ({
        ts: p.dueDate,
        dot: "bg-emerald-500",
        text: `Payment received from ${
          students.find((s) => s.id === p.studentId)?.name ?? "Student"
        } ($${p.amount})`,
      })),
    ...visibleMessages.map((m) => ({
      ts: m.ts,
      dot: "bg-violet-500",
      text: `${m.fromName} messaged ${m.toName}`,
    })),
  ]
    .sort((a, b) => b.ts.localeCompare(a.ts))
    .slice(0, 7);


  return (
    <div>
      <PageHeader
        title="Dashboard"
        sub={
          isStudent
            ? "Your training at a glance."
            : "Overview of your martial arts school"
        }
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <StatCard
            key={s.label}
            label={s.label}
            value={s.value}
            hint={s.hint}
            icon={s.icon}
            accent={s.accent}
          />
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="font-display text-[17px] font-extrabold text-graphite">
            Belt Distribution
          </h2>
          <ul className="mt-5 space-y-4">
            {beltCounts.length === 0 && (
              <li className="text-sm text-muted">No active students yet.</li>
            )}
            {beltCounts.map(({ belt, count }) => (
              <li key={belt} className="flex items-center gap-3">
                <BeltDot belt={belt} />
                <span className="flex-1 text-[15px] text-graphite">{belt} Belt</span>
                <span className="text-[15px] font-semibold text-graphite">{count}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-6">
          <h2 className="font-display text-[17px] font-extrabold text-graphite">
            Recent Activity
          </h2>
          <ul className="mt-5 space-y-4">
            {activity.length === 0 && (
              <li className="text-sm text-muted">Nothing has happened yet.</li>
            )}
            {activity.map((a, i) => (
              <li key={`${a.ts}-${i}`} className="flex items-start gap-3">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${a.dot}`} aria-hidden />
                <span className="min-w-0">
                  <span className="block text-[15px] leading-snug text-graphite">{a.text}</span>
                  <span className="mt-0.5 block text-[13px] text-muted">{timeAgo(a.ts)}</span>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {isAdmin && (
        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          {(
            [
              {
                href: "/portal/attendance",
                icon: "clipboard",
                title: "Take attendance",
                sub: "Check in today's classes",
              },
              {
                href: "/portal/students",
                icon: "users",
                title: "Add a student",
                sub: "New trial signup? Start here",
              },
              {
                href: "/portal/payments",
                icon: "card",
                title: "Collect payments",
                sub: overdue.length
                  ? `${overdue.length} overdue to follow up`
                  : "Everything is settled",
              },
            ] as { href: string; icon: IconName; title: string; sub: string }[]
          ).map((q) => (
            <Link
              key={q.href}
              href={q.href}
              className="group rounded-xl border border-edge bg-panel p-5 shadow-card transition-colors hover:border-graphite/25"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-canvas text-graphite">
                <Icon name={q.icon} className="h-[18px] w-[18px]" />
              </span>
              <p className="mt-3 font-display text-[15px] font-extrabold text-graphite">
                {q.title}
              </p>
              <p className="mt-0.5 text-[13px] text-muted">{q.sub}</p>
            </Link>
          ))}
        </div>
      )}

      {isAdmin && overdue.length > 0 && (
        <Card className="mt-5 border-red-200 bg-red-50 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-start gap-2 text-sm font-medium text-red-800">
              <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                {overdue.length} payment{overdue.length === 1 ? "" : "s"} overdue —{" "}
                {overdue
                  .map((p) => students.find((s) => s.id === p.studentId)?.name)
                  .filter(Boolean)
                  .join(", ")}
              </span>
            </p>
            <Link
              href="/portal/payments"
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-red-700"
            >
              Review payments
              <Icon name="arrowRight" className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Card>
      )}

      <p className="mt-8 text-center text-[13px] text-muted">
        Signed in as {user?.name} · demo data is stored in this browser only.
      </p>
    </div>
  );
}
