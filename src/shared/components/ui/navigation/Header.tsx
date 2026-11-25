import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { ReactNode } from "react";

import { useIsSimpleMode } from "../../../../contexts/accessibility/useAccessibility";
import HeaderIconButton from "./HeaderIconButton";
import { cn } from "../../../utils/cn";

interface HeaderProps {
  title: string;
  showBackButton?: boolean;
  backTo?: string;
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
  backTo,
  rightActions,
  tone = "default",
}: HeaderProps) {
  const isLive = tone === "live";
  const navigate = useNavigate();
  const isSimple = useIsSimpleMode();

  return (
    <header
      role="banner"
      className={cn(
        "sticky top-0 z-30",
        "flex items-center justify-between gap-3",
        isLive
          ? "bg-(--live-bg) text-(--live-text) border-b border-(--live-text)/25"
          : "bg-app text-(--heading) border-b border-(--border)",
        "px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]",
        isSimple && "min-h-20",
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {showBackButton && (
          <HeaderIconButton
            icon={ArrowLeft}
            label="Volver"
            tone={isLive ? "live" : "default"}
            onClick={() => (backTo ? navigate(backTo) : navigate(-1))}
          />
        )}

        <h1
          title={title}
          className={cn(
            // El título se achica según su largo y, si aun así no cabe (letra grande), pasa a
            // una segunda línea en vez de cortarse: así se lee completo con cualquier tamaño de texto.
            "min-w-0 wrap-break-words font-bold leading-tight tracking-tight line-clamp-2",
            title.length > 32
              ? "text-lg sm:text-xl"
              : title.length > 18
                ? "text-xl sm:text-2xl"
                : "text-2xl sm:text-3xl",
            isLive ? "text-(--live-text)" : "text-(--heading)",
          )}
        >
          {title}
        </h1>
      </div>

      {rightActions && <div className="flex shrink-0 items-center ">{rightActions}</div>}
    </header>
  );
}
