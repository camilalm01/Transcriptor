import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";

import Button from "../../../shared/components/ui/buttons/Button";
import { useFlowingCount } from "../hooks/useFlowingCount";
import type { CaptionSegment } from "../types/live.types";

interface LiveTranscriptProps {
  segments: CaptionSegment[];
  /** true mientras la clase sigue: el texto fluye al ritmo del habla. */
  live: boolean;
  /** Clase Tailwind del tamaño de letra. */
  textClass: string;
  emptyContent?: React.ReactNode;
}

/**
 * Transcripción que crece en vivo (misma lógica que el proyecto de referencia):
 * - Region con aria-live="polite": el lector de pantalla lee lo nuevo.
 * - Se desplaza sola hasta el final, pero se pausa si la persona sube a releer
 *   (aparece "Ir a lo más reciente" para volver).
 * - En vivo el texto FLUYE: las palabras de cada fragmento de 10 s se revelan al ritmo
 *   del habla (useFlowingCount). Mientras se revela, aria-busy evita que el lector lo
 *   lea palabra por palabra.
 */
export default function LiveTranscript({
  segments,
  live,
  textClass,
  emptyContent,
}: LiveTranscriptProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [follow, setFollow] = useState(true);

  const words = useMemo(
    () => segments.map((s) => s.text.split(/\s+/).filter(Boolean)),
    [segments]
  );
  const total = useMemo(() => words.reduce((n, w) => n + w.length, 0), [words]);
  const shown = useFlowingCount(total, live);
  const revealing = shown < total;

  // ¿Está la persona al final? Si sube más de 80 px, se deja de seguir.
  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    setFollow(el.scrollHeight - el.scrollTop - el.clientHeight < 80);
  };

  useLayoutEffect(() => {
    if (follow && ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [shown, follow, textClass]);

  // Al entrar, ir directo al final.
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, []);

  return (
    <div className="relative">
      <div
        ref={ref}
        onScroll={onScroll}
        role="log"
        aria-live="polite"
        aria-busy={revealing || undefined}
        aria-label="Transcripción en vivo"
        tabIndex={0}
        className="flex h-[55dvh] flex-col overflow-y-auto rounded-3xl border border-(--border) bg-(--surface) p-5"
      >
        {segments.length === 0 && (
          <div className="m-auto max-w-sm text-center text-(--text-secondary)">
            {emptyContent}
          </div>
        )}

        {visibleSegments(segments, words, shown).map(
          ({ segment, index, text, fresh }) => (
            <p
              key={`${segment.start}-${index}`}
              className={`${textClass} mb-3 font-medium leading-relaxed ${
                index === segments.length - 1
                  ? "text-(--text-primary)"
                  : "text-(--text-secondary)"
              } ${index === 0 ? "mt-auto" : ""}`}
            >
              {text}
              {fresh && (
                <>
                  {text && " "}
                  <span key={shown} className="animate-[fadeIn_260ms_ease-out]">
                    {fresh}
                  </span>
                </>
              )}
            </p>
          )
        )}

        {live && segments.length > 0 && !revealing && (
          <span
            role="img"
            aria-label="Llegando más texto"
            className="inline-flex gap-1.5 py-1"
          >
            {[0, 1, 2].map((i) => (
              <i
                key={i}
                style={{ animationDelay: `${i * 0.2}s` }}
                className="h-2 w-2 animate-pulse rounded-full bg-(--text-secondary)"
              />
            ))}
          </span>
        )}
      </div>

      {!follow && (
        <div className="absolute inset-x-5 bottom-3">
          <Button fullWidth variant="primary" onClick={() => setFollow(true)}>
            <ArrowDown size={16} aria-hidden="true" /> Ir a lo más reciente
          </Button>
        </div>
      )}
    </div>
  );
}

/**
 * Los segmentos hasta la palabra número `shown`. La última palabra visible va aparte
 * (`fresh`) para que entre con un fundido; las anteriores van como texto normal.
 */
function visibleSegments(segments: CaptionSegment[], words: string[][], shown: number) {
  const out: { segment: CaptionSegment; index: number; text: string; fresh: string | null }[] = [];
  let before = 0;
  for (let i = 0; i < segments.length && before < shown; i++) {
    const w = words[i];
    const visible = Math.min(w.length, shown - before);
    const tail = before + visible === shown && visible > 0;
    out.push({
      segment: segments[i],
      index: i,
      text: w.slice(0, tail ? visible - 1 : visible).join(" "),
      fresh: tail ? w[visible - 1] : null,
    });
    before += w.length;
  }
  return out;
}
