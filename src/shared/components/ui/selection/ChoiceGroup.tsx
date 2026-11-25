import { cn } from "../../../utils/cn";

interface Option<T extends string> {
  value: T;
  label: string;
}

interface Props<T extends string> {
  label: string;
  value: T;
  options: readonly Option<T>[];
  onChange: (value: T) => void;
}

/** Varias opciones de las que se elige una (formato, contenido...), como botones. */
export default function ChoiceGroup<T extends string>({
  label,
  value,
  options,
  onChange,
}: Props<T>) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const checked = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={checked}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex-1 rounded-xl border px-3 py-3 text-sm font-semibold",
              checked
                ? "border-(--primary) bg-(--primary) text-(--text-on-primary)"
                : "border-(--border) bg-(--surface)",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
