import { cn } from "../../../utils/cn";

export type ThemeOption = "light" | "dark" | "high-contrast";

interface ThemeSelectorProps {
  value: ThemeOption;
  onChange: (theme: ThemeOption) => void;
}

const OPTIONS: { value: ThemeOption; label: string }[] = [
  { value: "light", label: "Claro" },
  { value: "dark", label: "Oscuro" },
  { value: "high-contrast", label: "Alto contraste" },
];

export default function ThemeSelector({ value, onChange }: ThemeSelectorProps) {
  return (
    <div role="radiogroup" aria-label="Tema de color" className="space-y-3">
      {OPTIONS.map((option) => {
        const selected = value === option.value;

        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className="flex min-h-12 w-full items-center gap-4 text-left"
          >
            <span
              aria-hidden="true"
              className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2",
                selected ? "border-(--primary)" : "border-(--text-secondary)"
              )}
            >
              {selected && <span className="h-3 w-3 rounded-full bg-(--primary)" />}
            </span>

            <span className="text-lg">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
