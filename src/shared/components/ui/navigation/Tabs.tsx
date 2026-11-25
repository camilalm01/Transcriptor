import { useId } from "react";
import type { KeyboardEvent } from "react";

import { cn } from "../../../utils/cn";

interface TabOption<T extends string> {
  value: T;
  label: string;
}

interface TabsProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: TabOption<T>[];
  label: string;
  className?: string;
  /** Las pestañas se reparten el ancho en una sola fila (para pocas pestañas de texto corto). */
  singleRow?: boolean;
}

/**
 * Pestañas accesibles: role="tablist", flechas ← → para moverse y objetivos táctiles
 * grandes. El contenido de cada pestaña lo pinta quien la usa (con `panelProps`).
 */
export default function Tabs<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
  singleRow = false,
}: TabsProps<T>) {
  const id = useId();

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();

    const current = options.findIndex((o) => o.value === value);
    const step = e.key === "ArrowRight" ? 1 : -1;
    const next = options[(current + step + options.length) % options.length];

    onChange(next.value);
    document.getElementById(`${id}-${next.value}`)?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn(
        "flex gap-1 rounded-2xl bg-(--surface-hover) p-1",
        !singleRow && "flex-wrap",
        className,
      )}
    >
      {options.map((option) => {
        const selected = option.value === value;

        return (
          <button
            key={option.value}
            id={`${id}-${option.value}`}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={cn(
              "min-h-12 flex-1 rounded-xl px-3 text-base font-semibold transition",
              singleRow ? "min-w-0 px-1" : "min-w-28",
              selected
                ? "bg-(--primary) text-(--text-on-primary) shadow"
                : "text-(--text-secondary)",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
