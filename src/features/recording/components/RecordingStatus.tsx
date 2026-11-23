import { useEffect } from "react";

import { speak } from "../../../shared/utils/speak";

export type RecordingState = "recording" | "paused" | "stopping" | "stopped";

interface RecordingStatusProps {
  state: RecordingState;
  /** Fragmentos de audio que aún no se han subido (solo se muestra al detener). */
  pendingChunks?: number;
}

const VISIBLE: Record<RecordingState, string> = {
  recording: "Grabación en curso",
  paused: "Grabación pausada",
  stopping: "Deteniendo la grabación...",
  stopped: "Grabación detenida",
};

/** Color del punto de estado (además del texto: no depende solo del color). */
const DOT: Record<RecordingState, string> = {
  recording: "bg-(--live-dot) animate-pulse motion-reduce:animate-none",
  paused: "bg-(--live-progress)",
  stopping: "bg-(--live-text-secondary)",
  stopped: "bg-(--live-text-secondary)",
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
        flex
        flex-col
        items-center
        gap-1
        rounded-2xl
        border
        border-(--live-track-border)
        bg-(--live-pill)
        px-4
        py-3
        text-center
        text-lg
        font-semibold
        text-(--live-text)
      "
    >
      <span className="inline-flex items-center gap-2">
        <span aria-hidden="true" className={`h-3 w-3 rounded-full ${DOT[state]}`} />
        {VISIBLE[state]}
      </span>

      {state === "stopping" && pendingChunks > 0 && (
        <span className="block text-sm font-normal text-(--live-text-secondary)">
          Subiendo {pendingChunks}{" "}
          {pendingChunks === 1 ? "fragmento pendiente" : "fragmentos pendientes"}
        </span>
      )}
    </div>
  );
}
