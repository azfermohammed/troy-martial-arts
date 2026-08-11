"use client";

import { useRef, useState } from "react";
import { PROGRAMS } from "@/lib/data";

interface Lead {
  name: string;
  phone: string;
  email: string;
  program: string;
  message: string;
  ts: string;
}

type Field = "name" | "phone" | "email" | "program";
type Errors = Partial<Record<Field, string>>;

const inputCls =
  "w-full rounded-xl border bg-white px-4 py-3 text-sm text-ink placeholder:text-ink-soft/70 focus:outline-none focus:ring-2";
const validCls = "border-ink/15 focus:border-brand focus:ring-brand/20";
const invalidCls = "border-red-500 focus:border-red-600 focus:ring-red-500/25";

/** Digits only — accepts (248) 555-0123, 248-555-0123, +1 248 555 0123. */
function hasUsablePhone(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

function validate(values: Record<Field | "message", string>): Errors {
  const errors: Errors = {};

  if (!values.name.trim()) {
    errors.name = "Please enter a name so we know who to greet.";
  }

  if (!values.phone.trim()) {
    errors.phone = "We need a phone number to book your first class.";
  } else if (!hasUsablePhone(values.phone)) {
    errors.phone = "That doesn't look like a complete phone number.";
  }

  // Email is optional, but a typo'd address is worse than none at all.
  if (values.email.trim() && !looksLikeEmail(values.email)) {
    errors.email = "Check this address — it's missing an @ or a domain.";
  }

  if (!values.program) {
    errors.program = "Pick a program, or choose “Not sure yet”.";
  }

  return errors;
}

export function TrialForm() {
  const [sent, setSent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const formRef = useRef<HTMLFormElement>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const values = {
      name: String(fd.get("name") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      email: String(fd.get("email") ?? ""),
      program: String(fd.get("program") ?? ""),
      message: String(fd.get("message") ?? ""),
    };

    const found = validate(values);
    setErrors(found);

    const firstInvalid = (["name", "phone", "email", "program"] as Field[]).find(
      (f) => found[f]
    );
    if (firstInvalid) {
      // Move the user to the first problem rather than leaving them to hunt.
      formRef.current
        ?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)
        ?.focus();
      return;
    }

    const lead: Lead = { ...values, ts: new Date().toISOString() };
    // Demo mode: store the lead locally. Swap for an email/CRM endpoint in production.
    try {
      const key = "tma-trial-leads";
      const existing: Lead[] = JSON.parse(localStorage.getItem(key) ?? "[]");
      localStorage.setItem(key, JSON.stringify([...existing, lead]));
    } catch {
      // storage unavailable (private mode) — still show success in demo
    }
    setSent(true);
  }

  /** Clear a field's error as soon as the visitor starts correcting it. */
  function clearError(field: Field) {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  }

  function fieldProps(field: Field) {
    return {
      name: field,
      id: field,
      onInput: () => clearError(field),
      "aria-invalid": errors[field] ? (true as const) : undefined,
      "aria-describedby": errors[field] ? `${field}-error` : undefined,
      className: `${inputCls} ${errors[field] ? invalidCls : validCls}`,
    };
  }

  if (sent) {
    return (
      <div
        role="status"
        className="rounded-3xl border border-green-200 bg-green-50 p-10 text-center"
      >
        <span className="text-5xl">🎉</span>
        <h3 className="mt-4 font-display text-2xl font-bold text-ink">
          You&apos;re on the mat!
        </h3>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
          We received your request. We&apos;ll call you within one business day
          to schedule your first class and fit your free uniform.
        </p>
      </div>
    );
  }

  return (
    // noValidate hands validation to us so the messages are styled, announced
    // and consistent across browsers instead of native bubbles.
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-bold text-ink">
            Parent / student name *
          </label>
          <input {...fieldProps("name")} placeholder="Jane Kim" />
          <FieldError field="name" message={errors.name} />
        </div>
        <div>
          <label htmlFor="phone" className="mb-1.5 block text-sm font-bold text-ink">
            Phone *
          </label>
          <input {...fieldProps("phone")} type="tel" placeholder="(248) 555-0123" />
          <FieldError field="phone" message={errors.phone} />
        </div>
      </div>
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-bold text-ink">
          Email
        </label>
        <input {...fieldProps("email")} type="email" placeholder="you@example.com" />
        <FieldError field="email" message={errors.email} />
      </div>
      <div>
        <label htmlFor="program" className="mb-1.5 block text-sm font-bold text-ink">
          Interested program *
        </label>
        <select {...fieldProps("program")} defaultValue="">
          <option value="" disabled>
            Choose a program…
          </option>
          {PROGRAMS.map((p) => (
            <option key={p.id} value={p.name}>
              {p.name} — {p.ages}
            </option>
          ))}
          <option value="Not sure">Not sure yet — help me choose</option>
        </select>
        <FieldError field="program" message={errors.program} />
      </div>
      <div>
        <label htmlFor="message" className="mb-1.5 block text-sm font-bold text-ink">
          Anything we should know?
        </label>
        <textarea
          id="message"
          name="message"
          rows={3}
          placeholder="Ages of the kids, prior experience, preferred days…"
          className={`${inputCls} ${validCls}`}
        />
      </div>
      <button
        type="submit"
        className="w-full rounded-full bg-brand py-4 text-sm font-extrabold text-white shadow-pop transition-all hover:-translate-y-0.5 hover:bg-brand-dark"
      >
        Request My 4-Week Trial →
      </button>
      <p className="text-center text-xs text-ink-soft/70">
        No spam, no obligation — we&apos;ll just call to set up your first class.
      </p>
    </form>
  );
}

function FieldError({ field, message }: { field: Field; message?: string }) {
  if (!message) return null;
  return (
    <p
      id={`${field}-error`}
      role="alert"
      className="mt-1.5 flex items-start gap-1.5 text-xs font-semibold text-red-700"
    >
      <span aria-hidden>⚠</span>
      {message}
    </p>
  );
}
