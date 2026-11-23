import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Pencil } from "lucide-react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

import Button from "../../../shared/components/ui/buttons/Button";
import SearchInput from "../../../shared/components/ui/forms/SearchInput";
import Tabs from "../../../shared/components/ui/navigation/Tabs";
import TranscriptFullText from "../components/TranscriptFullText";
import { ApiError } from "../../../api/client";
import AudioPlayer from "../components/AudioPlayer";
import type { PlayerHandle } from "../components/AudioPlayer";
import ProcessingCard from "../components/ProcessingCard";
import TranscriptSegmentCard from "../components/TranscriptSegmentCard";
import { useRecordingActions } from "../hooks/useRecordingActions";
import { useRecordingDetails } from "../hooks/useRecordingDetails";
import { useTranscript } from "../hooks/useTranscript";
import { isExportable } from "../../../shared/utils/format";

type TranscriptView = "minute" | "full";

const VIEWS: { value: TranscriptView; label: string }[] = [
  { value: "minute", label: "Minuto a minuto" },
  { value: "full", label: "Texto completo" },
];

const normalize = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function TranscriptPage() {
  const navigate = useNavigate();
  const { recordingId } = useParams();
  const [searchParams] = useSearchParams();

  const playerRef = useRef<PlayerHandle>(null);

  const [query, setQuery] = useState("");
  const [view, setView] = useState<TranscriptView>("minute");
  const [showOriginal, setShowOriginal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [playing, setPlaying] = useState<number | null>(null);

  const { data: recording } = useRecordingDetails(recordingId);

  const isOwner = recording?.myRole === "OWNER";
  const available = recording ? isExportable(recording.status) : false;

  const {
    data: transcript,
    isLoading,
    error,
  } = useTranscript(
    recordingId,
    showOriginal ? "original" : undefined,
    available
  );

  const { editTranscript, retry } = useRecordingActions();

  const segments = useMemo(() => transcript?.segments ?? [], [transcript]);

  const visible = useMemo(() => {
    const nq = normalize(query.trim());

    return segments
      .map((segment, index) => ({ segment, index }))
      .filter(({ segment }) => !nq || normalize(segment.text).includes(nq));
  }, [segments, query]);

  // Llegar desde un tema del resumen (?t=segundos): ir a esa frase y poner el audio ahí
  const jumpSec = Number(searchParams.get("t"));
  const jumped = useRef(false);

  useEffect(() => {
    if (jumped.current || !segments.length || !jumpSec) return;
    jumped.current = true;

    const index = Math.max(0, segments.findLastIndex((s) => s.start <= jumpSec));

    playerRef.current?.seek(jumpSec, false);

    requestAnimationFrame(() => {
      setPlaying(index);

      document
        .getElementById(`segment-${index}`)
        ?.scrollIntoView({ block: "center", behavior: "smooth" });
    });
  }, [segments, jumpSec]);

  const back = (
    <button
      type="button"
      onClick={() => navigate(-1)}
      className="flex min-h-12 items-center gap-2"
    >
      <ArrowLeft size={20} />
      Volver
    </button>
  );

  if (!recording || (available && isLoading)) {
    return <div className="p-5">Cargando...</div>;
  }

  if (!available) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 p-5">
        {back}

        <ProcessingCard
          recording={recording}
          canRetry={isOwner}
          retrying={retry.isPending}
          onRetry={() => retry.mutate(recording.id)}
        />
      </div>
    );
  }

  if (error) {
    // El dueño puede compartir solo el resumen: el miembro recibe 403 TRANSCRIPT_HIDDEN
    const hidden = error instanceof ApiError && error.code === "TRANSCRIPT_HIDDEN";

    return (
      <div className="mx-auto max-w-5xl space-y-6 p-5">
        {back}

        <p role={hidden ? "status" : "alert"}>
          {hidden
            ? "El dueño solo comparte el resumen de esta clase."
            : error.message}
        </p>
      </div>
    );
  }

  const edited = transcript?.version === "edited";

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-5">
      {back}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Transcripción</h1>

          <p className="mt-1 text-sm text-(--text-secondary)">
            {transcript?.wordCount !== undefined &&
              `${transcript.wordCount.toLocaleString("es-EC")} palabras · `}
            {showOriginal || !edited ? "Original (IA)" : "Corregida por el dueño"}
          </p>
        </div>

        {isOwner && (
          <div className="flex flex-wrap gap-2">
            {(edited || showOriginal) && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setShowOriginal((value) => !value);
                  setEditMode(false);
                }}
              >
                {showOriginal ? "Ver la corregida" : "Ver la original"}
              </Button>
            )}

            {!showOriginal && view === "minute" && (
              <Button
                size="sm"
                variant={editMode ? "primary" : "secondary"}
                icon={Pencil}
                onClick={() => setEditMode((value) => !value)}
              >
                {editMode ? "Listo" : "Editar"}
              </Button>
            )}
          </div>
        )}
      </div>

      {isOwner && (
        <AudioPlayer
          ref={playerRef}
          recordingId={recording.id}
          onTime={(sec) =>
            setPlaying(segments.findLastIndex((s) => s.start <= sec))
          }
        />
      )}

      <Tabs
        label="Formato de la transcripción"
        value={view}
        options={VIEWS}
        onChange={(next) => {
          setView(next);
          // Editar frases solo tiene sentido en la vista minuto a minuto
          if (next === "full") setEditMode(false);
        }}
      />

      <SearchInput
        placeholder="Buscar en la transcripción"
        aria-label="Buscar en la transcripción"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {query && view === "minute" && (
        <p role="status" className="text-sm text-(--text-secondary)">
          {visible.length} {visible.length === 1 ? "resultado" : "resultados"}
        </p>
      )}

      {editMode && view === "minute" && (
        <p className="text-sm text-(--text-secondary)">
          Pulsa una frase para corregirla. Intro guarda · Esc cancela.
        </p>
      )}

      {editTranscript.error && (
        <p role="alert" className="text-red-600">
          {editTranscript.error.message}
        </p>
      )}

      {segments.length === 0 && (
        <p className="text-(--text-secondary)">
          Esta grabación no tiene texto transcrito (quizá no se habló o el audio
          estaba en silencio).
        </p>
      )}

      {view === "full" && segments.length > 0 && (
        <TranscriptFullText segments={segments} query={query} />
      )}

      <div className={view === "minute" ? "space-y-4" : "hidden"}>
        {visible.map(({ segment, index }) => (
          <div key={`${segment.start}-${index}`} id={`segment-${index}`}>
            <TranscriptSegmentCard
              segment={segment}
              query={query}
              playing={index === playing}
              onSeek={isOwner ? () => playerRef.current?.seek(segment.start) : undefined}
              editable={editMode}
              saving={editTranscript.isPending}
              onSave={(text) =>
                // Se guarda TODA la lista; la original de la IA se conserva
                editTranscript.mutate({
                  id: recording.id,
                  segments: segments.map((s, i) =>
                    i === index ? { ...s, text } : s
                  ),
                })
              }
              onRetry={isOwner ? () => retry.mutate(recording.id) : undefined}
              retrying={retry.isPending}
            />
          </div>
        ))}

        {query && visible.length === 0 && (
          <p className="text-(--text-secondary)">No hay frases con “{query}”.</p>
        )}
      </div>
    </div>
  );
}
