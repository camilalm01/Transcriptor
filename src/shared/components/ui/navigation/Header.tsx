import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { ReactNode } from "react";

import { useAccessibility } from "../../../../contexts/accessibility/useAccessibility";
import { cn } from "../../../utils/cn";

interface HeaderProps {
  title: string;
  showBackButton?: boolean;
  rightActions?: ReactNode;
  /** "live": fondo de la pantalla de grabación (azul marino / negro en alto contraste). */
  tone?: "default" | "live";
}

/**
 * Encabezado fijo: se queda arriba mientras se hace scroll. Respeta la zona
 * segura (notch / barra de estado) cuando la PWA se instala en el celular.
 */
export default function Header({
  title,
  showBackButton = false,
  rightActions,
  tone = "default",
}: HeaderProps) {
  const isLive = tone === "live";
  const navigate = useNavigate();
  const { settings } = useAccessibility();
  const isSimple = settings.navigationMode === "simple";

  return (
    <header
      role="banner"
      className={cn(
        "sticky top-0 z-30",
        "flex items-center justify-between gap-3",
        isLive
          ? "bg-(--live-bg) text-(--live-text)"
          : "bg-(--background) text-(--heading) border-b border-(--border)",
        "px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]",
        isSimple && "min-h-20"
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {showBackButton && (
          <button
            type="button"
            aria-label="Volver"
            onClick={() => navigate(-1)}
            className={cn(
              "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
              isLive
                ? "border border-(--live-track-border) bg-(--live-pill) text-(--live-text)"
                : "bg-(--primary-surface) text-(--heading) active:bg-(--surface-hover)"
            )}
          >
            <ArrowLeft size={isSimple ? 30 : 24} aria-hidden="true" />
          </button>
        )}

        <h1
          className={cn(
            "truncate text-2xl font-bold tracking-tight sm:text-3xl",
            isLive ? "text-(--live-text)" : "text-(--heading)"
          )}
        >
          {title}
        </h1>
      </div>

      {rightActions && (
        <div className="flex shrink-0 items-center gap-2">{rightActions}</div>
      )}
    </header>
  );
}
