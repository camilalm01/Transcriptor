import { api } from "../../../api/client";

import type {
  FinishRecordingRequest,
  StartRecordingRequest,
  StartRecordingResponse,
  UploadChunkRequest,
} from "../types/recording.types";

/** Grabación en vivo por fragmentos (la subida de un archivo ya grabado está en `recordings`). */
export const recordingService = {
  startRecording(data: StartRecordingRequest) {
    return api<StartRecordingResponse>("/recordings", {
      method: "POST",
      json: data,
    });
  },

  uploadChunk({ recordingId, sequence, chunk }: UploadChunkRequest) {
    return api(`/recordings/${recordingId}/chunks/${sequence}`, {
      method: "PUT",
      body: chunk,
      headers: { "Content-Type": chunk.type || "audio/webm" },
    });
  },

  finishRecording({ recordingId, lastSeq }: FinishRecordingRequest) {
    return api(`/recordings/${recordingId}/finish`, {
      method: "POST",
      json: { lastSeq },
    });
  },
};
