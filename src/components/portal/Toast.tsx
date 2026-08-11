"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Icon } from "@/components/portal/icons";

type Tone = "success" | "error";

interface Toast {
  id: string;
  message: string;
  tone: Tone;
}

interface ToastCtx {
  notify: (message: string, tone?: Tone) => void;
}

const Ctx = createContext<ToastCtx | null>(null);

const DISMISS_AFTER_MS = 4000;

const TONE_STYLES: Record<Tone, string> = {
  success: "border-emerald-200 bg-emerald-50 text-emerald-900",
  error: "border-red-200 bg-red-50 text-red-900",
};

/**
 * Portal-wide confirmations. Actions previously either flashed a green span
 * that assistive technology never announced, or — for deletes and edits — said
 * nothing at all.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((t) => t.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const notify = useCallback(
    (message: string, tone: Tone = "success") => {
      const id = crypto.randomUUID();
      setToasts((current) => [...current, { id, message, tone }]);
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), DISMISS_AFTER_MS)
      );
    },
    [dismiss]
  );

  // Pending timers would otherwise fire against an unmounted tree.
  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      pending.clear();
    };
  }, []);

  return (
    <Ctx.Provider value={{ notify }}>
      {children}
      {/*
        The live region is always mounted, empty or not. Screen readers only
        announce changes inside a region that already existed, so rendering it
        conditionally would silence the first message.
        Sits bottom-left to stay clear of the help button at bottom-right.
      */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed bottom-6 left-6 z-[60] flex w-[min(22rem,calc(100vw-3rem))] flex-col gap-2"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lift ${TONE_STYLES[t.tone]}`}
          >
            <Icon
              name={t.tone === "success" ? "check" : "alert"}
              className="mt-0.5 h-4 w-4 shrink-0"
              strokeWidth={2}
            />
            <p className="flex-1 text-sm font-semibold">{t.message}</p>
            <button
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss notification"
              className="shrink-0 rounded px-1 text-sm opacity-60 transition-opacity hover:opacity-100"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export function useToast(): ToastCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}
