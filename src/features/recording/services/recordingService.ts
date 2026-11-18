import { api, ApiError, getAccessToken, refreshSession } from "../../../api/client";

import type {
  CreateRecordingResponse,
  FinishRecordingRequest,
  StartRecordingRequest,
  StartRecordingResponse,
  UploadChunkRequest,
  UploadRecordingRequest,
} from "../types/recording.types";

async function createUpload({ spaceId, title, language = "es" }: Omit<UploadRecordingRequest, "audioBlob">): Promise<string> {
  const recording = await api<CreateRecordingResponse>("/recordings/upload", {
    method: "POST",
    json: { title, ...(spaceId ? { spaceId } : {}), language, consent: true },
  });
  return recording.id;
}

export const recordingService = {

  /* ------------------------------------------ */
  /* Flujo actual (blob completo)               */
  /* ------------------------------------------ */

   createUpload,

  async uploadRecording({ audioBlob, ...details }: UploadRecordingRequest) {
    const recordingId = await createUpload(details);
    await uploadAudioFile(recordingId, audioBlob);
    return recordingId;
  },

  /* ------------------------------------------ */
  /* Futuro: grabación en vivo por chunks       */
  /* ------------------------------------------ */

  startRecording(
    data: StartRecordingRequest
  ) {
    return api<StartRecordingResponse>(
      "/recordings",
      {
        method: "POST",
        json: data,
      }
    );
  },

  uploadChunk({
    recordingId,
    sequence,
    chunk,
  }: UploadChunkRequest) {

    return api(
      `/recordings/${recordingId}/chunks/${sequence}`,
      {
        method: "PUT",
        body: chunk,
        headers: {
          "Content-Type":
            chunk.type ||
            "audio/webm",
        },
      }
    );
  },

  finishRecording({
    recordingId,
    lastSeq,
  }: FinishRecordingRequest) {

    return api(
      `/recordings/${recordingId}/finish`,
      {
        method: "POST",
        json: {
          lastSeq,
        },
      }
    );
  },
};

/** Sube el archivo binario y permite mostrar progreso real mediante XMLHttpRequest. */
export function uploadAudioFile(
  recordingId: string,
  file: Blob,
  onProgress?: (loaded: number, total: number) => void,
  signal?: AbortSignal,
): Promise<void> {
  const send = () => new Promise<{ status: number; body: string }>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", `${import.meta.env.VITE_API_URL}/api/v1/recordings/${encodeURIComponent(recordingId)}/file`);
    const token = getAccessToken();
    if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(event.loaded, event.total);
    };
    xhr.onload = () => resolve({ status: xhr.status, body: xhr.responseText });
    xhr.onerror = () => reject(new ApiError(0, "NETWORK_ERROR", "Se perdió la conexión durante la subida."));
    xhr.onabort = () => reject(new DOMException("Subida cancelada", "AbortError"));
    if (signal?.aborted) return xhr.abort();
    signal?.addEventListener("abort", () => xhr.abort(), { once: true });
    xhr.send(file);
  });

  return (async () => {
    let result = await send();
    if (result.status === 401) {
      await refreshSession();
      result = await send();
    }
    if (result.status >= 400) {
      let body: { code?: string; message?: string } = {};
      try { body = JSON.parse(result.body); } catch { /* respuesta no JSON */ }
      throw new ApiError(result.status, body.code ?? "UPLOAD_FAILED", body.message ?? "No se pudo subir el audio.");
    }
  })();
}
