import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "../../../api/client";
import { useRecordingContext } from "../../../contexts/recording/useRecordingContext";
import { recordingService } from "../services/recordingService";

const MIME_CANDIDATES = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
const CLOSED_CODES = new Set(["MAX_DURATION_REACHED", "RECORDING_NOT_ACTIVE"]);
const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

function supportedMimeType(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  return MIME_CANDIDATES.find((mime) => MediaRecorder.isTypeSupported(mime));
}

function isTransient(error: unknown): boolean {
  if (!(error instanceof ApiError)) return true;
  return error.status === 0 || error.status === 408 || error.status === 429 || error.status >= 500;
}

/**
 * Grabación en vivo compatible con el contrato del backend:
 * cada fragmento es un WebM/Ogg completo, se envía en orden y finish se
 * ejecuta únicamente después de vaciar la cola de subida.
 */
export function useRecording() {
  const { recording: recordingData, setDuration, setRecordingId } = useRecordingContext();
  const [recording, setRecording] = useState(false);
  const [paused, setPaused] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [error, setErrorState] = useState<string | null>(null);
  const [stopping, setStopping] = useState(false);
  // Copia síncrona del error: las funciones asíncronas de abajo no deben leer uno viejo.
  const errorRef = useRef<string | null>(null);
  const stoppingRef = useRef(false);
  const setError = useCallback((message: string | null) => {
    errorRef.current = message;
    setErrorState(message);
  }, []);
  const [liveRecordingId, setLiveRecordingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [pendingChunks, setPendingChunks] = useState(0);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recordingIdRef = useRef<string | null>(null);
  const mimeRef = useRef<string>("");
  const chunkMsRef = useRef(30_000);
  const maxChunksRef = useRef(240);
  const rotateTimerRef = useRef<number | null>(null);
  const nextSeqRef = useRef(0);
  const elapsedRef = useRef(0);
  const continueRef = useRef(false);
  const queueRef = useRef<Array<{ seq: number; blob: Blob }>>([]);
  const pumpingRef = useRef(false);
  const generationRef = useRef(0);
  const serverClosedRef = useRef(false);
  const pumpRef = useRef<() => Promise<void>>(async () => {});
  const startSegmentRef = useRef<() => void>(() => {});

  const stopTimer = useCallback(() => {
    if (rotateTimerRef.current !== null) {
      window.clearTimeout(rotateTimerRef.current);
      rotateTimerRef.current = null;
    }
  }, []);

  const releaseResources = useCallback(() => {
    generationRef.current += 1;
    continueRef.current = false;
    stopTimer();
    try {
      if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
    } catch { /* el recorder puede estar cerrándose */ }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    recorderRef.current = null;
    recordingIdRef.current = null;
    queueRef.current = [];
    pumpingRef.current = false;
    setPendingChunks(0);
    setUploading(false);
  }, [stopTimer]);

  const enqueue = useCallback((seq: number, blob: Blob) => {
    queueRef.current.push({ seq, blob });
    setPendingChunks(queueRef.current.length);
    void pumpRef.current().catch(() => undefined);
  }, []);

  // Una cola única conserva el orden y reintenta el mismo fragmento ante fallos transitorios.
  useEffect(() => {
    pumpRef.current = async () => {
      if (pumpingRef.current || !recordingIdRef.current) return;
      pumpingRef.current = true;
      const generation = generationRef.current;
      const id = recordingIdRef.current;
      setUploading(queueRef.current.length > 0);
      try {
        while (queueRef.current.length && generation === generationRef.current) {
          const item = queueRef.current[0];
          let attempt = 0;
          while (generation === generationRef.current) {
            if (!navigator.onLine) {
              setUploading(true);
              await new Promise<void>((resolve) => {
                const online = () => { window.removeEventListener("online", online); resolve(); };
                window.addEventListener("online", online, { once: true });
              });
            }
            try {
              await recordingService.uploadChunk({ recordingId: id, sequence: item.seq, chunk: item.blob });
              if (generation !== generationRef.current) return;
              queueRef.current.shift();
              setPendingChunks(queueRef.current.length);
              setError(null);
              break;
            } catch (cause) {
              if (generation !== generationRef.current) return;
              if (cause instanceof ApiError && CLOSED_CODES.has(cause.code)) {
                serverClosedRef.current = true;
                setError(cause.message);
                continueRef.current = false;
                stopTimer();
                try { recorderRef.current?.stop(); } catch { /* noop */ }
                queueRef.current = [];
                setPendingChunks(0);
                return;
              }
              if (!isTransient(cause)) {
                setError(cause instanceof Error ? cause.message : "El servidor rechazó un fragmento de audio.");
                throw cause;
              }
              setUploading(true);
              setError(`No se pudo subir un fragmento de audio (${cause instanceof Error ? cause.message : "error de red"}). Reintentando...`);
              await sleep(Math.min(30_000, 1000 * 2 ** Math.min(attempt++, 5)));
            }
          }
        }
      } finally {
        if (generation === generationRef.current) {
          pumpingRef.current = false;
          setUploading(queueRef.current.length > 0);
        }
      }
    };
  }, [setError, stopTimer]);

  const waitForUploads = useCallback(async () => {
    while (pumpingRef.current) await sleep(100);
    if (queueRef.current.length) {
      if (errorRef.current) throw new Error(errorRef.current);
      await pumpRef.current();
      while (pumpingRef.current) await sleep(100);
    }
    if (queueRef.current.length) throw new Error(errorRef.current ?? "No se pudieron subir todos los fragmentos.");
  }, []);

  const startSegment = useCallback(() => {
    const stream = streamRef.current;
    if (!stream || !recordingIdRef.current || !continueRef.current) return;
    const recorder = new MediaRecorder(stream, { mimeType: mimeRef.current });
    const generation = generationRef.current;
    const parts: Blob[] = [];
    recorder.ondataavailable = (event) => { if (event.data.size > 0) parts.push(event.data); };
    recorder.onerror = () => setError("Se produjo un error al capturar el audio del micrófono.");
    recorder.onstop = () => {
      const blob = new Blob(parts, { type: mimeRef.current.split(";")[0] });
      if (generation !== generationRef.current) return;
      if (blob.size > 0 && !serverClosedRef.current) enqueue(nextSeqRef.current++, blob);
      if (nextSeqRef.current >= maxChunksRef.current) {
        continueRef.current = false;
        stopTimer();
        setPaused(true);
        setError("Se alcanzó el límite máximo de duración. Pulsa Detener para finalizar y procesar la grabación.");
        return;
      }
      if (continueRef.current && !serverClosedRef.current) startSegmentRef.current();
    };
    recorder.start();
    recorderRef.current = recorder;
    stopTimer();
    rotateTimerRef.current = window.setTimeout(() => {
      if (recorder.state === "recording") recorder.stop();
    }, chunkMsRef.current);
  }, [enqueue, setError, stopTimer]);
  useEffect(() => {
    startSegmentRef.current = startSegment;
  }, [startSegment]);

  const closeSegment = useCallback(() => new Promise<void>((resolve) => {
    continueRef.current = false;
    stopTimer();
    const recorder = recorderRef.current;
    if (!recorder || recorder.state === "inactive") { resolve(); return; }
    const previous = recorder.onstop;
    recorder.onstop = (event) => { previous?.call(recorder, event); resolve(); };
    recorder.stop();
  }), [stopTimer]);

  useEffect(() => {
    if (!recording || paused) return;
    const timer = window.setInterval(() => {
      elapsedRef.current += 1;
      setElapsedSeconds(elapsedRef.current);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [recording, paused]);

  useEffect(() => {
    if (!recording) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [recording]);

  useEffect(() => () => releaseResources(), [releaseResources]);

  const startRecording = async () => {
    setError(null);
    if (!recordingData.spaceId || !recordingData.sessionTitle) {
      setError("Faltan el espacio o el título de la sesión para iniciar la grabación.");
      return;
    }
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setError("El micrófono requiere HTTPS o localhost.");
      return;
    }
    const mime = supportedMimeType();
    if (!mime) { setError("Este navegador no admite grabación WebM/Ogg con MediaRecorder."); return; }

    try {
      // Solicitar permiso antes de crear el registro remoto evita registros vacíos.
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      const response = await recordingService.startRecording({
        spaceId: recordingData.spaceId,
        title: recordingData.sessionTitle,
        consent: true,
        liveCaptions: true,
      });
      generationRef.current += 1;
      serverClosedRef.current = false;
      recordingIdRef.current = response.recording.id;
      mimeRef.current = mime;
      chunkMsRef.current = response.chunkSeconds * 1000;
      maxChunksRef.current = response.maxChunks;
      nextSeqRef.current = 0;
      elapsedRef.current = 0;
      queueRef.current = [];
      setRecordingId(response.recording.id);
      setLiveRecordingId(response.recording.id);
      setElapsedSeconds(0);
      continueRef.current = true;
      startSegment();
      setRecording(true);
      setPaused(false);
    } catch (cause) {
      releaseResources();
      setError(cause instanceof Error ? cause.message : "No se pudo iniciar la grabación.");
    }
  };

  const pauseRecording = async () => {
    if (!recording || paused) return;
    try {
      await closeSegment();
      await waitForUploads();
      setPaused(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudieron sincronizar los fragmentos.");
    }
  };

  const resumeRecording = () => {
    if (!streamRef.current || !recordingIdRef.current || !paused || nextSeqRef.current >= maxChunksRef.current) return;
    continueRef.current = true;
    startSegment();
    setPaused(false);
  };

  /**
   * Detiene la grabación: cierra el fragmento actual, espera a que se suban todos
   * y avisa al servidor. Si algo falla, el error queda en `error` y la grabación
   * queda en pausa para poder pulsar Detener otra vez (los fragmentos pendientes se conservan).
   */
  const stopRecording = async (onFinished?: () => void) => {
    if (stoppingRef.current) return;

    const id = recordingIdRef.current;
    if (!id) { setError("No hay una grabación activa."); return; }

    stoppingRef.current = true;
    setStopping(true);
    setError(null);

    try {
      await closeSegment();
      await waitForUploads();
      if (nextSeqRef.current === 0) throw new Error("No se capturó audio durante la grabación.");

      try {
        await recordingService.finishRecording({ recordingId: id, lastSeq: nextSeqRef.current - 1 });
      } catch (cause) {
        // El servidor ya la había cerrado (p. ej. límite de duración): cuenta como finalizada.
        if (!(cause instanceof ApiError && CLOSED_CODES.has(cause.code))) throw cause;
      }

      setDuration(elapsedRef.current);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo finalizar la grabación.");
      setPaused(true);
      stoppingRef.current = false;
      setStopping(false);
      return;
    }

    releaseResources();
    setRecording(false);
    setPaused(false);
    setLiveRecordingId(null);
    stoppingRef.current = false;
    setStopping(false);
    onFinished?.();
  };

  const resetRecording = () => {
    releaseResources();
    elapsedRef.current = 0;
    setElapsedSeconds(0);
    setDuration(0);
    setRecording(false);
    setPaused(false);
    setLiveRecordingId(null);
    setError(null);
  };

  return {
    recording, paused, stopping, elapsedSeconds, error, recordingId: liveRecordingId,
    uploading, pendingChunks,
    startRecording, pauseRecording, resumeRecording, stopRecording, resetRecording,
  };
}