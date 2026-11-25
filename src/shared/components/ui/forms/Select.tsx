import type { SelectHTMLAttributes } from "react";

import { ChevronDown } from "lucide-react";

import { cn } from "../../../utils/cn";

interface Props extends SelectHTMLAttributes<HTMLSelectElement> {
  /** Versión reducida (para una opción que no se está usando). */
  compact?: boolean;
}

/** Lista desplegable con el estilo de los demás campos. Las `<option>` van como hijos. */
export default function Select({ className, compact = false, children, ...props }: Props) {
  return (
    <div className="relative">
      <select
        {...props}
        className={cn(
          "w-full appearance-none rounded-xl border border-(--border) bg-(--surface) pr-12 transition-all",
          "disabled:cursor-not-allowed disabled:opacity-60",
          compact ? "p-1 text-xs opacity-60" : "p-4",
          className,
        )}
      >
        {children}
      </select>

      <ChevronDown
        size={compact ? 14 : 25}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-(--text-secondary)"
        aria-hidden="true"
      />
    </div>
  );
}
