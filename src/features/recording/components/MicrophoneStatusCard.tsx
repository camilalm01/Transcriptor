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
    <div
      className="
        rounded-2xl
        border
        border-(--border)
        bg-(--surface)
        p-4
        flex
        flex-col
        items-center
        justify-center
        gap-4
      "
    >
      {ready ? (
        <Mic />
      ) : (
        <MicOff />
      )}

      <span className="font-medium">
        {loading
          ? "Comprobando micrófono..."
          : ready
          ? "Micrófono listo para grabar"
          : "Micrófono no disponible"}
      </span>

      {error && (
        <p role="alert" className="text-center text-sm text-red-600 break-words">
          {error}
        </p>
      )}

      {!ready && !loading && onRetry && (
        <Button
          size="sm"
          variant="secondary"
          onClick={onRetry}
        >
          {error ? "Volver a intentar" : "Solicitar acceso al micrófono"}
        </Button>
      )}
    </div>
  );
}