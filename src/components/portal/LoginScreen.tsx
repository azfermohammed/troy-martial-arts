"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  DEMO_CREDENTIALS,
  usePortal,
  userById,
  type Role,
} from "@/lib/portal/store";
import { BrandMark, Icon } from "@/components/portal/icons";

const ROLE_DOT: Record<Role, string> = {
  student: "bg-blue-500",
  assistant: "bg-emerald-500",
  instructor: "bg-amber-500",
  master: "bg-brand",
  admin: "bg-violet-500",
};

const fieldCls =
  "w-full rounded-xl border bg-panel py-2.5 pl-10 pr-3 text-sm text-graphite outline-none transition-colors placeholder:text-muted/60 focus:border-graphite focus:ring-4 focus:ring-graphite/10";

export function LoginScreen() {
  const { signIn } = usePortal();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<{ field: "email" | "password"; message: string } | null>(null);
  const [filledFrom, setFilledFrom] = useState<string | null>(null);
  const submitRef = useRef<HTMLButtonElement>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim()) {
      setError({ field: "email", message: "Enter your email address." });
      return;
    }
    if (!password) {
      setError({ field: "password", message: "Enter your password." });
      return;
    }
    const result = signIn(email, password);
    // On success the portal layout swaps this screen for the app shell.
    if (!result.ok) setError({ field: result.field, message: result.error });
  }

  function fillFrom(userId: string) {
    const credential = DEMO_CREDENTIALS.find((c) => c.userId === userId);
    if (!credential) return;
    setEmail(credential.email);
    setPassword(credential.password);
    setError(null);
    setFilledFrom(userId);
    submitRef.current?.focus();
  }

  return (
    <div className="min-h-screen bg-canvas px-5 py-10 sm:py-16">
      <div className="mx-auto w-full max-w-[420px]">
        <div className="flex flex-col items-center text-center">
          <BrandMark className="h-14 w-14 rounded-[16px] text-base" />
          <h1 className="mt-5 font-display text-[28px] font-extrabold leading-tight tracking-tight text-graphite">
            Troy Martial Arts
          </h1>
          <p className="mt-1 text-[15px] text-muted">Student Management System</p>
        </div>

        <div className="mt-8 rounded-2xl border border-edge bg-panel p-6 shadow-card sm:p-7">
          <h2 className="font-display text-lg font-extrabold text-graphite">Sign in</h2>
          <p className="mt-1 text-sm text-muted">
            Use your school account to reach your dashboard.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-graphite">
                Email
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
                  <Icon name="mail" className="h-[18px] w-[18px]" />
                </span>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@troymartialarts.net"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError(null);
                    setFilledFrom(null);
                  }}
                  aria-invalid={error?.field === "email"}
                  aria-describedby={error?.field === "email" ? "signin-error" : undefined}
                  className={`${fieldCls} ${
                    error?.field === "email" ? "border-red-400 ring-4 ring-red-500/10" : "border-edge"
                  }`}
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-baseline justify-between">
                <label htmlFor="password" className="block text-sm font-semibold text-graphite">
                  Password
                </label>
                <Link
                  href="/contact"
                  className="text-xs font-semibold text-muted underline-offset-2 hover:text-graphite hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
                  <Icon name="lock" className="h-[18px] w-[18px]" />
                </span>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                    setFilledFrom(null);
                  }}
                  aria-invalid={error?.field === "password"}
                  aria-describedby={error?.field === "password" ? "signin-error" : undefined}
                  className={`${fieldCls} !pr-11 ${
                    error?.field === "password"
                      ? "border-red-400 ring-4 ring-red-500/10"
                      : "border-edge"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition-colors hover:bg-canvas hover:text-graphite"
                >
                  <Icon name={showPassword ? "eyeOff" : "eye"} className="h-[18px] w-[18px]" />
                </button>
              </div>
            </div>

            {error && (
              <p
                id="signin-error"
                role="alert"
                className="flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700"
              >
                <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                {error.message}
              </p>
            )}

            {filledFrom && !error && (
              <p className="flex items-start gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-sm font-medium text-emerald-700">
                <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0" />
                Filled in {userById(filledFrom)?.name}&apos;s credentials — press Sign in to continue.
              </p>
            )}

            <button
              ref={submitRef}
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-graphite py-3 text-sm font-bold text-white transition-colors hover:bg-graphite/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-graphite"
            >
              Sign in
              <Icon name="arrowRight" className="h-4 w-4" />
            </button>
          </form>
        </div>

        <div className="mt-8">
          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-edge" />
            <span className="text-xs font-bold uppercase tracking-widest text-muted">
              Demo accounts
            </span>
            <span className="h-px flex-1 bg-edge" />
          </div>
          <p className="mt-3 text-center text-xs text-muted">
            Pick one to fill the form — every demo password is{" "}
            <code className="rounded bg-panel px-1.5 py-0.5 font-semibold text-graphite ring-1 ring-edge">
              dojang2024
            </code>
          </p>

          <ul className="mt-4 space-y-2">
            {DEMO_CREDENTIALS.map((credential) => {
              const account = userById(credential.userId);
              if (!account) return null;
              return (
                <li key={credential.userId}>
                  <button
                    type="button"
                    onClick={() => fillFrom(credential.userId)}
                    className={`flex w-full items-center gap-3 rounded-xl border bg-panel px-3.5 py-3 text-left transition-colors hover:border-graphite/30 ${
                      filledFrom === credential.userId ? "border-graphite/40" : "border-edge"
                    }`}
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-canvas text-sm font-extrabold text-graphite">
                      {account.name.charAt(0)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 truncate text-sm font-bold text-graphite">
                        {account.name}
                        {account.isHeadMaster && (
                          <Icon name="star" className="h-3.5 w-3.5 text-gold" strokeWidth={2} />
                        )}
                      </span>
                      <span className="block truncate text-xs text-muted">{credential.email}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-muted">
                      <span className={`h-1.5 w-1.5 rounded-full ${ROLE_DOT[account.role]}`} />
                      {account.role}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="mt-8 text-center text-xs leading-relaxed text-muted">
          Demo mode — records are stored only in this browser.
          <br />
          <Link href="/" className="font-semibold underline-offset-2 hover:text-graphite hover:underline">
            ← Back to troymartialarts.net
          </Link>
        </p>
      </div>
    </div>
  );
}
