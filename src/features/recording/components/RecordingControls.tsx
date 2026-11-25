import { LoaderCircle, Mic, Pause, Play, Square } from "lucide-react";
import type { ReactNode } from "react";

import Button from "../../../shared/components/ui/buttons/Button";

interface RecordingControlsProps {
  recording: boolean;
  paused: boolean;
  /** Mientras se pide el micrófono y se crea la grabación. */
  starting?: boolean;
  /** Mientras se sube lo pendiente y se cierra la grabación. */
  stopping?: boolean;
  /** Si no se pudo empezar, se ofrece reintentar con el mismo botón redondo. */
  canRetry?: boolean;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
}

// Los iconos de pausa, continuar y detener van rellenos; el de carga gira (salvo "reducir movimiento").
const FILLED = "[&>svg]:fill-current";
const SPIN = "[&>svg]:animate-spin motion-reduce:[&>svg]:animate-none";

/** Un botón redondo con su nombre debajo: se entiende sin conocer los iconos. */
export function Control({
  label,
  children,
  tone = "live",
}: {
  label: string;
  children: ReactNode;
  tone?: "live" | "default";
}) {
  return (
    <div className="flex w-28 flex-col items-center gap-2 text-center">
      {children}
      <span
        aria-hidden="true"
        className={
          tone === "live"
            ? "text-lg font-semibold text-(--live-text)"
            : "text-lg font-semibold text-(--text-secondary)"
        }
      >
        {label}
      </span>
    </div>
  );
}

export default function RecordingControls({
  recording,
  paused,
  starting = false,
  stopping = false,
  canRetry = false,
  onStart,
  onPause,
  onResume,
  onStop,
}: RecordingControlsProps) {
  if (!recording) {
    // La grabación empieza sola al entrar: aquí solo se ve "Iniciando..." o, si falló, reintentar.
    if (!starting && !canRetry) return null;

    return (
      <div className="flex justify-center">
        <Control label={starting ? "Iniciando..." : "Reintentar"}>
          <Button
            round
            variant="live"
            icon={starting ? LoaderCircle : Mic}
            aria-label={starting ? "Iniciando grabación" : "Reintentar iniciar la grabación"}
            aria-busy={starting}
            disabled={starting}
            className={starting ? SPIN : undefined}
            onClick={onStart}
          />
        </Control>
      </div>
    );
  }

  return (
    <div className="flex items-start justify-center gap-8">
      <Control label={paused ? "Continuar" : "Pausar"}>
        <Button
          round
          variant="liveOutline"
          icon={paused ? Play : Pause}
          aria-label={paused ? "Continuar grabación" : "Pausar grabación"}
          disabled={stopping}
          className={FILLED}
          onClick={paused ? onResume : onPause}
        />
      </Control>

      <Control label={stopping ? "Guardando..." : "Detener"}>
        <Button
          round
          variant="danger"
          icon={stopping ? LoaderCircle : Square}
          aria-label={stopping ? "Guardando grabación" : "Detener grabación"}
          aria-busy={stopping}
          disabled={stopping}
          className={stopping ? SPIN : FILLED}
          onClick={onStop}
        />
      </Control>
    </div>
  );
}
