import { useState } from "react";
import { Download } from "lucide-react";

import Modal from "../../../shared/components/ui/modals/Modal";
import Button from "../../../shared/components/ui/buttons/Button";
import { useRecordingActions } from "../hooks/useRecordingActions";
import type {
  ExportContent,
  ExportFormat,
  Recording,
} from "../types/recordings.types";

interface Props {
  recording: Recording;
  isOpen: boolean;
  onClose: () => void;
}

const FORMATS: { value: ExportFormat; label: string; help: string }[] = [
  { value: "pdf", label: "PDF", help: "PDF accesible, listo para imprimir o leer." },
  { value: "txt", label: "Texto", help: "Texto plano." },
  { value: "srt", label: "SRT", help: "Subtítulos con tiempos, para reproductores de video." },
  { value: "vtt", label: "VTT", help: "Subtítulos con tiempos para la web." },
];

const CONTENTS: { value: ExportContent; label: string }[] = [
  { value: "summary", label: "Resumen" },
  { value: "transcript", label: "Transcripción" },
  { value: "both", label: "Ambos" },
];

function Choice({
  checked,
  onSelect,
  children,
}: {
  checked: boolean;
  onSelect: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onSelect}
      className={`flex-1 rounded-xl border px-3 py-3 text-sm font-semibold ${
        checked
          ? "border-(--primary) bg-(--primary) text-(--text-on-primary)"
          : "border-(--border) bg-(--surface)"
      }`}
    >
      {children}
    </button>
  );
}

/** Descarga la grabación en PDF, texto o subtítulos (SRT / VTT). */
export default function ExportModal({ recording, isOpen, onClose }: Props) {
  const [format, setFormat] = useState<ExportFormat>("pdf");
  const [content, setContent] = useState<ExportContent>("both");

  const { exportRecording } = useRecordingActions();

  const isSubtitles = format === "srt" || format === "vtt";
  const help = FORMATS.find((f) => f.value === format)?.help;

  const download = () =>
    exportRecording.mutate(
      {
        id: recording.id,
        title: recording.title,
        format,
        // los subtítulos solo existen para la transcripción
        content: isSubtitles ? "transcript" : content,
      },
      { onSuccess: onClose }
    );

  return (
    <Modal isOpen={isOpen} title="Exportar" onClose={onClose}>
      <div className="space-y-5">
        <div className="space-y-2">
          <p className="font-semibold">Formato</p>

          <div role="radiogroup" aria-label="Formato" className="flex flex-wrap gap-2">
            {FORMATS.map((f) => (
              <Choice
                key={f.value}
                checked={format === f.value}
                onSelect={() => setFormat(f.value)}
              >
                {f.label}
              </Choice>
            ))}
          </div>

          <p className="text-sm text-(--text-secondary)">{help}</p>
        </div>

        {!isSubtitles && (
          <div className="space-y-2">
            <p className="font-semibold">Contenido</p>

            <div role="radiogroup" aria-label="Contenido" className="flex flex-wrap gap-2">
              {CONTENTS.map((c) => (
                <Choice
                  key={c.value}
                  checked={content === c.value}
                  onSelect={() => setContent(c.value)}
                >
                  {c.label}
                </Choice>
              ))}
            </div>
          </div>
        )}

        {exportRecording.error && (
          <p role="alert" className="text-red-600">
            {exportRecording.error.message}
          </p>
        )}

        <Button
          fullWidth
          icon={Download}
          loading={exportRecording.isPending}
          onClick={download}
        >
          Descargar
        </Button>
      </div>
    </Modal>
  );
}
