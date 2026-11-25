import { useEffect } from "react";
import { Clock, Mic, MicOff } from "lucide-react";

import Button from "../../../shared/components/ui/buttons/Button";
import { useMicrophone } from "../hooks/useMicrophone";
import { cn } from "../../../shared/utils/cn";

interface SetupStatusBarProps {
  /** Avisa si el micrófono está listo para poder habilitar "Iniciar grabación". */
  onReadyChange: (ready: boolean) => void;
}

/**
 * Modo simple: el estado del micrófono y el límite de grabación van juntos,
 * pequeños y en una sola fila, arriba de la pantalla de preparar la grabación.
 */
export default function SetupStatusBar({ onReadyChange }: SetupStatusBarProps) {
  const { ready, loading, error, requestMicrophone } = useMicrophone();

  useEffect(() => {
    onReadyChange(ready);
  }, [ready, onReadyChange]);

  const micLabel = loading ? "Comprobando..." : ready ? "Micrófono listo" : "Sin micrófono";

  return (
    <section aria-label="Estado de la grabación" className="space-y-2">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-stretch gap-3 text-base">
        <div
          role="status"
          className={cn(
            "flex min-w-0 items-center gap-2 rounded-2xl border-2 px-3 py-2 font-bold shadow-sm",
            ready
              ? "border-(--primary) bg-(--primary-surface)"
              : "border-red-600 bg-red-50 text-red-700",
          )}
        >
          <span
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
              ready ? "bg-(--primary) text-(--text-on-primary)" : "bg-red-600 text-white",
            )}
          >
            {ready ? <Mic size={22} aria-hidden="true" /> : <MicOff size={22} aria-hidden="true" />}
          </span>
          <span className="min-w-0">{micLabel}</span>
        </div>

        <div className="flex shrink-0 items-center gap-2 rounded-2xl border-2 border-(--primary) bg-(--primary-surface) px-3 py-2 font-bold shadow-sm">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-(--primary) text-(--text-on-primary)">
            <Clock size={22} aria-hidden="true" />
          </span>
          <span>
            Límite: <strong>2 horas</strong>
          </span>
        </div>
      </div>

      {!ready && !loading && (
        <div className="space-y-1">
          {error && (
            <p role="alert" className="wrap-words text-sm text-red-600">
              {error}
            </p>
          )}

          <Button variant="secondary" fullWidth onClick={() => void requestMicrophone()}>
            {error ? "Volver a intentar" : "Solicitar acceso al micrófono"}
          </Button>
        </div>
      )}
    </section>
  );
}
