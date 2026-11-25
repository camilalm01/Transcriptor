import type { LucideIcon } from "lucide-react";

import { useIsSimpleMode } from "../../../../contexts/accessibility/useAccessibility";
import { cn } from "../../../utils/cn";

interface Props {
  icon: LucideIcon;
  /** Nombre del botón para lectores de pantalla (solo lleva icono). */
  label: string;
  onClick: () => void;
  disabled?: boolean;
  title?: string;
  /** "live": sobre el fondo azul de la pantalla de grabar. */
  tone?: "default" | "live";
}

/** Botón cuadrado con un icono para la barra superior (volver, publicar...). */
export default function HeaderIconButton({
  icon: Icon,
  label,
  onClick,
  disabled,
  title,
  tone = "default",
}: Props) {
  const isSimple = useIsSimpleMode();

  return (
    <button
      type="button"
      aria-label={label}
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl disabled:opacity-50",
        tone === "live"
          ? "border border-(--live-track-border) bg-(--live-pill) text-(--live-text)"
          : "bg-(--primary-surface) text-(--heading) active:bg-(--surface-hover)",
      )}
    >
      <Icon size={isSimple ? 30 : 24} aria-hidden="true" />
    </button>
  );
}
