import { Eye, EyeOff } from "lucide-react";

import { useToast } from "../../../contexts/toast/useToast";
import { useRecordingActions } from "../hooks/useRecordingActions";
import type { Recording } from "../types/recordings.types";

/** Icono del encabezado: pasa la grabación de "Por publicar" a "Publicada" y al revés. */
export default function PublishToggleButton({ recording }: { recording: Recording }) {
  const toast = useToast();
  const { updateRecording } = useRecordingActions();

  const published = recording.visibility === "PUBLISHED";
  const Icon = published ? Eye : EyeOff;

  const toggle = () =>
    updateRecording.mutate(
      { id: recording.id, data: { visibility: published ? "PRIVATE" : "PUBLISHED" } },
      {
        onSuccess: () =>
          toast({
            tone: "success",
            title: published ? "Pasó a «Por publicar»" : "Grabación publicada",
            body: published ? "Los miembros ya no la ven." : "Los miembros de la reunión la ven.",
          }),
        onError: (error) =>
          toast({ tone: "error", title: "No se pudo cambiar", body: error.message }),
      },
    );

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={updateRecording.isPending}
      aria-label={published ? "Publicada: pasar a por publicar" : "Por publicar: publicar"}
      title={published ? "Publicada" : "Por publicar"}
      className="flex h-12 w-12 items-center justify-center rounded-xl bg-(--primary-surface) text-(--heading) disabled:opacity-50"
    >
      <Icon size={24} aria-hidden="true" />
    </button>
  );
}
