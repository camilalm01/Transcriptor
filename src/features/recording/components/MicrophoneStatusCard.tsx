import { Mic, MicOff } from "lucide-react";
import Button from "../../../shared/components/ui/buttons/Button";

interface Props {
  ready: boolean;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
}

export default function MicrophoneStatusCard({
  ready,
  loading = false,
  error = "",
  onRetry,
}: Props) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-(--border) bg-(--surface) p-3">
      <div className="flex items-center gap-2">
        {ready ? <Mic aria-hidden="true" /> : <MicOff aria-hidden="true" />}

        <span className="font-medium">
          {loading
            ? "Comprobando micrófono..."
            : ready
              ? "Micrófono listo para grabar"
              : "Micrófono no disponible"}
        </span>
      </div>

      {error && (
        <p role="alert" className="text-center text-sm text-red-600 wrap-break-words">
          {error}
        </p>
      )}

      {!ready && !loading && onRetry && (
        <Button size="sm" variant="secondary" onClick={onRetry}>
          {error ? "Volver a intentar" : "Solicitar acceso al micrófono"}
        </Button>
      )}
    </div>
  );
}