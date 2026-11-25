import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { uploadAudioService } from "../services/uploadAudioService";
import { recordingsService } from "../services/recordingsService";
import { queryKeys } from "../../../lib/queryKeys";
import type { UploadRecordingData } from "../types/recordings.types";

export interface UploadProgress {
  loaded: number;
  total: number;
  startedAt: number;
}

/**
 * Subir un audio en dos pasos (crear + enviar el archivo) con progreso y cancelación.
 * Devuelve el id de la grabación creada para poder abrirla al terminar.
 */
export function useUploadAudio() {
  const queryClient = useQueryClient();

  const abortRef = useRef<AbortController | null>(null);
  const aliveRef = useRef(true);

  const [progress, setProgress] = useState<UploadProgress | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    aliveRef.current = true;

    return () => {
      aliveRef.current = false;
    };
  }, []);

  const uploading = progress !== null;

  // Avisar si se cierra la pestaña a mitad de la subida.
  useEffect(() => {
    if (!uploading) return;

    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);

    return () => window.removeEventListener("beforeunload", warn);
  }, [uploading]);

  const upload = useCallback(
    async (file: File, data: UploadRecordingData): Promise<string | null> => {
      setError(null);

      abortRef.current = new AbortController();
      setProgress({ loaded: 0, total: file.size, startedAt: Date.now() });

      try {
        const created = await uploadAudioService.createUpload(data);

        // Sin paso de "publicar": la grabación nace visible para los miembros de su reunión.
        void recordingsService
          .updateRecording(created.id, { visibility: "PUBLISHED" })
          .catch(() => undefined);

        await uploadAudioService.uploadFile(
          created.id,
          file,
          (loaded, total) => {
            if (aliveRef.current) {
              setProgress((prev) => prev && { ...prev, loaded, total });
            }
          },
          abortRef.current.signal,
        );

        queryClient.invalidateQueries({ queryKey: queryKeys.recordings.all });

        return created.id;
      } catch (err) {
        if (aliveRef.current && (err as Error).name !== "AbortError") {
          setError(err instanceof Error ? err : new Error("No se pudo subir el audio."));
        }

        return null;
      } finally {
        if (aliveRef.current) setProgress(null);
      }
    },
    [queryClient],
  );

  const cancel = useCallback(() => abortRef.current?.abort(), []);

  return { upload, cancel, progress, uploading, error };
}
