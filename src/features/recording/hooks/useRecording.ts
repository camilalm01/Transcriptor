import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "../../../lib/queryKeys";

import { useRecordingContext } from "../../../contexts/recording/useRecordingContext";
import { recorder } from "../engine/LiveRecorder";

/**
 * Cara de React del motor de grabación (engine/LiveRecorder.ts).
 *
 * La grabación vive en el motor, no en el componente: si el usuario cambia de
 * pantalla, la grabación sigue y al volver se ve el estado real.
 */
export function useRecording() {
  const { recording: data, setDuration, setRecordingId } = useRecordingContext();
  const queryClient = useQueryClient();
  const state = useSyncExternalStore(recorder.subscribe, recorder.getState);

  // Repinta el cronómetro cada medio segundo mientras se graba.
  const [, tick] = useState(0);
  const counting = state.phase === "recording";

  useEffect(() => {
    if (!counting) return;
    const timer = window.setInterval(() => tick((n) => n + 1), 500);
    return () => window.clearInterval(timer);
  }, [counting]);

  // Una grabación terminada o fallida de antes no debe verse al entrar de nuevo.
  useEffect(() => {
    const { phase } = recorder.getState();
    if (phase === "finished" || phase === "error") recorder.reset();
  }, []);

  // Cerrar la pestaña con una grabación en curso: pedir confirmación.
  const active = state.phase !== "idle" && state.phase !== "finished" && state.phase !== "error";

  useEffect(() => {
    if (!active) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [active]);

  const startRecording = useCallback(async () => {
    if (!data.spaceId || !data.sessionTitle) {
      recorder.reset();
      return false;
    }

    try {
      const id = await recorder.start({
        spaceId: data.spaceId,
        title: data.sessionTitle,
        liveCaptions: true,
      });
      setRecordingId(id);
      return true;
    } catch {
      // El motor deja el motivo en state.error
      return false;
    }
  }, [data.spaceId, data.sessionTitle, setRecordingId]);

  /**
   * Detiene la grabación: sube lo pendiente y avisa al servidor.
   * `onFinished` se llama solo cuando todo terminó bien.
   */
  const stopRecording = useCallback(
    async (onFinished?: () => void) => {
      const seconds = recorder.elapsedSeconds();
      await recorder.stop();

      if (recorder.getState().phase === "finished") {
        setDuration(seconds);
        onFinished?.();
      }
    },
    [setDuration],
  );

  /** Descarta lo grabado (no se guarda nada en la reunión). Devuelve false si el servidor no pudo borrarla. */
  const discardRecording = useCallback(async () => {
    const cleaned = await recorder.discard();
    void queryClient.invalidateQueries({ queryKey: queryKeys.recordings.all });
    return cleaned;
  }, [queryClient]);

  const missingData = !data.spaceId || !data.sessionTitle;

  return {
    recording:
      state.phase === "recording" || state.phase === "paused" || state.phase === "finishing",
    paused: state.phase === "paused",
    stopping: state.phase === "finishing",
    starting: state.phase === "starting",
    elapsedSeconds: recorder.elapsedSeconds(),
    error: state.error,
    warning: state.warning,
    online: state.online,
    retrying: state.retrying,
    levels: state.levels,
    recordingId: state.recordingId,
    uploading: state.pendingChunks > 0,
    pendingChunks: state.pendingChunks,
    missingData,

    startRecording,
    pauseRecording: () => recorder.pause(),
    resumeRecording: () => recorder.resume(),
    stopRecording,
    discardRecording,
    resetRecording: () => recorder.reset(),
  };
}
