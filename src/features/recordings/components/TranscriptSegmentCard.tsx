import { useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { RefreshCw, TriangleAlert } from "lucide-react";

import Button from "../../../shared/components/ui/buttons/Button";
import { clock } from "../../../shared/utils/format";
import type { TranscriptSegment } from "../types/recordings.types";

interface Props {
  segment: TranscriptSegment;

  /** Frase que está sonando ahora (se resalta). */
  playing?: boolean;

  /** El dueño puede escuchar desde esta frase al pulsar su hora. */
  onSeek?: () => void;

  /** Modo edición: pulsar la frase la convierte en un campo de texto. */
  editable?: boolean;
  saving?: boolean;
  onSave?: (text: string) => void;

  /** Texto buscado, para resaltarlo. */
  query?: string;

  /** Reintentar los fragmentos que no se pudieron transcribir. */
  onRetry?: () => void;
  retrying?: boolean;
}

const GAP = /^\[fragmento no transcrito/i;

const normalize = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Resalta lo buscado sin importar tildes ni mayúsculas. */
function Highlight({ text, query }: { text: string; query: string }): ReactNode {
  const nq = normalize(query.trim());
  if (!nq) return text;

  const nt = normalize(text);
  const parts: ReactNode[] = [];
  let from = 0;

  for (let at = nt.indexOf(nq); at !== -1; at = nt.indexOf(nq, at + nq.length)) {
    parts.push(
      text.slice(from, at),
      <mark key={at}>{text.slice(at, at + nq.length)}</mark>
    );
    from = at + nq.length;
  }

  parts.push(text.slice(from));

  return parts;
}

export default function TranscriptSegmentCard({
  segment,
  playing = false,
  onSeek,
  editable = false,
  saving = false,
  onSave,
  query = "",
  onRetry,
  retrying = false,
}: Props) {
  const [draft, setDraft] = useState<string | null>(null);

  const isGap = GAP.test(segment.text);

  const finishEdit = () => {
    if (draft !== null && draft.trim() !== segment.text) {
      onSave?.(draft.trim());
    }
    setDraft(null);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Intro guarda, Mayús+Intro salta de línea, Esc cancela
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      finishEdit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      setDraft(null);
    }
  };

  return (
    <div
      aria-current={playing ? "true" : undefined}
      className={`rounded-2xl border p-4 ${
        playing
          ? "border-(--primary) bg-(--surface) ring-2 ring-(--primary)"
          : "border-(--border) bg-(--surface)"
      }`}
    >
      <div className="mb-3 flex items-center gap-2 text-sm text-(--text-secondary)">
        {onSeek ? (
          <button
            type="button"
            onClick={onSeek}
            aria-label={`Escuchar desde ${clock(segment.start)}`}
            className="font-semibold text-(--primary) underline"
          >
            {clock(segment.start)}
          </button>
        ) : (
          <span>{clock(segment.start)}</span>
        )}

        <span aria-hidden="true">•</span>

        <span>{clock(segment.end)}</span>

        {segment.speaker && (
          <>
            <span aria-hidden="true">•</span>
            <span>{segment.speaker}</span>
          </>
        )}
      </div>

      {isGap ? (
        <div className="flex flex-wrap items-center gap-3">
          <p className="flex items-center gap-2 text-orange-700">
            <TriangleAlert size={16} aria-hidden="true" />
            Este fragmento no se pudo transcribir.
          </p>

          {onRetry && (
            <Button size="sm" icon={RefreshCw} loading={retrying} onClick={onRetry}>
              Reintentar
            </Button>
          )}
        </div>
      ) : draft !== null ? (
        <div className="space-y-2">
          <textarea
            autoFocus
            rows={Math.min(6, Math.max(2, Math.ceil(draft.length / 70)))}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            aria-label={`Corregir la frase de ${clock(segment.start)}`}
            className="w-full rounded-xl border border-(--border) bg-(--surface) p-3 text-(--text)"
          />

          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => setDraft(null)}>
              Cancelar
            </Button>

            <Button
              size="sm"
              loading={saving}
              disabled={draft.trim() === segment.text || draft.trim() === ""}
              onClick={finishEdit}
            >
              Guardar
            </Button>
          </div>
        </div>
      ) : editable ? (
        <button
          type="button"
          onClick={() => setDraft(segment.text)}
          className="w-full rounded-lg text-left hover:bg-(--border)"
        >
          {segment.text}
        </button>
      ) : (
        <p className="whitespace-pre-wrap">
          <Highlight text={segment.text} query={query} />
        </p>
      )}
    </div>
  );
}
