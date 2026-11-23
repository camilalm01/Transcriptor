import { MAX_DURATION_SEC } from "../../../shared/utils/audioFile";
import { cn } from "../../../shared/utils/cn";

interface RecordingTimerProps {
  seconds: number;
  isSimple: boolean;
  /** Tiempo máximo de una grabación (por defecto, 2 horas). */
  maxSeconds?: number;
}

/** 59:00, o 1:05:00 cuando pasa de una hora. */
function formatTime(total: number) {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = m.toString().padStart(2, "0");
  const ss = s.toString().padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** Minutos que quedan para avisar antes de llegar al límite. */
const WARN_AT_SEC = 5 * 60;

/**
 * Contador grande con la barra de progreso hacia el límite de tiempo.
 * Colores de --live-*: funcionan en claro, oscuro y alto contraste.
 */
export default function RecordingTimer({
  seconds,
  isSimple,
  maxSeconds = MAX_DURATION_SEC,
}: RecordingTimerProps) {
  const used = Math.min(seconds, maxSeconds);
  const percent = (used / maxSeconds) * 100;
  const remaining = Math.max(0, maxSeconds - seconds);
  const nearLimit = remaining <= WARN_AT_SEC;

  return (
    <section
      aria-label="Tiempo de grabación"
      className="space-y-3"
    >
      <p
        className={cn(
          "font-bold leading-none tracking-tight tabular-nums text-(--live-text)",
          isSimple ? "text-7xl sm:text-8xl" : "text-6xl sm:text-7xl"
        )}
      >
        <span className="sr-only">Tiempo grabado: </span>
        {formatTime(seconds)}
      </p>

      <p
        className={cn(
          "text-(--live-text-secondary)",
          isSimple ? "text-xl" : "text-lg"
        )}
      >
        de {formatTime(maxSeconds)} disponibles
      </p>

      <div
        role="progressbar"
        aria-label="Tiempo usado"
        aria-valuemin={0}
        aria-valuemax={maxSeconds}
        aria-valuenow={used}
        aria-valuetext={`${formatTime(seconds)} de ${formatTime(maxSeconds)}`}
        className="
          h-3
          w-full
          overflow-hidden
          rounded-full
          border
          border-(--live-track-border)
          bg-(--live-track)
        "
      >
        <div
          className="h-full rounded-full bg-(--live-progress) transition-[width] duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>

      {nearLimit && (
        <p
          role="status"
          className="text-lg font-semibold text-(--live-text)"
        >
          {remaining === 0
            ? "Llegaste al tiempo máximo."
            : `Quedan ${Math.ceil(remaining / 60)} min.`}
        </p>
      )}
    </section>
  );
}
