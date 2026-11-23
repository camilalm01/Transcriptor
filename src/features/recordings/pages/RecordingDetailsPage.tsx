import { useState } from "react";
import { ArrowLeft, Calendar, Clock3, Link2 } from "lucide-react";

import { useNavigate, useParams } from "react-router-dom";

import AudioPlayer from "../components/AudioPlayer";
import ProcessingCard from "../components/ProcessingCard";
import SummaryCard from "../components/SummaryCard";
import TranscriptPreview from "../components/TranscriptPreview";
import RecordingActions from "../components/RecordingActions";
import ResourceLinksList from "../components/ResourceLinksList";
import ResourceLinksModal from "../components/ResourceLinksModal";
import PageLoader from "../../../shared/components/ui/feedback/PageLoader";
import { isPublished } from "../utils/recordingFilters";

import { useRecordingActions } from "../hooks/useRecordingActions";
import { useRecordingDetails } from "../hooks/useRecordingDetails";
import { useTranscript } from "../hooks/useTranscript";
import { useSummary } from "../hooks/useSummary";
import { isExportable } from "../../../shared/utils/format";

export default function RecordingDetailsPage() {
  const navigate = useNavigate();

  const { recordingId } = useParams();

  const { data: recording, isLoading, error } = useRecordingDetails(recordingId);

  const isOwner = recording?.myRole === "OWNER";
  const hasTranscript = recording ? isExportable(recording.status) : false;
  const hasSummary = recording?.status === "READY";

  const { data: transcript } = useTranscript(recordingId, undefined, hasTranscript);

  const { data: summary } = useSummary(recordingId, undefined, hasSummary);

  const { retry } = useRecordingActions();
  const [resourcesOpen, setResourcesOpen] = useState(false);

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

  const transcriptText =
    transcript?.segments?.map((segment) => segment.text).join("\n\n") ?? "";

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-5">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="flex min-h-12 items-center gap-2"
      >
        <ArrowLeft size={20} aria-hidden="true" />
        Volver
      </button>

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
      <ProcessingCard
        recording={recording}
        canRetry={isOwner}
        retrying={retry.isPending}
        onRetry={() => retry.mutate(recording.id)}
      />

      {isOwner && hasTranscript && <AudioPlayer recordingId={recording.id} />}

      {summary && (
        <SummaryCard
          summary={summary}
          onOpen={() => navigate(`/recordings/${recording.id}/summary`)}
        />
      )}

      {hasTranscript && transcriptText && (
        <TranscriptPreview
          text={transcriptText}
          onOpen={() => navigate(`/recordings/${recording.id}/transcript`)}
        />
      )}

      <ResourceLinksList recordingId={recording.id} />

      {isOwner && isPublished(recording) && (
        <>
          <button
            type="button"
            onClick={() => setResourcesOpen(true)}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-(--border) px-4 font-semibold text-(--primary) hover:bg-(--surface-hover)"
          >
            <Link2 size={18} aria-hidden="true" />
            Añadir enlace de recursos
          </button>

          <ResourceLinksModal
            recording={recording}
            isOpen={resourcesOpen}
            onClose={() => setResourcesOpen(false)}
          />
        </>
      )}

      <RecordingActions recording={recording} />
    </div>
  );
}
