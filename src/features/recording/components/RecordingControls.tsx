import { LoaderCircle, Mic, Pause, Play, Square } from "lucide-react";

import Button from "../../../shared/components/ui/buttons/Button";

interface RecordingControlsProps {
  recording: boolean;
  paused: boolean;
  /** Mientras se pide el micrófono y se crea la grabación. */
  starting?: boolean;
  /** Mientras se sube lo pendiente y se cierra la grabación. */
  stopping?: boolean;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
}

// Los iconos de pausa, continuar y detener van rellenos; el de carga gira (salvo "reducir movimiento").
const FILLED = "[&>svg]:fill-current";
const SPIN = "[&>svg]:animate-spin motion-reduce:[&>svg]:animate-none";

export default function RecordingControls({
  recording,
  paused,
  starting = false,
  stopping = false,
  onStart,
  onPause,
  onResume,
  onStop,
}: RecordingControlsProps) {
  if (!recording) {
    return (
      <Button
        fullWidth
        size="lg"
        variant="danger"
        icon={starting ? LoaderCircle : Mic}
        disabled={starting}
        aria-busy={starting}
        className={starting ? SPIN : undefined}
        onClick={onStart}
      >
        {starting ? "Iniciando..." : "Iniciar grabación"}
      </Button>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      <Button
        size="lg"
        variant="liveOutline"
        icon={paused ? Play : Pause}
        disabled={stopping}
        className={FILLED}
        onClick={paused ? onResume : onPause}
      >
        {paused ? "Continuar" : "Pausar"}
      </Button>

      <Button
        size="lg"
        variant="danger"
        icon={stopping ? LoaderCircle : Square}
        disabled={stopping}
        aria-busy={stopping}
        className={stopping ? SPIN : FILLED}
        onClick={onStop}
      >
        {stopping ? "Deteniendo..." : "Detener"}
      </Button>
    </div>
  );
}
