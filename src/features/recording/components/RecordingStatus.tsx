import { useEffect } from "react";

import { speak } from "../../../shared/utils/speak";

export type RecordingState = "recording" | "paused" | "stopping" | "stopped";

interface RecordingStatusProps {
  state: RecordingState;
  /** Fragmentos de audio que aún no se han subido (solo se muestra al detener). */
  pendingChunks?: number;
}

const VISIBLE: Record<RecordingState, string> = {
  recording: "🔴 Grabación en curso",
  paused: "⏸ Grabación pausada",
  stopping: "⏳ Deteniendo la grabación...",
  stopped: "⏹ Grabación detenida",
};

/** Lo que se dice por el altavoz al cambiar de estado. */
const SPOKEN: Record<RecordingState, string> = {
  recording: "Grabación en curso",
  paused: "Grabación pausada",
  stopping: "Deteniendo la grabación",
  stopped: "Grabación detenida",
};

/**
 * Estado de la grabación. Se anuncia de tres formas: texto visible, lector de
 * pantalla (role="status" + aria-live) y voz por el altavoz en cada cambio.
 */
export default function RecordingStatus({
  state,
  pendingChunks = 0,
}: RecordingStatusProps) {
  useEffect(() => {
    speak(SPOKEN[state]);
  }, [state]);

  return (
    <div
      role="status"
      aria-live="assertive"
      className="
        rounded-2xl
        bg-(--surface)
        border
        border-(--border)
        py-3
        text-center
      "
    >
      {VISIBLE[state]}

      {state === "stopping" && pendingChunks > 0 && (
        <span className="mt-1 block text-sm text-(--text-secondary)">
          Subiendo {pendingChunks}{" "}
          {pendingChunks === 1 ? "fragmento pendiente" : "fragmentos pendientes"}
        </span>
      )}
    </div>
  );
}
