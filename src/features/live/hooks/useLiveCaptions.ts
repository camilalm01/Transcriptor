import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { api } from "../../../api/client";
import { useRealtime } from "../../../contexts/realtime/useRealtime";
import { queryKeys } from "../../../lib/queryKeys";
import type {
  CaptionEvent,
  CaptionSegment,
  LiveStatus,
  TranscriptResponse,
} from "../types/live.types";

interface SubscribeAck {
  ok: boolean;
  code?: "NOT_FOUND" | "LIVE_CAPTIONS_DISABLED" | "NOT_LIVE";
}

/** Todo lo que se sabe de UNA clase; si cambia el id, se parte de cero. */
interface Tracked {
  id: string;
  bySeq: Record<number, CaptionSegment[]>;
  finished: boolean;
  /** Cuándo el servidor aceptó la suscripción (ms). */
  subscribedAt: number | null;
  /** Cuándo llegó el último bloque de subtítulos (ms). */
  lastCaptionAt: number | null;
}

const empty = (id: string): Tracked => ({
  id,
  bySeq: {},
  finished: false,
  subscribedAt: null,
  lastCaptionAt: null,
});

/**
 * Sigue los subtítulos de una grabación en vivo.
 * - El servidor envía un bloque por cada fragmento de 10 s ya transcrito: llegan
 *   desordenados, se guardan por `seq` y se ordenan al mostrarlos.
 * - Si el socket se cae y vuelve, se resuscribe solo (las salas se pierden al reconectar).
 * - Al terminar la clase se carga la transcripción definitiva, que corrige los cortes entre fragmentos.
 */
export function useLiveCaptions(recordingId: string) {
  const { socket, connected } = useRealtime();

  const [tracked, setTracked] = useState<Tracked>(() => empty(recordingId));
  const [status, setStatus] = useState<LiveStatus>("connecting");

  // Si React reutiliza la página para otra clase, no se muestran los subtítulos de la anterior.
  const current = tracked.id === recordingId ? tracked : empty(recordingId);

  useEffect(() => {
    if (!recordingId) return;

    let cancelled = false;

    const patch = (change: (previous: Tracked) => Tracked) =>
      setTracked((previous) =>
        change(previous.id === recordingId ? previous : empty(recordingId))
      );

    const onCaption = (event: CaptionEvent) => {
      if (event.recordingId !== recordingId || !Array.isArray(event.segments)) return;

      patch((previous) => {
        // Igual que el proyecto de referencia: el último bloque recibido de cada `seq` reemplaza al anterior.
        return {
          ...previous,
          bySeq: { ...previous.bySeq, [event.seq]: event.segments },
          lastCaptionAt: Date.now(),
        };
      });
    };

    const onFinished = (event: { recordingId: string }) => {
      if (event.recordingId !== recordingId) return;

      patch((previous) => ({ ...previous, finished: true }));
      setStatus("ended");
    };

    socket.on("recording.caption", onCaption);
    socket.on("recording.transcribed", onFinished);
    socket.on("recording.ready", onFinished);

    const subscribe = async () => {
      setStatus("connecting");

      if (!connected || !socket.connected) return;

      try {
        const ack = (await socket
          .timeout(10_000)
          .emitWithAck("recording:subscribe", { recordingId })) as SubscribeAck;

        if (cancelled) return;

        if (ack.ok) {
          setStatus("live");
          patch((previous) => ({ ...previous, subscribedAt: previous.subscribedAt ?? Date.now() }));
        } else if (ack.code === "NOT_LIVE") {
          setStatus("ended");
          patch((previous) => ({ ...previous, finished: true }));
        } else if (ack.code === "LIVE_CAPTIONS_DISABLED") {
          setStatus("disabled");
        } else {
          setStatus("error");
        }
      } catch {
        if (!cancelled) setStatus("error");
      }
    };

    void subscribe();

    return () => {
      cancelled = true;
      socket.off("recording.caption", onCaption);
      socket.off("recording.transcribed", onFinished);
      socket.off("recording.ready", onFinished);
      if (socket.connected) socket.emit("recording:unsubscribe", { recordingId });
    };
  }, [socket, connected, recordingId]);

  const finalTranscript = useQuery({
    queryKey: queryKeys.recordings.finalTranscript(recordingId),
    queryFn: () => api<TranscriptResponse>(`/recordings/${recordingId}/transcript`),
    enabled: current.finished && !!recordingId,
    retry: 5,
    retryDelay: (attempt) => Math.min(10_000, 1500 * (attempt + 1)),
  });

  const liveSegments = useMemo(
    () =>
      Object.entries(current.bySeq)
        .sort(([left], [right]) => Number(left) - Number(right))
        .flatMap(([, segments]) => segments),
    [current.bySeq]
  );

  const finalSegments = finalTranscript.data?.segments ?? null;

  return {
    status,
    connected,
    segments: finalSegments ?? liveSegments,
    isFinal: finalSegments !== null,
    /** Bloques de 10 s recibidos hasta ahora (aunque vengan vacíos por silencio). */
    blocksReceived: Object.keys(current.bySeq).length,
    subscribedAt: current.subscribedAt,
    lastCaptionAt: current.lastCaptionAt,
  };
}
