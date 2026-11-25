import { useState } from "react";
import { Download } from "lucide-react";

import Modal from "../../../shared/components/ui/modals/Modal";
import Button from "../../../shared/components/ui/buttons/Button";
import ChoiceGroup from "../../../shared/components/ui/selection/ChoiceGroup";
import { useRecordingActions } from "../hooks/useRecordingActions";
import type { ExportContent, ExportFormat, Recording } from "../types/recordings.types";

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
      { onSuccess: onClose },
    );

  return (
    <Modal isOpen={isOpen} title="Exportar" onClose={onClose}>
      <div className="space-y-5">
        <div className="space-y-2">
          <p className="font-semibold">Formato</p>

          <ChoiceGroup label="Formato" value={format} options={FORMATS} onChange={setFormat} />

          <p className="text-sm text-(--text-secondary)">{help}</p>
        </div>

        {!isSubtitles && (
          <div className="space-y-2">
            <p className="font-semibold">Contenido</p>

            <ChoiceGroup
              label="Contenido"
              value={content}
              options={CONTENTS}
              onChange={setContent}
            />
          </div>
        )}

        {exportRecording.error && (
          <p role="alert" className="text-red-600">
            {exportRecording.error.message}
          </p>
        )}

        <Button fullWidth icon={Download} loading={exportRecording.isPending} onClick={download}>
          Descargar
        </Button>
      </div>
    </Modal>
  );
}
