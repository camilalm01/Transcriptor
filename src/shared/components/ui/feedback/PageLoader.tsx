interface Props {
  label?: string;
  /** Ocupa toda la pantalla (carga de una ruta) o solo el espacio de su sección. */
  fullScreen?: boolean;
}

/** Indicador de carga accesible: se anuncia a lectores de pantalla y respeta "reducir movimiento". */
export default function PageLoader({ label = "Cargando...", fullScreen = false }: Props) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-center gap-3 p-8 text-(--text-secondary) ${
        fullScreen ? "min-h-dvh bg-(--bg)" : ""
      }`}
    >
      <span
        aria-hidden="true"
        className="h-5 w-5 animate-spin rounded-full border-2 border-(--border) border-t-(--primary) motion-reduce:animate-none"
      />
      <span>{label}</span>
    </div>
  );
}
