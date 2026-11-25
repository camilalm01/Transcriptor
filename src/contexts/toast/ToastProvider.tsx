import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";

import Toast from "../../shared/components/ui/feedback/Toast";
import { ToastContext } from "./toastContext";
import type { PushToast, ToastItem } from "./toastContext";

/** Cuánto dura un aviso en pantalla; se detiene mientras la persona lo señala o lo enfoca (WCAG 2.2.1). */
const DURATION_MS = 8000;
const MAX_VISIBLE = 3;

interface Props {
  children: ReactNode;
}

export function ToastProvider({ children }: Props) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);
  const timers = useRef(new Map<number, number>());

  const clearTimer = useCallback((id: number) => {
    const timer = timers.current.get(id);

    if (timer !== undefined) window.clearTimeout(timer);
    timers.current.delete(id);
  }, []);

  const dismiss = useCallback(
    (id: number) => {
      clearTimer(id);
      setToasts((current) => current.filter((toast) => toast.id !== id));
    },
    [clearTimer],
  );

  const schedule = useCallback(
    (id: number) => {
      clearTimer(id);
      timers.current.set(
        id,
        window.setTimeout(() => dismiss(id), DURATION_MS),
      );
    },
    [clearTimer, dismiss],
  );

  const push = useCallback<PushToast>(
    (input) => {
      const id = nextId.current++;
      const toast: ToastItem = { ...input, id, tone: input.tone ?? "info" };

      setToasts((current) => {
        // Un aviso idéntico al que ya se ve no se repite: solo reinicia su tiempo.
        const duplicate = current.find(
          (item) => item.title === toast.title && item.body === toast.body,
        );

        if (duplicate) {
          schedule(duplicate.id);
          return current;
        }

        const next = [...current, toast].slice(-MAX_VISIBLE);
        const kept = new Set(next.map((item) => item.id));

        current.forEach((item) => {
          if (!kept.has(item.id)) clearTimer(item.id);
        });

        return next;
      });

      schedule(id);
    },
    [clearTimer, schedule],
  );

  // Al desmontar no queda ningún temporizador vivo.
  useEffect(() => {
    const active = timers.current;

    return () => {
      active.forEach((timer) => window.clearTimeout(timer));
      active.clear();
    };
  }, []);

  const value = useMemo(() => push, [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-[calc(4.5rem+env(safe-area-inset-top))] z-50 mx-auto flex w-full max-w-md flex-col gap-3 px-4"
      >
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            toast={toast}
            onDismiss={dismiss}
            onHold={() => clearTimer(toast.id)}
            onRelease={() => schedule(toast.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
