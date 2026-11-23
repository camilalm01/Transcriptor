import { NavLink } from "react-router-dom";
import type { LucideIcon } from "lucide-react";

import { useAccessibility } from "../../../../contexts/accessibility/useAccessibility";
import { cn } from "../../../utils/cn";

interface NavItemProps {
  to: string;
  icon: LucideIcon;
  label: string;
  /** Contador (clases en vivo, solicitudes…). No se muestra si es 0. */
  badge?: number;
}

export default function NavItem({ to, icon: Icon, label, badge = 0 }: NavItemProps) {
  const { settings } = useAccessibility();
  const isSimple = settings.navigationMode === "simple";

  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          "relative flex min-w-0 flex-1 flex-col items-center justify-center",
          "px-1 transition-colors active:bg-(--surface-hover)",
          isSimple ? "min-h-20 gap-2" : "min-h-16 gap-1",
          isActive
            ? "font-semibold text-(--heading)"
            : "font-medium text-(--text-secondary)"
        )
      }
    >
      {({ isActive }) => (
        <>
          <span className="relative">
            <Icon
              size={isSimple ? 30 : 24}
              strokeWidth={isSimple ? 2.5 : 2}
              aria-hidden="true"
              className={isActive ? "text-(--primary)" : undefined}
            />

            {badge > 0 && (
              <span
                aria-hidden="true"
                className="absolute -right-3 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs font-bold text-white"
              >
                {badge > 9 ? "9+" : badge}
              </span>
            )}
          </span>

          {/* Marca del resaltador: el estado activo no depende solo del color */}
          <span
            className={cn(
              "max-w-full truncate rounded px-1.5",
              isSimple ? "text-base" : "text-xs",
              isActive && "bg-(--highlight) text-(--highlight-text)"
            )}
          >
            {label}
          </span>

          {badge > 0 && <span className="sr-only">, {badge} en este momento</span>}
        </>
      )}
    </NavLink>
  );
}
