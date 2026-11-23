import { isProcessing } from "../../../shared/utils/format";
import { isPublished } from "../utils/recordingFilters";
import type { Recording } from "../types/recordings.types";

interface Props {
  recording: Recording;
}

function describe(recording: Recording): { label: string; styles: string } {
  const { status } = recording;

  if (status === "FAILED") return { label: "Error", styles: "bg-red-100 text-red-700" };
  if (status === "READY" || status === "PARTIAL") {
    const partial = status === "PARTIAL";

    // Para el dueño, "Por publicar" = terminada pero no visible para los miembros.
    if (!isPublished(recording)) return { label: "Por publicar", styles: "bg-blue-100 text-blue-700" };

    return partial
      ? { label: "Parcial", styles: "bg-orange-100 text-orange-700" }
      : { label: "Publicada", styles: "bg-green-100 text-green-700" };
  }
  if (isProcessing(status)) return { label: "Procesando", styles: "bg-yellow-100 text-yellow-700" };

  return { label: status, styles: "bg-(--surface-hover) text-(--text-secondary)" };
}

export default function RecordingStatusBadge({ recording }: Props) {
  const { label, styles } = describe(recording);

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${styles}`}>{label}</span>
  );
}
