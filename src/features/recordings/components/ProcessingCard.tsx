import { RefreshCw, TriangleAlert } from "lucide-react";

import Button from "../../../shared/components/ui/buttons/Button";
import type { Recording } from "../types/recordings.types";

const LABEL: Partial<Record<Recording["status"], string>> = {
  RECORDING: "Grabando...",
  PENDING_UPLOAD: "Esperando el archivo...",
  UPLOADED: "Audio recibido. Empezando a transcribir...",
  TRANSCRIBING: "Transcribiendo el audio...",
  TRANSCRIBED: "Transcripción lista. Preparando el resumen...",
  SUMMARIZING: "Generando el resumen...",
};

interface Props {
  recording: Recording;
  /** Solo el dueño puede reintentar. */
  canRetry?: boolean;
  retrying?: boolean;
  onRetry?: () => void;
}

/** Avance del procesamiento, o aviso si falló / quedó incompleta. */
export default function ProcessingCard({
  recording,
  canRetry = false,
  retrying = false,
  onRetry,
}: Props) {
  const { status } = recording;

  if (status === "FAILED" || status === "PARTIAL") {
    return (
      <div
        role="alert"
        className="space-y-3 rounded-2xl border border-red-300 bg-red-50 p-4 text-red-800"
      >
        <p className="flex items-center gap-2 font-semibold">
          <TriangleAlert size={18} aria-hidden="true" />
          {status === "FAILED"
            ? "No se pudo procesar la grabación."
            : "La transcripción quedó incompleta."}
        </p>

        <p className="text-sm">
          {recording.error?.message ??
            (status === "PARTIAL"
              ? "Algunos fragmentos de audio no se pudieron transcribir."
              : "Ocurrió un error durante el procesamiento.")}
        </p>

        {canRetry && onRetry && (
          <Button
            size="sm"
            icon={RefreshCw}
            loading={retrying}
            onClick={onRetry}
          >
            Reintentar
          </Button>
        )}
      </div>
    );
  }

  const label = LABEL[status];
  if (!label) return null;

  const percent = Math.min(
    100,
    Math.max(0, Math.round(recording.progress?.percent ?? 0))
  );

  return (
    <div
      role="status"
      aria-live="polite"
      className="space-y-3 rounded-2xl border border-(--border) bg-(--surface) p-4"
    >
      <p className="font-semibold">{label}</p>

      <div
        role="progressbar"
        aria-label="Progreso del procesamiento"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-3 w-full overflow-hidden rounded-full bg-(--border)"
      >
        <div
          className="h-full rounded-full bg-(--primary) transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>

      <p className="text-sm text-(--text-secondary)">
        {percent}% · Puedes salir de esta pantalla: te avisaremos cuando esté lista.
      </p>
    </div>
  );
}
