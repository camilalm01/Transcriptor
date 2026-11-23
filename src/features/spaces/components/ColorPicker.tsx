import { Check } from "lucide-react";

import { SPACE_COLORS } from "../constants";
import type { SpaceColor } from "../types/spaces.types";

interface Props {
  value: SpaceColor;
  onChange: (color: SpaceColor) => void;
  disabled?: boolean;
}

/** Fila de círculos para elegir el color de la carpeta. */
export default function ColorPicker({ value, onChange, disabled }: Props) {
  return (
    <div
      role="radiogroup"
      aria-label="Color de la carpeta"
      className="flex flex-wrap gap-3"
    >
      {SPACE_COLORS.map((color) => {
        const on = color.value === value;

        return (
          <button
            key={color.value}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={color.label}
            title={color.label}
            disabled={disabled}
            onClick={() => onChange(color.value)}
            style={{ backgroundColor: color.hex }}
            className={`flex h-11 w-11 items-center justify-center rounded-full text-white ${
              on ? "ring-2 ring-(--text) ring-offset-2" : ""
            }`}
          >
            {on && <Check size={16} strokeWidth={3} aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}
