import { Bell, CircleCheck, CircleX, X } from "lucide-react";
import { Link } from "react-router-dom";

import { cn } from "../../../utils/cn";
import type { ToastItem, ToastTone } from "../../../../contexts/toast/toastContext";

const ICONS = { info: Bell, success: CircleCheck, error: CircleX } as const;

const TONE_CLASSES: Record<ToastTone, string> = {
  info: "border-(--border)",
  success: "border-green-300",
  error: "border-red-300",
};

const ICON_CLASSES: Record<ToastTone, string> = {
  info: "text-(--primary)",
  success: "text-green-700",
  error: "text-red-600",
};

interface Props {
  toast: ToastItem;
  onDismiss: (id: number) => void;
  onHold: () => void;
  onRelease: () => void;
}

/**
 * Un aviso flotante. Es solo visual (nunca sonoro: parte de los usuarios es sorda) y los
 * lectores de pantalla lo anuncian por la región aria-live del contenedor.
 */
export default function Toast({ toast, onDismiss, onHold, onRelease }: Props) {
  const Icon = ICONS[toast.tone];

  return (
    <div
      role={toast.tone === "error" ? "alert" : "status"}
      onMouseEnter={onHold}
      onMouseLeave={onRelease}
      onFocus={onHold}
      onBlur={onRelease}
      className={cn(
        "pointer-events-auto flex w-full items-start gap-3 rounded-2xl border bg-(--surface) p-4 text-app shadow-lg",
        TONE_CLASSES[toast.tone],
      )}
    >
      <Icon
        size={22}
        className={cn("mt-0.5 shrink-0", ICON_CLASSES[toast.tone])}
        aria-hidden="true"
      />

      <div className="min-w-0 flex-1">
        <p className="font-semibold">{toast.title}</p>

        {toast.body && <p className="text-sm text-(--text-secondary)">{toast.body}</p>}

        {toast.link && (
          <Link
            to={toast.link.to}
            onClick={() => onDismiss(toast.id)}
            className="mt-1 inline-block font-semibold text-(--primary) underline"
          >
            {toast.link.label}
          </Link>
        )}
      </div>

      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Cerrar aviso"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-(--text-secondary) hover:bg-(--surface-hover)"
      >
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
