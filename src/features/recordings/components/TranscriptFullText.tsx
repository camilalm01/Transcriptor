import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";

import Button from "../../../shared/components/ui/buttons/Button";
import type { TranscriptSegment } from "../types/recordings.types";
import Highlight from "./Highlight";

/** Una pausa mayor a esto (segundos) abre un párrafo nuevo. */
const PARAGRAPH_GAP = 2.5;
/** Y un párrafo no pasa de este largo aproximado (caracteres) para leerse cómodo. */
const PARAGRAPH_MAX = 700;

const GAP_MARK = /^\[fragmento no transcrito/i;

/** Junta las frases en párrafos: por pausas largas y por largo máximo. */
function toParagraphs(segments: TranscriptSegment[]): string[] {
  const paragraphs: string[] = [];
  let current = "";
  let lastEnd: number | null = null;

  for (const segment of segments) {
    const text = segment.text.trim();
    if (!text || GAP_MARK.test(text)) continue;

    const longPause = lastEnd !== null && segment.start - lastEnd > PARAGRAPH_GAP;

    if (current && (longPause || current.length > PARAGRAPH_MAX)) {
      paragraphs.push(current);
      current = "";
    }

    current = current ? `${current} ${text}` : text;
    lastEnd = segment.end;
  }

  if (current) paragraphs.push(current);

  return paragraphs;
}

interface Props {
  segments: TranscriptSegment[];
  query: string;
}

/** Todo el texto de la clase seguido, sin horas: para leerlo o copiarlo de corrido. */
export default function TranscriptFullText({ segments, query }: Props) {
  const paragraphs = useMemo(() => toParagraphs(segments), [segments]);
  const [copied, setCopied] = useState<"ok" | "error" | null>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(paragraphs.join("\n\n"));
      setCopied("ok");
    } catch {
      setCopied("error");
    }
    window.setTimeout(() => setCopied(null), 3000);
  };

  if (paragraphs.length === 0) {
    return <p className="text-(--text-secondary)">No hay texto para mostrar.</p>;
  }

  return (
    <div className="space-y-4 rounded-2xl border border-(--border) bg-(--surface) p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-(--text-secondary)">
          {paragraphs.length} {paragraphs.length === 1 ? "párrafo" : "párrafos"}
        </p>

        <Button
          type="button"
          size="sm"
          variant="secondary"
          icon={copied === "ok" ? Check : Copy}
          onClick={copy}
        >
          {copied === "ok" ? "Copiado" : "Copiar todo"}
        </Button>
      </div>

      {copied === "error" && (
        <p role="alert" className="text-sm text-red-600">
          No se pudo copiar: selecciona el texto y cópialo a mano.
        </p>
      )}

      <article className="space-y-4 text-lg leading-relaxed">
        {paragraphs.map((paragraph, i) => (
          <p key={i}>
            <Highlight text={paragraph} query={query} />
          </p>
        ))}
      </article>
    </div>
  );
}
