import { useState } from "react";
import { RefreshCw } from "lucide-react";

import Modal from "../../../shared/components/ui/modals/Modal";
import Button from "../../../shared/components/ui/buttons/Button";
import { useRecordingActions } from "../hooks/useRecordingActions";

interface Props {
  recordingId: string;
  isOpen: boolean;
  onClose: () => void;
}

const OPTIONS = [
  { value: "edited", label: "Mi transcripción corregida" },
  { value: "original", label: "La original" },
] as const;

/** Pide a la IA que vuelva a escribir el resumen (se guarda como versión nueva). */
export default function RegenerateModal({ recordingId, isOpen, onClose }: Props) {
  const [basedOn, setBasedOn] = useState<"original" | "edited">("edited");

  const { regenerateSummary } = useRecordingActions();

  return (
    <Modal isOpen={isOpen} title="Regenerar resumen" onClose={onClose}>
      <div className="space-y-5">
        <p className="text-(--text-secondary)">
          La IA vuelve a escribir el resumen. Se guarda como versión nueva: la
          actual no se pierde. Puedes regenerarlo hasta 5 veces.
        </p>

        <div className="space-y-2">
          <p className="font-semibold">A partir de</p>

          <div role="radiogroup" aria-label="A partir de" className="flex flex-wrap gap-2">
            {OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={basedOn === option.value}
                onClick={() => setBasedOn(option.value)}
                className={`flex-1 rounded-xl border px-3 py-3 text-sm font-semibold ${
                  basedOn === option.value
                    ? "border-(--primary) bg-(--primary) text-(--text-on-primary)"
                    : "border-(--border) bg-(--surface)"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <p className="text-sm text-(--text-secondary)">
            Si no corregiste la transcripción, las dos opciones dan lo mismo.
          </p>
        </div>

        {regenerateSummary.error && (
          <p role="alert" className="text-red-600">
            {regenerateSummary.error.message}
          </p>
        )}

        <Button
          fullWidth
          icon={RefreshCw}
          loading={regenerateSummary.isPending}
          onClick={() =>
            regenerateSummary.mutate(
              { id: recordingId, basedOn },
              { onSuccess: onClose }
            )
          }
        >
          Regenerar
        </Button>
      </div>
    </Modal>
  );
}
