"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

export type ToastTone = "success" | "warning" | "info";

export interface ToastItem {
  id: string;
  title: string;
  message?: string;
  tone: ToastTone;
}

interface ToastContextValue {
  toasts: ToastItem[];
  pushToast: (title: string, message?: string, tone?: ToastTone) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const clearTimer = useCallback((id: string) => {
    const existing = timersRef.current.get(id);
    if (existing) {
      clearTimeout(existing);
      timersRef.current.delete(id);
    }
  }, []);

  const dismissToast = useCallback(
    (id: string) => {
      clearTimer(id);
      setToasts((prev) => prev.filter((item) => item.id !== id));
    },
    [clearTimer],
  );

  const scheduleDismiss = useCallback(
    (id: string, durationMs: number) => {
      clearTimer(id);
      const timer = setTimeout(() => {
        timersRef.current.delete(id);
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, durationMs);
      timersRef.current.set(id, timer);
    },
    [clearTimer],
  );

  const pushToast = useCallback(
    (title: string, message?: string, tone: ToastTone = "success") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const duration = tone === "warning" ? 5500 : 3500;
      setToasts((prev) => {
        const next = [{ id, title, message, tone }, ...prev].slice(0, 2);
        return next;
      });
      scheduleDismiss(id, duration);
    },
    [scheduleDismiss],
  );

  useEffect(() => {
    const map = timersRef.current;
    return () => {
      map.forEach((timer) => clearTimeout(timer));
      map.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, pushToast, dismissToast }}>
      {children}
      <div
        role="region"
        aria-label="Notifikasi"
        className="fixed safe-area-toast z-50 flex flex-col gap-2 w-[min(92dvw,360px)] pointer-events-none"
      >
        <div className="sr-only" aria-live="polite">
          {toasts[0] ? `${toasts[0].title}${toasts[0].message ? `. ${toasts[0].message}` : ""}` : ""}
        </div>

        {toasts.map((toast) => {
          const palette =
            toast.tone === "warning"
              ? "bg-[#fbdcd5] border-[#f2b8c4] text-[#8a2413]"
              : toast.tone === "info"
                ? "bg-white border-[#d6d6dc] text-[#232327]"
                : "bg-[#232327] border-[#27272b] text-white";

          return (
            <div
              key={toast.id}
              onMouseEnter={() => clearTimer(toast.id)}
              onMouseLeave={() => scheduleDismiss(toast.id, toast.tone === "warning" ? 4500 : 2500)}
              onFocus={() => clearTimer(toast.id)}
              onBlur={() => scheduleDismiss(toast.id, 3000)}
              className={`pointer-events-auto rounded-2xl border px-4 py-3 shadow-lg flex items-start gap-2.5 transition-all ${palette}`}
            >
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold leading-snug">{toast.title}</div>
                {toast.message && (
                  <div className="text-[11px] opacity-85 mt-0.5 leading-snug">{toast.message}</div>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label={`Tutup ${toast.title}`}
                className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/10 transition"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast harus dipanggil di dalam ToastProvider.");
  }
  return ctx;
}
