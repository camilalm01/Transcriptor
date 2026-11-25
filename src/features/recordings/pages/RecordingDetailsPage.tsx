import { useState } from "react";
import { Calendar, Clock3 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import AudioPlayer from "../components/AudioPlayer";
import ProcessingCard from "../components/ProcessingCard";
import RecordingPageShell from "../components/RecordingPageShell";
import SummaryCard from "../components/SummaryCard";
import TranscriptPreview from "../components/TranscriptPreview";
import RecordingActions from "../components/RecordingActions";
import PageLoader from "../../../shared/components/ui/feedback/PageLoader";
import Tabs from "../../../shared/components/ui/navigation/Tabs";
import PublishToggleButton from "../components/PublishToggleButton";

import { useRecordingDetails } from "../hooks/useRecordingDetails";
import { useTranscript } from "../hooks/useTranscript";
import { useSummary } from "../hooks/useSummary";
import { isExportable } from "../../../shared/utils/format";

type DetailTab = "summary" | "transcript";

export default function RecordingDetailsPage() {
  const navigate = useNavigate();

  const { recordingId } = useParams();

  const { data: recording, isLoading, error } = useRecordingDetails(recordingId);

  const isOwner = recording?.myRole === "OWNER";
  const hasTranscript = recording ? isExportable(recording.status) : false;
  const hasSummary = recording?.status === "READY";

  const { data: transcript } = useTranscript(recordingId, undefined, hasTranscript);

  const { data: summary } = useSummary(recordingId, undefined, hasSummary);

  // null = la persona aún no eligió: se abre el resumen y, si no hay, la transcripción.
  const [chosenTab, setChosenTab] = useState<DetailTab | null>(null);

  if (isLoading) {
    return <PageLoader label="Cargando grabación..." />;
  }

  if (error || !recording) {
    return (
      <div className="p-5" role="alert">
        {error?.message ?? "No se encontró la grabación."}
      </div>
    );
  }

  const transcriptText = transcript?.segments?.map((segment) => segment.text).join("\n\n") ?? "";

  const tabs: { value: DetailTab; label: string }[] = [
    ...(hasSummary ? [{ value: "summary" as const, label: "Resumen" }] : []),
    ...(hasTranscript ? [{ value: "transcript" as const, label: "Transcripción" }] : []),
  ];
  const tab = tabs.find((option) => option.value === chosenTab)?.value ?? tabs[0]?.value;

  // Publicar o dejar "Por publicar": solo el dueño, y solo en grabaciones dentro de una reunión.
  const canPublish =
    isOwner &&
    recording.status !== "RECORDING" &&
    Boolean(recording.space?.id ?? recording.spaceId);

  return (
    <RecordingPageShell
      title="Detalles de la grabación"
      headerActions={canPublish && <PublishToggleButton recording={recording} />}
    >
      <div>
        <h1 className="text-3xl font-bold">{recording.title}</h1>

        <div className="mt-2 flex flex-wrap gap-4 text-sm text-(--text-secondary)">
          <span className="flex items-center gap-1">
            <Calendar size={16} />

            {new Date(recording.createdAt).toLocaleDateString()}
          </span>

          <span className="flex items-center gap-1">
            <Clock3 size={16} />
            {Math.floor(recording.durationSec / 60)} min
          </span>
        </div>
      </div>

      {/* Mientras se procesa (o si falló) se muestra el avance en vez de un detalle vacío */}
      <ProcessingCard recording={recording} />

      {isOwner && hasTranscript && <AudioPlayer recordingId={recording.id} />}

      {tab && tabs.length > 1 && (
        <Tabs
          singleRow
          label="Contenido de la grabación"
          value={tab}
          options={tabs}
          onChange={setChosenTab}
        />
      )}

      <div role="tabpanel" className="space-y-3">
        {tab === "summary" &&
          (summary ? (
            <SummaryCard
              summary={summary}
              onOpen={() => navigate(`/recordings/${recording.id}/summary`)}
            />
          ) : (
            <p role="status">Cargando resumen...</p>
          ))}

        {tab === "transcript" &&
          (!transcript ? (
            <p role="status">Cargando transcripción...</p>
          ) : transcriptText ? (
            <TranscriptPreview
              text={transcriptText}
              onOpen={() => navigate(`/recordings/${recording.id}/transcript`)}
            />
          ) : (
            <p className="text-(--text-secondary)">Esta grabación no tiene texto transcrito.</p>
          ))}
      </div>

      <RecordingActions recording={recording} />
    </RecordingPageShell>
  );
}
