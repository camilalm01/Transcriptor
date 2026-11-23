import { useEffect, useState } from "react";

import Button from "../../../shared/components/ui/buttons/Button";
import type { CaptionSegment, LiveStatus } from "../types/live.types";
import LiveTranscript from "./LiveTranscript";

interface LiveCaptionsProps {
  segments: CaptionSegment[];
  status: LiveStatus;
  /** false cuando el WebSocket está caído y reconectando */
  connected: boolean;
  /** true cuando son los subtítulos definitivos de una clase terminada */
  isFinal?: boolean;
  /** Cuándo se aceptó la suscripción y cuándo llegó el último bloque (ms), para orientar al esperar. */
  subscribedAt?: number | null;
  lastCaptionAt?: number | null;
  blocksReceived?: number;
  /** Inicio de la grabación (ISO): permite estimar el retraso del texto. */
  startedAt?: string;
}

const TEXT_SIZES = [
  "text-lg",
  "text-xl",
  "text-2xl",
  "text-3xl",
  "text-4xl",
] as const;

const STATUS_TEXT: Record<LiveStatus, string> = {
  connecting: "Conectando...",
  live: "En vivo",
  ended: "La clase terminó",
  disabled: "El orador desactivó los subtítulos en vivo para esta clase.",
  error: "No se pudo seguir la clase en vivo.",
};

export default function LiveCaptions({
  segments,
  status,
  connected,
  isFinal = false,
  subscribedAt = null,
  lastCaptionAt = null,
  blocksReceived = 0,
  startedAt,
}: LiveCaptionsProps) {
  const [sizeIndex, setSizeIndex] = useState(2);

  // Reloj para los avisos de espera (cada 5 s basta)
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 5000);
    return () => window.clearInterval(timer);
  }, []);

  const waitedSec = subscribedAt ? Math.round((now - subscribedAt) / 1000) : 0;
  const sinceLastSec = lastCaptionAt ? Math.round((now - lastCaptionAt) / 1000) : null;

  // Retraso estimado: tiempo desde que empezó la clase − final del último texto recibido.
  const lastEnd = segments.at(-1)?.end;
  const delay =
    lastEnd !== undefined && startedAt
      ? Math.round((now - new Date(startedAt).getTime()) / 1000 - lastEnd)
      : null;
  const showDelay = delay !== null && delay > 0 && delay < 600;

  const statusLabel = !connected && status !== "ended"
    ? "Reconectando..."
    : STATUS_TEXT[status];

  const isLive = status === "live" && connected;

  return (
    <section aria-label="Subtítulos en vivo" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p
          role="status"
          className={`flex items-center gap-2 font-semibold ${
            isLive ? "text-red-600" : "text-(--text-secondary)"
          }`}
        >
          {isLive && (
            <span
              aria-hidden="true"
              className="h-3 w-3 animate-pulse rounded-full bg-red-600"
            />
          )}
          {statusLabel}
          {status === "ended" && isFinal && " · transcripción final"}
        </p>

        <div className="flex gap-2" role="group" aria-label="Tamaño del texto">
          <Button
            size="sm"
            variant="secondary"
            aria-label="Reducir texto"
            disabled={sizeIndex === 0}
            onClick={() => setSizeIndex((i) => Math.max(0, i - 1))}
          >
            A−
          </Button>
          <Button
            size="sm"
            variant="secondary"
            aria-label="Aumentar texto"
            disabled={sizeIndex === TEXT_SIZES.length - 1}
            onClick={() =>
              setSizeIndex((i) => Math.min(TEXT_SIZES.length - 1, i + 1))
            }
          >
            A+
          </Button>
        </div>
      </div>

      <LiveTranscript
        segments={segments}
        live={isLive}
        textClass={TEXT_SIZES[sizeIndex]}
        emptyContent={
          status === "live" ? (
            <>
              <p>
                Esperando el primer texto: llega unos 10 s después de que el
                orador empieza a hablar.
              </p>

              {blocksReceived > 0 && (
                <span className="mt-2 block text-sm">
                  Se recibieron {blocksReceived}{" "}
                  {blocksReceived === 1 ? "bloque" : "bloques"}, pero sin voz
                  detectada. Si el orador está hablando, el audio puede ser muy
                  bajo.
                </span>
              )}

              {blocksReceived === 0 && waitedSec >= 90 && (
                <span className="mt-2 block text-sm">
                  Llevas {waitedSec} s conectado y aún no llega ningún bloque.
                  Comprueba que el orador siga grabando (sin pausa) y que el
                  servicio de transcripción del servidor esté funcionando. Si
                  entraste con la clase ya empezada, solo verás lo que se diga a
                  partir de ahora.
                </span>
              )}
            </>
          ) : (
            <p>Aún no hay texto.</p>
          )
        }
      />

      {status === "live" && showDelay && (
        <p className="text-sm text-(--text-secondary)">
          ≈ {delay} s de retraso respecto a lo que se dice en la clase.
        </p>
      )}

      {status === "live" && sinceLastSec !== null && (
        <p className="text-sm text-(--text-secondary)">
          Último bloque recibido hace {sinceLastSec} s.
        </p>
      )}

    </section>
  );
}
