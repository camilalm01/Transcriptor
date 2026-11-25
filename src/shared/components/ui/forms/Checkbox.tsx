import type { InputHTMLAttributes, ReactNode } from "react";

import { cn } from "../../../utils/cn";

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "children"> {
  children: ReactNode;
  /** Estilo de la fila completa (por ejemplo, para mostrarla como tarjeta). */
  className?: string;
  /** Casilla centrada con el texto (para filas de una sola línea); por defecto, alineada arriba. */
  centered?: boolean;
}

/** Casilla con su texto: al tocar el texto también se marca. */
export default function Checkbox({ children, className, centered = false, ...props }: Props) {
  return (
    <label className={cn("flex gap-3", centered ? "items-center" : "items-start", className)}>
      <input type="checkbox" className={cn("h-5 w-5 shrink-0", !centered && "mt-1")} {...props} />
      {children}
    </label>
  );
}
