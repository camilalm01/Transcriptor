import { API_URL, ApiError, api, getAccessToken, refreshSession } from "../../../api/client";

import type { Recording, UploadRecordingData } from "../types/recordings.types";

const BASE = `${API_URL}/api/v1`;

/** Máximo que acepta el backend para un archivo subido. */
export const MAX_UPLOAD_BYTES = 200 * 1024 * 1024;

export const AUDIO_ACCEPT = ".mp3,.mp4,.m4a,.wav,.webm,.ogg,.oga,.flac,audio/*";

export const UPLOAD_LANGUAGES = [
  { value: "es", label: "Español" },
  { value: "en", label: "Inglés" },
  { value: "pt", label: "Portugués" },
  { value: "fr", label: "Francés" },
];

export const uploadAudioService = {
  /** Paso 1: crea la grabación en estado PENDING_UPLOAD. */
  createUpload(data: UploadRecordingData): Promise<Recording> {
    return api<Recording>("/recordings/upload", {
      method: "POST",
      json: { ...data, consent: true },
    });
  },

  /**
   * Paso 2: PUT /recordings/:id/file con el archivo como cuerpo binario.
   * Se usa XMLHttpRequest porque solo XHR informa del progreso de SUBIDA.
   * Si el token venció (401) se renueva una vez y se reintenta.
   */
  async uploadFile(
    id: string,
    file: File,
    onProgress: (loaded: number, total: number) => void,
    signal?: AbortSignal
  ): Promise<void> {
    const send = () =>
      new Promise<{ status: number; body: string }>((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.open("PUT", `${BASE}/recordings/${id}/file`);
        xhr.withCredentials = true;
        xhr.setRequestHeader("Authorization", `Bearer ${getAccessToken()}`);
        xhr.setRequestHeader(
          "Content-Type",
          file.type || "application/octet-stream"
        );

        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) onProgress(e.loaded, e.total);
        };
        xhr.onload = () => resolve({ status: xhr.status, body: xhr.responseText });
        xhr.onerror = () =>
          reject(
            new ApiError(
              0,
              "NETWORK_ERROR",
              "Se cortó la conexión durante la subida."
            )
          );
        xhr.onabort = () =>
          reject(new DOMException("Subida cancelada", "AbortError"));

        signal?.addEventListener("abort", () => xhr.abort(), { once: true });
        xhr.send(file);
      });

    let res = await send();

    if (res.status === 401) {
      await refreshSession();
      res = await send();
    }

    if (res.status >= 400) {
      let body: { code?: string; message?: string; details?: unknown[] } = {};
      try {
        body = res.body ? JSON.parse(res.body) : {};
      } catch {
        // respuesta que no es JSON (p. ej. 413 de un proxy)
      }
      throw new ApiError(
        res.status,
        body.code ?? "UNKNOWN",
        body.message ?? "No se pudo subir el archivo.",
        body.details ?? []
      );
    }
  },
};
