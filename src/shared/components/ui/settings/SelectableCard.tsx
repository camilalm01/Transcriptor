import { Check } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { cn } from "../../../utils/cn";

interface SelectableCardProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  selected?: boolean;
  onClick?: () => void;
}

/**
 * Opción que se elige tocándola. Se anuncia con su título y su estado
 * (aria-pressed): no se pisa el nombre con un aria-label.
 */
export default function SelectableCard({
  title,
  description,
  icon: Icon,
  selected = false,
  onClick,
}: SelectableCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "flex w-full items-center justify-between gap-4 rounded-3xl border-2 p-5 text-left",
        "text-(--text) transition active:scale-[0.99]",
        selected
          ? "border-(--primary) bg-(--primary-surface)"
          : "border-(--border) bg-(--surface)"
      )}
    >
      <div className="flex min-w-0 items-center gap-4">
        {Icon && <Icon size={32} className="shrink-0" aria-hidden="true" />}

        <div className="min-w-0">
          <h3 className="text-xl font-bold">{title}</h3>

          {description && (
            <p className="mt-1 text-sm text-(--text-secondary)">{description}</p>
          )}
        </div>
      </div>

      <span
        aria-hidden="true"
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2",
          selected
            ? "border-(--primary) bg-(--primary) text-(--text-on-primary)"
            : "border-(--border)"
        )}
      >
        {selected && <Check size={22} strokeWidth={3} />}
      </span>
    </button>
  );
}
