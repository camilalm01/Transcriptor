import { useEffect, useRef } from "react";
import type { ClipboardEvent, KeyboardEvent } from "react";

import { cn } from "../../../shared/utils/cn";

interface CodeInputProps {
  value: string;
  onChange: (value: string) => void;
  onComplete: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
}

/**
 * Seis casillas (3 + 3) para el código de la app autenticadora.
 * Avanza sola al escribir, retrocede con ⌫, acepta pegar el código
 * entero y el autocompletado del sistema (one-time-code).
 */
export default function CodeInput({
  value,
  onChange,
  onComplete,
  disabled,
  invalid,
}: CodeInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] ?? "");

  // Largo vigente del código. El foco se mueve DENTRO del manejador, antes de que React
  // vuelva a dibujar: si onFocus mirara `value` (aún viejo), devolvería el foco atrás.
  const length = useRef(value.length);

  useEffect(() => {
    length.current = value.length;
  }, [value]);

  // Tras un error el código se vacía: volver a la primera casilla.
  useEffect(() => {
    if (!value && !disabled) refs.current[0]?.focus();
  }, [value, disabled]);

  const set = (next: string) => {
    const clean = next.replace(/\D/g, "").slice(0, 6);
    length.current = clean.length;
    onChange(clean);
    refs.current[Math.min(clean.length, 5)]?.focus();
    if (clean.length === 6) onComplete(clean);
  };

  const onInput = (index: number, raw: string) => {
    const typed = raw.replace(/\D/g, "");
    if (!typed) return;
    set((value.slice(0, index) + typed).slice(0, 6));
  };

  const onKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const cut = digits[index] ? index : Math.max(0, index - 1);
      length.current = cut;
      onChange(value.slice(0, cut));
      refs.current[cut]?.focus();
    } else if (e.key === "ArrowLeft" && index > 0) {
      refs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      refs.current[index + 1]?.focus();
    }
  };

  const onPaste = (e: ClipboardEvent) => {
    e.preventDefault();
    set(e.clipboardData.getData("text"));
  };

  return (
    <div
      role="group"
      aria-label="Código de 6 dígitos"
      onPaste={onPaste}
      className="flex items-center justify-center gap-2"
    >
      {digits.map((digit, i) => (
        <span key={i} className="flex items-center gap-2">
          {i === 3 && (
            <span aria-hidden="true" className="text-(--text-secondary)">
              –
            </span>
          )}

          <input
            ref={(el) => {
              refs.current[i] = el;
            }}
            value={digit}
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            maxLength={i === 0 ? 6 : 1}
            aria-label={`Dígito ${i + 1}`}
            disabled={disabled}
            autoFocus={i === 0}
            onFocus={(e) => {
              // No se pueden saltar casillas: el foco va a la primera vacía.
              if (i > length.current) refs.current[length.current]?.focus();
              else e.currentTarget.select();
            }}
            onChange={(e) => onInput(i, e.target.value)}
            onKeyDown={(e) => onKeyDown(i, e)}
            className={cn(
              "h-14 w-11 rounded-xl border bg-(--bg) text-center text-xl font-semibold",
              "outline-none focus:border-(--primary) disabled:opacity-50",
              invalid && !value ? "border-red-400" : "border-(--border)",
            )}
          />
        </span>
      ))}
    </div>
  );
}
